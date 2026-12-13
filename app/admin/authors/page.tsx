"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import toast from "react-hot-toast";
import Avatar from "@/components/Avatar";
import FormError from "@/components/FormError";
import ImageField from "@/components/admin/ImageField";
import { AdminHeader, LoadedList } from "@/components/admin/ui";
import { useResource } from "@/components/admin/useResource";
import { messageFrom, sendJson } from "@/lib/submit";
import type { AuthorRecord } from "@/lib/types";

export default function AuthorsPage() {
  const authors = useResource<AuthorRecord[]>("/api/admin/authors");
  const [editing, setEditing] = useState<AuthorRecord | "new" | null>(null);

  async function remove(author: AuthorRecord) {
    if (!window.confirm(`Delete ${author.name}? Their posts will have no author.`)) return;
    try {
      await sendJson("/api/admin/authors/delete", "DELETE", { _id: author._id });
      authors.update((list) => list.filter((other) => other._id !== author._id));
      toast.success("Author deleted");
    } catch (error) {
      toast.error(messageFrom(error));
    }
  }

  const addButton = (
    <button type="button" className="btn btn-filled" onClick={() => setEditing("new")}>
      Add author
    </button>
  );

  return (
    <>
      <AdminHeader title="Authors" text="Shown next to the blog posts they write.">
        {Boolean(authors.data?.length) && addButton}
      </AdminHeader>
      <LoadedList
        resource={authors}
        empty={{ title: "No authors yet", text: "Every blog post needs an author, so add at least one before you write.", action: addButton }}
      >
        {(items) => (
          <ul className="group-list">
            {items.map((author) => (
              <li key={author._id} className="flex flex-wrap items-center gap-x-4 gap-y-3 px-5 py-3.5">
                <Avatar src={author.avatar} name={author.name} />
                <div className="min-w-40 flex-1">
                  <p className="font-medium">{author.name}</p>
                  {author.role && <p className="text-callout text-label-2">{author.role}</p>}
                </div>
                <div className="flex gap-2">
                  <button type="button" className="btn btn-gray btn-small" onClick={() => setEditing(author)}>
                    Edit
                  </button>
                  <button type="button" className="btn btn-danger btn-small" onClick={() => remove(author)}>
                    Delete
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </LoadedList>
      {editing && (
        <AuthorSheet
          author={editing === "new" ? undefined : editing}
          onClose={() => setEditing(null)}
          onSaved={() => {
            setEditing(null);
            authors.reload();
          }}
        />
      )}
    </>
  );
}

function AuthorSheet({ author, onClose, onSaved }: { author?: AuthorRecord; onClose: () => void; onSaved: () => void }) {
  const sheet = useRef<HTMLDialogElement>(null);
  const [avatar, setAvatar] = useState(author?.avatar ?? "");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const dialog = sheet.current;
    dialog?.showModal();
    return () => dialog?.close();
  }, []);

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const fields = { ...Object.fromEntries(new FormData(event.currentTarget)), avatar };
    setSaving(true);
    setError(null);
    try {
      if (author) await sendJson("/api/admin/authors/edit", "PUT", { _id: author._id, ...fields });
      else await sendJson("/api/admin/authors", "POST", fields);
      toast.success(author ? "Author saved" : "Author added");
      onSaved();
    } catch (err) {
      setError(messageFrom(err));
      setSaving(false);
    }
  }

  return (
    <dialog
      ref={sheet}
      aria-labelledby="author-title"
      className="sheet"
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
    >
      <h2 id="author-title" className="text-title-2">
        {author ? "Edit author" : "Add author"}
      </h2>
      <form onSubmit={save} className="mt-6 space-y-5">
        <div>
          <label htmlFor="name" className="field-label">
            Name
          </label>
          <input id="name" name="name" required maxLength={120} defaultValue={author?.name} className="field" />
        </div>
        <div>
          <label htmlFor="role" className="field-label">
            Job title
          </label>
          <input id="role" name="role" maxLength={120} defaultValue={author?.role} className="field" />
        </div>
        <ImageField label="Photo" value={avatar} onChange={setAvatar} previewClassName="size-20 rounded-full" />
        <div>
          <label htmlFor="facebook" className="field-label">
            Facebook link
          </label>
          <input id="facebook" name="facebook" type="url" maxLength={500} defaultValue={author?.facebook} className="field" />
        </div>
        <div>
          <label htmlFor="linkedin" className="field-label">
            LinkedIn link
          </label>
          <input id="linkedin" name="linkedin" type="url" maxLength={500} defaultValue={author?.linkedin} className="field" />
        </div>
        <FormError message={error} />
        <div className="flex flex-wrap gap-3">
          <button type="submit" disabled={saving} className="btn btn-filled">
            {saving ? "Saving…" : author ? "Save author" : "Add author"}
          </button>
          <button type="button" className="btn btn-gray" onClick={onClose}>
            Cancel
          </button>
        </div>
      </form>
    </dialog>
  );
}
