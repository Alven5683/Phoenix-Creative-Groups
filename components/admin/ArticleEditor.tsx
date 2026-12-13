"use client";

import { useState, useSyncExternalStore } from "react";
import { Editor } from "@tinymce/tinymce-react";
import { messageFrom } from "@/lib/submit";
import { uploadImage } from "@/lib/uploads";

/** Follows the theme switch, so the editor matches the page around it. */
function useDarkTheme() {
  return useSyncExternalStore(
    (onChange) => {
      const observer = new MutationObserver(onChange);
      observer.observe(document.documentElement, { attributeFilter: ["data-theme"] });
      return () => observer.disconnect();
    },
    () => document.documentElement.dataset.theme !== "light",
    () => true,
  );
}

/** The blog's main editor. TinyMCE loads from its own CDN, so fall back to plain HTML if that's blocked. */
export default function ArticleEditor({ value, onChange }: { value: string; onChange: (html: string) => void }) {
  const dark = useDarkTheme();
  const [unavailable, setUnavailable] = useState(false);

  if (unavailable) {
    return (
      <div>
        <label htmlFor="content" className="field-label">
          Article (HTML)
        </label>
        <p className="mb-2 text-callout text-label-2">The editor couldn&apos;t load, so you&apos;re editing the HTML directly.</p>
        <textarea id="content" value={value} onChange={(event) => onChange(event.target.value)} className="field min-h-[28rem]!" />
      </div>
    );
  }

  return (
    <div>
      <p className="field-label">Article</p>
      <Editor
        key={dark ? "dark" : "light"}
        apiKey="8p0dlj1p2ljwpile2bbymmp94wfqij4iakpmfptzz5edbkqb"
        value={value}
        onEditorChange={onChange}
        onScriptsLoadError={() => setUnavailable(true)}
        init={{
          height: 640,
          menubar: "edit view insert format table",
          plugins: ["advlist", "autolink", "lists", "link", "image", "media", "table", "code", "fullscreen", "wordcount", "searchreplace"],
          toolbar:
            "undo redo | blocks | bold italic underline | bullist numlist blockquote | link image media table | alignleft aligncenter alignright | removeformat code fullscreen",
          toolbar_mode: "sliding",
          block_formats: "Paragraph=p; Heading 2=h2; Heading 3=h3; Heading 4=h4",
          branding: false,
          // Keep links to our own images as /api/media/…, which works on every page and domain.
          relative_urls: false,
          // Without this, pasted images would be saved inside the post's text.
          images_upload_handler: (image: { blob: () => Blob }) =>
            uploadImage(image.blob()).catch((error) => Promise.reject({ message: messageFrom(error), remove: true })),
          iframe_aria_text: "Article",
          skin: dark ? "oxide-dark" : "oxide",
          content_css: dark ? "dark" : "default",
          content_style: `
            body { font: 18px/1.6 -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif; max-width: 44rem; margin: 1.5rem auto; padding: 0 1rem;${dark ? " background: #141414; color: #f0f0f0;" : " color: #080808;"} }
            h1, h2, h3, h4 { font-weight: 600; letter-spacing: -0.02em; line-height: 1.2; }
            img { max-width: 100%; height: auto; }
          `,
        }}
      />
    </div>
  );
}
