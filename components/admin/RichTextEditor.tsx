"use client";

import StarterKit from "@tiptap/starter-kit";
import { EditorContent, useEditor, useEditorState, type Editor } from "@tiptap/react";
import { Bold, Heading2, Heading3, Italic, Link2, List, ListOrdered, Quote, Redo2, Undo2, type LucideIcon } from "lucide-react";

type Tool = { label: string; icon: LucideIcon; isActive?: (editor: Editor) => boolean; run: (editor: Editor) => void };

function editLink(editor: Editor) {
  const current = editor.getAttributes("link").href as string | undefined;
  const href = window.prompt("Link address (leave empty to remove the link)", current ?? "https://");
  if (href === null) return;
  const chain = editor.chain().focus().extendMarkRange("link");
  if (href.trim()) chain.setLink({ href: href.trim() }).run();
  else chain.unsetLink().run();
}

const tools: Tool[] = [
  {
    label: "Heading",
    icon: Heading2,
    isActive: (editor) => editor.isActive("heading", { level: 2 }),
    run: (editor) => editor.chain().focus().toggleHeading({ level: 2 }).run(),
  },
  {
    label: "Subheading",
    icon: Heading3,
    isActive: (editor) => editor.isActive("heading", { level: 3 }),
    run: (editor) => editor.chain().focus().toggleHeading({ level: 3 }).run(),
  },
  {
    label: "Bold",
    icon: Bold,
    isActive: (editor) => editor.isActive("bold"),
    run: (editor) => editor.chain().focus().toggleBold().run(),
  },
  {
    label: "Italic",
    icon: Italic,
    isActive: (editor) => editor.isActive("italic"),
    run: (editor) => editor.chain().focus().toggleItalic().run(),
  },
  { label: "Link", icon: Link2, isActive: (editor) => editor.isActive("link"), run: editLink },
  {
    label: "Bulleted list",
    icon: List,
    isActive: (editor) => editor.isActive("bulletList"),
    run: (editor) => editor.chain().focus().toggleBulletList().run(),
  },
  {
    label: "Numbered list",
    icon: ListOrdered,
    isActive: (editor) => editor.isActive("orderedList"),
    run: (editor) => editor.chain().focus().toggleOrderedList().run(),
  },
  {
    label: "Quote",
    icon: Quote,
    isActive: (editor) => editor.isActive("blockquote"),
    run: (editor) => editor.chain().focus().toggleBlockquote().run(),
  },
  { label: "Undo", icon: Undo2, run: (editor) => editor.chain().focus().undo().run() },
  { label: "Redo", icon: Redo2, run: (editor) => editor.chain().focus().redo().run() },
];

type RichTextEditorProps = { label: string; initialValue: string; onChange: (html: string) => void };

export default function RichTextEditor({ label, initialValue, onChange }: RichTextEditorProps) {
  const editor = useEditor({
    extensions: [StarterKit.configure({ link: { openOnClick: false } })],
    content: initialValue,
    immediatelyRender: false,
    editorProps: {
      attributes: { role: "textbox", "aria-multiline": "true", "aria-label": label, class: "article min-h-64 p-5 text-body! outline-none" },
    },
    onUpdate: ({ editor }) => onChange(editor.isEmpty ? "" : editor.getHTML()),
  });
  const active = useEditorState({
    editor,
    selector: ({ editor }) => (editor ? tools.map((tool) => tool.isActive?.(editor)) : []),
  });

  return (
    <div>
      <p className="field-label">{label}</p>
      <div className="overflow-hidden rounded-control border border-control bg-raised focus-within:border-tint">
        <div role="toolbar" aria-label="Formatting" className="flex flex-wrap gap-0.5 border-b border-separator p-1.5">
          {tools.map((tool, index) => (
            <button
              key={tool.label}
              type="button"
              title={tool.label}
              aria-label={tool.label}
              aria-pressed={tool.isActive ? Boolean(active?.[index]) : undefined}
              disabled={!editor}
              onClick={() => editor && tool.run(editor)}
              className={`flex size-10 items-center justify-center rounded-control hover:bg-fill ${active?.[index] ? "bg-fill-strong" : ""}`}
            >
              <tool.icon size={18} aria-hidden="true" />
            </button>
          ))}
        </div>
        <EditorContent editor={editor} />
      </div>
    </div>
  );
}
