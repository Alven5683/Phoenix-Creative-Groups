import {
  ACESFilmicToneMapping,
  CanvasTexture,
  CustomBlending,
  DirectionalLight,
  Group,
  LinearFilter,
  Matrix4,
  Mesh,
  MeshPhysicalMaterial,
  NoColorSpace,
  OneFactor,
  OneMinusSrcAlphaFactor,
  PerspectiveCamera,
  PMREMGenerator,
  Raycaster,
  Scene,
  ShaderMaterial,
  Vector2,
  Vector3,
  WebGLRenderer,
} from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { PagePrint } from "./print";
import { Slab, type Point, type SlabSize } from "./slab";

/* Where the panel is cut, as fractions of the panel (x right, y down). Edge points only slide along their edge. */
const CUTS = {
  tAB: [0.22, 0],
  tBC: [0.515, 0],
  tCE: [0.84, 0],
  bAD: [0.34, 1],
  bDE: [0.865, 1],
  J0: [0.385, 0.72],
  J1: [0.48, 0.62],
  J2: [0.716, 0.49],
} as const;
const CORNERS = { TL: [0, 0], TR: [1, 0], BR: [1, 1], BL: [0, 1] } as const;
type CutName = keyof typeof CUTS;
type PointName = CutName | keyof typeof CORNERS;
type Cuts<Name extends PointName> = Record<Name, readonly [number, number]>;

const CELLS: PointName[][] = [
  ["TL", "tAB", "J0", "bAD", "BL"],
  ["tAB", "tBC", "J1", "J0"],
  ["tBC", "tCE", "J2", "J1"],
  ["J0", "J1", "J2", "bDE", "bAD"],
  ["tCE", "TR", "BR", "bDE", "J2"],
];

/** How each piece leaves, nav first: spin axis, spin in radians, sideways drift, and how close it passes. */
const FLIGHTS = [
  { axis: [0.9, 0.25, 0.35], spin: 2.4, drift: -0.12, near: 800 },
  { axis: [0.35, 0.8, -0.5], spin: -2.7, drift: -0.2, near: 560 },
  { axis: [0.8, -0.45, 0.4], spin: 3.3, drift: -0.08, near: 700 },
  { axis: [0.6, 0.7, 0.4], spin: 2.9, drift: 0.1, near: 480 },
  { axis: [-0.75, 0.3, 0.6], spin: 2.0, drift: 0.02, near: 420 },
  { axis: [0.3, -0.85, 0.45], spin: 3.6, drift: 0.22, near: 640 },
] as const;

const FLIGHT_TIME = 0.72;
const STAGGER = 0.03;
const REBUILD_EVERY = 1 / 45;
const ENVIRONMENT = 0.42;

/* The back button's piece of glass, as fractions of the screen, and where its label sits. */
const SLIVER = {
  wide: { outline: [[0.147, 0.243], [0.252, 0.169], [0.287, 0.277], [0.151, 0.258]], label: [0.219, 0.238] },
  narrow: { outline: [[0.05, 0.1], [0.37, 0.045], [0.45, 0.125], [0.06, 0.135]], label: [0.25, 0.1] },
} as const;

const clamp = (value: number, min: number, max: number) => Math.min(Math.max(value, min), max);
const easeInCubic = (t: number) => t ** 3;
const easeOutBack = (t: number, overshoot = 1.1) => 1 + (overshoot + 1) * (t - 1) ** 3 + overshoot * (t - 1) ** 2;

type Spring = { value: number; speed: number };
const spring = (): Spring => ({ value: 0, speed: 0 });
function step(s: Spring, target: number, dt: number) {
  s.speed += (170 * (target - s.value) - 19 * s.speed) * dt;
  s.value += s.speed * dt;
}

type Piece = {
  slab: Slab;
  group: Group;
  material: MeshPhysicalMaterial;
  pivot: Point;
  /** Half of the width and height, for turning a pointer position into a tip. */
  half: Point;
  outline: Point[];
  lift: Spring;
  tipX: Spring;
  tipY: Spring;
  sheen: number;
};

export type GlassScene = {
  /** Both can be called at any time. A call made while the glass is moving is carried out when it lands. */
  shatter(): void;
  restore(): void;
  dispose(): void;
};

