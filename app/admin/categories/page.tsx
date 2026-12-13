"use client";

import { useState, type FormEvent } from "react";
import toast from "react-hot-toast";
import FormError from "@/components/FormError";
import { AdminHeader, LoadedList } from "@/components/admin/ui";
import { useResource } from "@/components/admin/useResource";
import { messageFrom, sendJson } from "@/lib/submit";
import type { Named } from "@/lib/types";

export default function CategoriesPage() {
  const categories = useResource<Named[]>("/api/admin/categories");
  const [editing, setEditing] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const isTaken = (name: string, except?: string) =>
    categories.data?.some((item) => item._id !== except && item.name.toLowerCase() === name.toLowerCase());

  async function add(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const name = String(new FormData(form).get("name")).trim();
    if (!name) return setError("Enter a name for the category.");
    if (isTaken(name)) return setError(`There's already a category called ${name}.`);
    setError(null);
    try {
      await sendJson("/api/admin/categories", "POST", { name });
      form.reset();
      categories.reload();
      toast.success("Category added");
    } catch (err) {
      setError(messageFrom(err));
    }
  }

  async function rename(event: FormEvent<HTMLFormElement>, category: Named) {
    event.preventDefault();
    const newName = String(new FormData(event.currentTarget).get("name")).trim();
    if (newName === category.name) return setEditing(null);
    if (!newName) return toast.error("Enter a name for the category.");
    if (isTaken(newName, category._id)) return toast.error(`There's already a category called ${newName}.`);
    try {
      await sendJson("/api/admin/categories/edit", "PUT", { oldName: category.name, newName });
      setEditing(null);
      categories.reload();
      toast.success("Category renamed");
    } catch (err) {
      toast.error(messageFrom(err));
    }
  }

  async function remove(category: Named) {
    if (!window.confirm(`Delete the category ${category.name}? Posts in it will have no category.`)) return;
    try {
      await sendJson(`/api/admin/categories/${encodeURIComponent(category.name)}`, "DELETE");
      categories.reload();
      toast.success("Category deleted");
    } catch (err) {
      toast.error(messageFrom(err));
    }
  }

  return (
    <>
      <AdminHeader title="Categories" text="Used to group blog posts." />
      <form onSubmit={add} className="mb-8 space-y-3">
        <div className="flex max-w-xl gap-3">
          <label htmlFor="new-category" className="sr-only">
            New category name
          </label>
          <input id="new-category" name="name" maxLength={80} placeholder="New category" className="field" />
          <button type="submit" className="btn btn-filled shrink-0">
            Add
          </button>
        </div>
        <FormError message={error} />
      </form>
      <LoadedList
        resource={categories}
        empty={{ title: "No categories yet", text: "Every blog post needs a category, so add at least one before you write." }}
      >
        {(items) => (
          <ul className="group-list">
            {items.map((category) => (
              <li key={category._id} className="px-5 py-3">
                {editing === category._id ? (
                  <form onSubmit={(event) => rename(event, category)} className="flex flex-wrap gap-2">
                    <input
                      name="name"
                      aria-label={`New name for ${category.name}`}
                      defaultValue={category.name}
                      maxLength={80}
                      autoFocus
                      className="field w-auto! flex-1"
                    />
                    <button type="submit" className="btn btn-filled btn-small self-center">
                      Save
                    </button>
                    <button type="button" className="btn btn-gray btn-small self-center" onClick={() => setEditing(null)}>
                      Cancel
                    </button>
                  </form>
                ) : (
                  <div className="flex items-center gap-2">
                    <span className="min-w-0 flex-1 truncate font-medium">{category.name}</span>
                    <button type="button" className="btn btn-gray btn-small" onClick={() => setEditing(category._id)}>
                      Rename
                    </button>
                    <button type="button" className="btn btn-danger btn-small" onClick={() => remove(category)}>
                      Delete
                    </button>
                  </div>
                )}
              </li>
            ))}
          </ul>
        )}
      </LoadedList>
    </>
  );
}
