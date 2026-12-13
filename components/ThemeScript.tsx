"use client";

import { useServerInsertedHTML } from "next/navigation";
import { useRef } from "react";

const applySavedTheme = `try{if(localStorage.getItem("theme")==="light")document.documentElement.dataset.theme="light"}catch(e){}`;

/** Runs before the first paint, so someone who chose the light theme never sees a flash of the dark one. */
export default function ThemeScript() {
  const inserted = useRef(false);

  useServerInsertedHTML(() => {
    if (inserted.current) return null;
    inserted.current = true;
    return <script dangerouslySetInnerHTML={{ __html: applySavedTheme }} />;
  });

  return null;
}