type Elements = {
  section: HTMLElement;
  canvas: HTMLCanvasElement;
  /** The HTML that is printed on the glass. It's kept on top of the glass, invisible, so it can be used. */
  page: HTMLElement;
  nav: HTMLElement;
  panel: HTMLElement;
  back: HTMLElement;
  onLost: () => void;
};

/** Returns null when this browser can't draw 3D. */
export function createGlassScene({ section, canvas, page, nav, panel, back, onLost }: Elements): GlassScene | null {
  const context = canvas.getContext("webgl2", { alpha: true, antialias: true, powerPreference: "high-performance" });
  if (!context) return null;

  const renderer = new WebGLRenderer({ canvas, context, alpha: true, antialias: true });
  renderer.toneMapping = ACESFilmicToneMapping;
  renderer.debug.checkShaderErrors = process.env.NODE_ENV !== "production";
  let pixelRatio = Math.min(window.devicePixelRatio || 1, 2);

  const scene = new Scene();
  const camera = new PerspectiveCamera(30, 1, 10, 20000);
  const pmrem = new PMREMGenerator(renderer);
  const environment = pmrem.fromScene(new RoomEnvironment(), 0.04);
  pmrem.dispose();
  const key = new DirectionalLight("#dfe7ff", 1.5);
  scene.add(key, key.target);

  const block = new Group();
  scene.add(block);

  /* --- Materials ----------------------------------------------------------------------------------------- */

  const glow = { uPointer: { value: new Vector3() }, uReach: { value: 300 } };
  const glowAmount = { value: 0 };

  /** Smoked glass that also glows softly under the pointer and catches a thin line of light along its bevels. */
  function glassMaterial(iridescence: number, glowAmount: { value: number }) {
    const material = new MeshPhysicalMaterial({
      color: "#17171b",
      roughness: 0.36,
      clearcoat: 0.7,
      clearcoatRoughness: 0.12,
      specularIntensity: 0.7,
      iridescence,
      iridescenceIOR: 1.3,
      iridescenceThicknessRange: [250, 650],
      envMap: environment.texture,
      envMapIntensity: ENVIRONMENT,
    });
    const varyings = "varying vec3 vPlace; varying vec3 vOutward; varying float vFacing;";
    material.onBeforeCompile = (shader) => {
      Object.assign(shader.uniforms, glow, { uGlow: glowAmount });
      shader.vertexShader = shader.vertexShader
        .replace("#include <common>", `#include <common>\n${varyings}`)
        .replace(
          "#include <begin_vertex>",
          `#include <begin_vertex>
          vPlace = (modelMatrix * vec4(transformed, 1.0)).xyz;
          vOutward = mat3(modelMatrix) * normal;
          vFacing = normal.z;`,
        );
      shader.fragmentShader = shader.fragmentShader
        .replace(
          "#include <common>",
          `#include <common>\n${varyings}\nuniform vec3 uPointer; uniform float uGlow; uniform float uReach;`,
        )
        .replace(
          "#include <emissivemap_fragment>",
          `#include <emissivemap_fragment>
          float glowDistance = distance(vPlace, uPointer) / uReach;
          totalEmissiveRadiance += vec3(0.42, 0.37, 0.62) * 0.16 * exp(-1.6 * glowDistance * glowDistance) * uGlow;
          // Zero on the flat faces and the sides, strongest halfway round the bevel, brighter toward the key light.
          float bevel = 4.0 * max(vFacing, 0.0) * (1.0 - min(vFacing, 1.0));
          float lit = 0.3 + 0.7 * max(dot(normalize(vOutward), vec3(-0.6, 0.8, 0.0)), 0.0);
          totalEmissiveRadiance += vec3(0.86, 0.9, 1.0) * 0.6 * bevel * lit;`,
        );
    };
    return material;
  }

  const print = new PagePrint(page);
  const texture = new CanvasTexture(print.canvas);
  texture.colorSpace = NoColorSpace;
  texture.premultiplyAlpha = true;
  texture.generateMipmaps = false;
  texture.minFilter = LinearFilter;
  // Puts the canvas on screen exactly as drawn, without tone mapping or light.
  const ink = new ShaderMaterial({
    uniforms: { map: { value: texture } },
    vertexShader: "varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
    fragmentShader: "uniform sampler2D map; varying vec2 vUv; void main() { gl_FragColor = texture2D(map, vUv); }",
    transparent: true,
    depthWrite: false,
    blending: CustomBlending,
    blendSrc: OneFactor,
    blendDst: OneMinusSrcAlphaFactor,
  });

  /* --- Pieces -------------------------------------------------------------------------------------------- */

  function createPiece(corners: number): Piece {
    const slab = new Slab(corners);
    const material = glassMaterial(0.55, glowAmount);
    const group = new Group();
    const glass = new Mesh(slab.glass, material);
    const sheet = new Mesh(slab.print, ink);
    glass.frustumCulled = sheet.frustumCulled = false;
    group.add(glass, sheet);
    group.visible = false;
    block.add(group);
    const zero = { x: 0, y: 0 };
    return { slab, group, material, pivot: zero, half: zero, outline: [], lift: spring(), tipX: spring(), tipY: spring(), sheen: 0 };
  }

  const navPiece = createPiece(4);
  const cells = CELLS.map((names) => createPiece(names.length));
  const pieces = [navPiece, ...cells];

  const sliver = { slab: new Slab(4), group: new Group(), material: glassMaterial(0.35, { value: 0 }), tipX: spring(), tipY: spring() };
  const sliverMesh = new Mesh(sliver.slab.glass, sliver.material);
  sliverMesh.frustumCulled = false;
  sliver.group.add(sliverMesh);
  sliver.group.visible = false;
  scene.add(sliver.group);

  /* --- Layout -------------------------------------------------------------------------------------------- */

  let width = 1;
  let height = 1;
  let unit = 1;
  let portrait = false;
  let cuts: Cuts<CutName> = CUTS;
  let size: SlabSize = { radius: 1, depth: 1, bevel: 1 };
  let gap = 1;
  // Rectangles measured from the HTML. The page is relative to the section, the others to the page.
  let pageBox = { x: 0, y: 0, width: 1, height: 1 };
  let panelBox = pageBox;
  let label = { x: 0, y: 0, width: 1, height: 1 };

  const relativeBox = (element: HTMLElement, parent: HTMLElement) => {
    const a = element.getBoundingClientRect();
    const b = parent.getBoundingClientRect();
    return { x: a.left - b.left, y: a.top - b.top, width: a.width, height: a.height };
  };

  // From page pixels (y down, from the top left) to the block (y up, from its middle), and back for the print.
  const toBlock = (x: number, y: number): Point => ({ x: x - pageBox.width / 2, y: pageBox.height / 2 - y });
  const uvAround = (pivot: Point) => (x: number, y: number): [number, number] => [
    (x + pivot.x) / pageBox.width + 0.5,
    (y + pivot.y) / pageBox.height + 0.5,
  ];

  function shape(piece: Piece, outline: Point[], insets: number[]) {
    piece.outline = outline;
    const local = outline.map(({ x, y }) => ({ x: x - piece.pivot.x, y: y - piece.pivot.y }));
    piece.slab.update(local, insets, size, uvAround(piece.pivot));
  }

  function place(piece: Piece, outline: Point[]) {
    const xs = outline.map(({ x }) => x);
    const ys = outline.map(({ y }) => y);
    const [left, right, bottom, top] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
    piece.pivot = { x: (left + right) / 2, y: (bottom + top) / 2 };
    piece.half = { x: (right - left) / 2, y: (top - bottom) / 2 };
  }

  /**
   * On tall screens the pattern is turned over its diagonal, which puts the first cell on top. There's no room for the
   * text beside the cuts, so the cuts follow the text: one runs through the headline, and the buttons and the facts
   * each get a whole piece. Points are [down, across] here.
   */
  function tallCuts(): Cuts<CutName> {
    const box = (position: string) => relativeBox(panel.querySelector<HTMLElement>(`[data-cut=${position}]`)!, panel);
    const title = box("through");
    const buttons = box("below");
    const middle = (title.y + title.height / 2) / panelBox.height;
    const below = (buttons.y + buttons.height) / panelBox.height + 0.03;
    const above = Math.max(box("above").y / panelBox.height - 0.025, below + 0.08);
    return {
      tAB: [middle - 0.065, 0],
      J0: [middle + 0.065, 0.8],
      bAD: [middle + 0.015, 1],
      tBC: [below + 0.02, 0],
      J1: [below, 0.88],
      tCE: [above, 0],
      J2: [above - 0.04, 0.5],
      bDE: [above, 1],
    };
  }

  function cellOutline(names: PointName[], points: Cuts<PointName>) {
    return names.map((name) => {
      const [u, v] = points[name];
      const [x, y] = portrait ? [v, u] : [u, v];
      return toBlock(panelBox.x + x * panelBox.width, panelBox.y + y * panelBox.height);
    });
  }

  /** Only cuts get half the gap. The panel's own edges stay where they are. */
  const cellInsets = (names: PointName[]) =>
    names.map((name, i) => {
      const next = names[(i + 1) % names.length];
      const at = { ...CUTS, ...CORNERS };
      const onEdge = [0, 1].some((axis) => [0, 1].some((side) => at[name][axis] === side && at[next][axis] === side));
      return onEdge ? 0 : gap / 2;
    });

  function layout() {
    width = section.clientWidth;
    height = section.clientHeight;
    page.style.transform = "none";
    back.style.transform = "none";
    pageBox = relativeBox(page, section);
    panelBox = relativeBox(panel, page);
    const navBox = relativeBox(nav, page);
    label = relativeBox(back, section);
    portrait = panelBox.height > panelBox.width;
    cuts = portrait ? tallCuts() : CUTS;

    // Small screens keep enough thickness for the rims to show.
    unit = pageBox.width / 1730;
    const k = Math.max(unit, 0.5);
    size = { radius: 20 * k, depth: 13 * k, bevel: 2.6 * k };
    gap = 14 * k;
    glow.uReach.value = 300 * k;

    renderer.setPixelRatio(pixelRatio);
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.position.z = height / 2 / Math.tan((15 * Math.PI) / 180);
    camera.updateProjectionMatrix();
    camera.updateMatrixWorld();
    key.position.set(-0.6 * width, 0.8 * height, 900);

    block.position.set(
      pageBox.x + pageBox.width / 2 - width / 2,
      height / 2 - (pageBox.y + pageBox.height / 2),
      0,
    );

    const bar = [
      toBlock(navBox.x, navBox.y),
      toBlock(navBox.x + navBox.width, navBox.y),
      toBlock(navBox.x + navBox.width, navBox.y + navBox.height),
      toBlock(navBox.x, navBox.y + navBox.height),
    ];
    place(navPiece, bar);
    shape(navPiece, bar, [0, 0, 0, 0]);
    const rest = { ...cuts, ...CORNERS };
    cells.forEach((piece, i) => place(piece, cellOutline(CELLS[i], rest)));
    sinceRebuild = Infinity;

    const { outline } = width < 900 ? SLIVER.narrow : SLIVER.wide;
    const s = Math.max(width / 1918, 0.6);
    sliver.group.position.set(label.x + label.width / 2 - width / 2, height / 2 - (label.y + label.height / 2), 0);
    sliver.slab.update(
      outline.map(([x, y]) => ({
        x: x * width - width / 2 - sliver.group.position.x,
        y: height / 2 - y * height - sliver.group.position.y,
      })),
      [0, 0, 0, 0],
      { radius: 10 * s, depth: 11 * s, bevel: 2.6 * s },
      () => [0, 0],
    );

    print.measure(pixelRatio);
    print.paint();
    texture.dispose();
    texture.needsUpdate = true;
  }

  /* --- Pointer ------------------------------------------------------------------------------------------- */

  const raycaster = new Raycaster();
  const pointer = { x: 0, y: 0, inside: false };
  let presence = 0;
  // Where the pointer meets the glass, in the block's own coordinates.
  const touch = new Vector3();
  const pushFrom = { x: 0.5, y: 0.5 };
  const inverse = new Matrix4();

  function onPointerMove(event: PointerEvent) {
    const box = section.getBoundingClientRect();
    pointer.x = ((event.clientX - box.left) / box.width) * 2 - 1;
    pointer.y = ((event.clientY - box.top) / box.height) * 2 - 1;
    pointer.inside = true;
  }
  const onPointerLeave = () => {
    pointer.inside = false;
  };
  const onPointerUp = (event: PointerEvent) => {
    if (event.pointerType !== "mouse") pointer.inside = false;
  };

  function contains(outline: Point[], { x, y }: Point) {
    let inside = false;
    for (let i = 0, j = outline.length - 1; i < outline.length; j = i++) {
      const a = outline[i];
      const b = outline[j];
      if (a.y > y !== b.y > y && x < ((b.x - a.x) * (y - a.y)) / (b.y - a.y) + a.x) inside = !inside;
    }
    return inside;
  }

  /** Follows the pointer's ray to the glass at rest, so a lifted piece doesn't slip out from under it. */
  function findTouched() {
    raycaster.setFromCamera(new Vector2(pointer.x, -pointer.y), camera);
    const ray = raycaster.ray.clone().applyMatrix4(inverse.copy(block.matrixWorld).invert());
    ray.at(-ray.origin.z / ray.direction.z, touch);
    glow.uPointer.value.copy(touch).applyMatrix4(block.matrixWorld);
    return pieces.find((piece) => contains(piece.outline, touch));
  }

  /* --- Movement ------------------------------------------------------------------------------------------ */

  let mode: "waiting" | "whole" | "leaving" | "apart" | "returning" = "waiting";
  let modeStart = 0;
  let wanted: "whole" | "apart" = "whole";
  let clock = 0;
  let sinceRebuild = Infinity;
  let sliverSize = 0;

  const flying = () => clock - modeStart < FLIGHT_TIME + STAGGER * (pieces.length - 1);
  function setMode(next: typeof mode) {
    mode = next;
    modeStart = clock;
  }

  function driftCuts() {
    const points = { ...CORNERS } as Cuts<PointName>;
    const sway = portrait ? 0.5 : 1;
    (Object.keys(CUTS) as CutName[]).forEach((name, i) => {
      const [baseX, baseY] = cuts[name];
      const loose = baseY !== 0 && baseY !== 1;
      let x = baseX + 0.03 * sway * Math.sin((clock * 2 * Math.PI) / (11 + i * 1.2) + i * 1.9);
      let y = loose ? baseY + 0.05 * sway * Math.sin((clock * 2 * Math.PI) / (19 - i * 1.1) + i * 2.7) : baseY;
      const dx = x - pushFrom.x;
      const dy = y - pushFrom.y;
      const distance = Math.hypot(dx, dy) || 1;
      const push = 0.05 * sway * presence * Math.max(0, 1 - distance / 0.6);
      x += (dx / distance) * push;
      if (loose) y += (dy / distance) * push;
      points[name] = [x, y];
    });
    cells.forEach((piece, i) => shape(piece, cellOutline(CELLS[i], points), cellInsets(CELLS[i])));
  }

  const axis = new Vector3();
  function fly(piece: Piece, i: number, e: number) {
    const { drift, near, spin, axis: around } = FLIGHTS[i];
    const outX = piece.pivot.x / width;
    const outY = piece.pivot.y / height;
    piece.group.position.x += (outX * 0.9 + drift) * width * e;
    // Thrown outward and down, then pulled down harder the longer it falls.
    piece.group.position.y += (outY * 0.3 - 0.25) * height * e - 1.1 * height * e * Math.abs(e);
    piece.group.position.z += near * Math.max(unit, 0.5) * e;
    piece.group.quaternion.setFromAxisAngle(axis.fromArray(around).normalize(), spin * e);
  }

  function movePieces(dt: number, touched: Piece | undefined) {
    const t = clock - modeStart;
    pieces.forEach((piece, i) => {
      const isTouched = piece === touched;
      const reach = isTouched ? 1 : 0;
      const tipX = clamp((touch.y - piece.pivot.y) / piece.half.y, -1, 1) * -0.24 * reach;
      // A long piece like the menu would swing too far, so the tip gets smaller as the piece gets wider.
      const tipY = clamp((touch.x - piece.pivot.x) / piece.half.x, -1, 1) * 0.24 * reach * Math.min(1, (330 * unit) / piece.half.x);
      const lift = (piece === navPiece ? 32 : 50) * Math.max(unit, 0.5) * reach;
      const steps = Math.ceil(dt / (1 / 90));
      for (let s = 0; s < steps; s++) {
        step(piece.lift, lift, dt / steps);
        step(piece.tipX, tipX, dt / steps);
        step(piece.tipY, tipY, dt / steps);
      }
      piece.sheen += (reach - piece.sheen) * (1 - Math.exp(-dt / 0.14));
      piece.material.iridescence = 0.55 + 0.45 * piece.sheen;
      piece.material.envMapIntensity = ENVIRONMENT * (1 + 0.9 * piece.sheen);

      const { group } = piece;
      group.position.set(piece.pivot.x, piece.pivot.y, piece.lift.value);
      group.rotation.set(piece.tipX.value, piece.tipY.value, 0);
      const progress = clamp((t - i * STAGGER) / FLIGHT_TIME, 0, 1);
      if (mode === "leaving") fly(piece, i, easeInCubic(progress));
      if (mode === "returning") fly(piece, i, 1 - easeOutBack(progress));
      group.visible = mode === "whole" || (mode === "leaving" && progress < 1) || (mode === "returning" && progress > 0);
    });
  }

  function moveSliver(dt: number) {
    const t = clock - modeStart;
    const away = mode === "leaving" || mode === "apart";
    if (mode === "leaving") sliverSize = easeOutBack(clamp((t - 0.3) / 0.45, 0, 1));
    else if (mode === "apart") sliverSize = 1;
    else sliverSize = Math.max(0, sliverSize - dt / 0.22);
    sliver.group.visible = sliverSize > 0.001;
    if (!sliver.group.visible) {
      // Too small to see, but still there, so it can take the keyboard focus before the glass has grown.
      back.style.transform = "scale(0)";
      return;
    }

    const x = ((pointer.x + 1) / 2) * width - (label.x + label.width / 2);
    const y = ((pointer.y + 1) / 2) * height - (label.y + label.height / 2);
    const over = away && pointer.inside && Math.abs(x) < label.width / 2 && Math.abs(y) < label.height / 2;
    step(sliver.tipX, over ? (y / label.height) * 0.28 : 0, dt);
    step(sliver.tipY, over ? (x / label.width) * 0.28 : 0, dt);
    // Its left end leans away from the screen, and it never hangs completely still.
    sliver.group.rotation.set(
      -0.08 + 0.03 * Math.sin(clock * 5.6) + sliver.tipX.value,
      -0.16 + 0.04 * Math.sin(clock * 6.4 + 1) + sliver.tipY.value,
      0,
    );
    sliver.group.scale.setScalar(Math.max(sliverSize, 0.001));
  }

  /* --- Keeping the HTML on top of the glass --------------------------------------------------------------- */

  const screen = new Matrix4();
  const placeOn = new Matrix4();
  const shift = new Matrix4();

  /** The exact CSS transform that puts an element where the camera sees it. `local` is its top left on the glass. */
  function pin(element: HTMLElement, box: { x: number; y: number }, world: Matrix4, local: Point) {
    // prettier-ignore
    placeOn.set(
      1,  0, 0, local.x,
      0, -1, 0, local.y,
      0,  0, 1, 0.5,
      0,  0, 0, 1,
    );
    // prettier-ignore
    screen.set(
      width / 2, 0, 0, width / 2,
      0, -height / 2, 0, height / 2,
      0, 0, 1, 0,
      0, 0, 0, 1,
    );
    const m = shift
      .makeTranslation(-box.x, -box.y, 0)
      .multiply(screen)
      .multiply(camera.projectionMatrix)
      .multiply(camera.matrixWorldInverse)
      .multiply(world)
      .multiply(placeOn);
    const e = m.elements;
    const w = e[15];
    e[2] = e[6] = e[14] = 0;
    element.style.transform = `matrix3d(${e.map((value, i) => (i === 10 ? 1 : value / w)).join(",")})`;
  }

  /* --- Frames -------------------------------------------------------------------------------------------- */

  let onScreen = true;
  let frame = 0;
  let last = 0;
  let paintUntil = 0;
  let slowFrames = 0;

  function tick(now: number) {
    frame = requestAnimationFrame(tick);
    const elapsed = last ? (now - last) / 1000 : 1 / 60;
    last = now;
    const dt = Math.min(elapsed, 1 / 20);
    clock += dt;

    if (mode === "returning" && !flying()) setMode("whole");
    if (mode === "leaving" && !flying()) setMode("apart");
    if (mode === "whole" && wanted === "apart") setMode("leaving");
    if (mode === "apart" && wanted === "whole") setMode("returning");

    const eased = 1 - Math.exp(-dt / 0.3);
    const active = pointer.inside && mode !== "leaving" && mode !== "apart";
    presence += ((active ? 1 : 0) - presence) * eased;
    glowAmount.value = presence;

    // The block leans as if pressed at the pointer, around a slight lean of its own.
    const x = pointer.inside ? pointer.x : 0;
    const y = pointer.inside ? pointer.y : 0;
    const degrees = Math.PI / 180;
    block.rotation.x += ((y * 5.5 - 0.8) * degrees - block.rotation.x) * eased;
    block.rotation.y += ((x * 7 - 1.2) * degrees - block.rotation.y) * eased;
    block.updateMatrixWorld();

    const found = pointer.inside ? findTouched() : undefined;
    const touched = mode === "whole" ? found : undefined;
    if (pointer.inside) {
      const u = (touch.x + pageBox.width / 2 - panelBox.x) / panelBox.width;
      const v = (pageBox.height / 2 - touch.y - panelBox.y) / panelBox.height;
      pushFrom.x += ((portrait ? v : u) - pushFrom.x) * eased;
      pushFrom.y += ((portrait ? u : v) - pushFrom.y) * eased;
    }

    sinceRebuild += dt;
    if (mode !== "apart" && sinceRebuild >= REBUILD_EVERY) {
      sinceRebuild = 0;
      driftCuts();
    }
    movePieces(dt, touched);
    moveSliver(dt);

    if (now < paintUntil) {
      print.paint();
      texture.needsUpdate = true;
    }

    scene.updateMatrixWorld();
    if (mode === "whole") {
      const piece = touched ?? pieces.find(({ lift }) => lift.value > 1);
      const pivot = piece?.pivot ?? { x: 0, y: 0 };
      const corner = { x: -pageBox.width / 2 - pivot.x, y: pageBox.height / 2 - pivot.y };
      pin(page, pageBox, piece?.group.matrixWorld ?? block.matrixWorld, corner);
    }
    if (sliver.group.visible) pin(back, label, sliver.group.matrixWorld, { x: -label.width / 2, y: label.height / 2 });

    renderer.render(scene, camera);

    // A device that can't keep up gets fewer pixels instead of fewer frames.
    slowFrames = elapsed > 1 / 34 && elapsed < 0.4 ? slowFrames + 1 : Math.max(0, slowFrames - 2);
    if (slowFrames > 45 && pixelRatio > 0.75) {
      slowFrames = 0;
      pixelRatio = Math.max(0.75, pixelRatio * 0.75);
      renderer.setPixelRatio(pixelRatio);
      renderer.setSize(width, height, false);
    }
  }

  function run() {
    const shouldRun = onScreen && !document.hidden;
    if (shouldRun && !frame) {
      last = 0;
      frame = requestAnimationFrame(tick);
    } else if (!shouldRun && frame) {
      cancelAnimationFrame(frame);
      frame = 0;
    }
  }

  /* --- Listeners ----------------------------------------------------------------------------------------- */

  const stop = new AbortController();
  const { signal } = stop;
  section.addEventListener("pointermove", onPointerMove, { signal });
  section.addEventListener("pointerdown", onPointerMove, { signal });
  section.addEventListener("pointerup", onPointerUp, { signal });
  section.addEventListener("pointercancel", onPointerLeave, { signal });
  section.addEventListener("pointerleave", onPointerLeave, { signal });
  document.addEventListener("visibilitychange", run, { signal });
  const repaint = () => {
    paintUntil = performance.now() + 320;
  };
  for (const type of ["pointerover", "pointerout", "focusin", "focusout"]) page.addEventListener(type, repaint, { signal });
  canvas.addEventListener(
    "webglcontextlost",
    () => {
      dispose();
      onLost();
    },
    { signal },
  );

  const resize = new ResizeObserver(() => {
    if (section.clientWidth !== width || section.clientHeight !== height) layout();
  });
  resize.observe(section);
  const visibility = new IntersectionObserver(([entry]) => {
    onScreen = entry.isIntersecting;
    run();
  });
  visibility.observe(section);

  let disposed = false;
  function dispose() {
    if (disposed) return;
    disposed = true;
    stop.abort();
    resize.disconnect();
    visibility.disconnect();
    cancelAnimationFrame(frame);
    for (const { slab, material } of [...pieces, sliver]) {
      slab.dispose();
      material.dispose();
    }
    ink.dispose();
    texture.dispose();
    environment.dispose();
    renderer.dispose();
    page.style.transform = back.style.transform = "";
  }

  layout();
  block.rotation.set((-0.8 * Math.PI) / 180, (-1.2 * Math.PI) / 180, 0);
  run();
  // The pieces fly in once the graphics card is ready, so the entrance doesn't stutter.
  renderer.compileAsync(scene, camera).then(() => {
    if (!disposed) setMode("returning");
  });

  return {
    shatter() {
      wanted = "apart";
    },
    restore() {
      wanted = "whole";
    },
    dispose,
  };
}
