"use client";

import { useState, type FormEvent } from "react";
import toast from "react-hot-toast";
import FormError from "@/components/FormError";
import { AdminHeader, LoadError, Loading } from "@/components/admin/ui";
import { useResource } from "@/components/admin/useResource";
import { messageFrom, sendJson } from "@/lib/submit";

type Settings = { siteTitle?: string; contactEmail?: string; socialLinks?: string[]; footerContent?: string };

export default function SettingsPage() {
  const settings = useResource<Settings>("/api/admin/settings");

  return (
    <>
      <AdminHeader
        title="Settings"
        text="Stored for reference. The public website doesn't read these yet; its contact details come from lib/site.ts."
      />
      {settings.error ? (
        <LoadError message={settings.error} onRetry={settings.reload} />
      ) : settings.data ? (
        <SettingsForm settings={settings.data} />
      ) : (
        <Loading />
      )}
    </>
  );
}

function SettingsForm({ settings }: { settings: Settings }) {
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const { socialLinks, ...fields } = Object.fromEntries(new FormData(event.currentTarget));
    setSaving(true);
    setError(null);
    try {
      await sendJson("/api/admin/settings", "POST", {
        ...fields,
        socialLinks: String(socialLinks)
          .split("\n")
          .map((link) => link.trim())
          .filter(Boolean),
      });
      toast.success("Settings saved");
    } catch (err) {
      setError(messageFrom(err));
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={save} className="max-w-xl space-y-5">
      <div>
        <label htmlFor="siteTitle" className="field-label">
          Site title
        </label>
        <input id="siteTitle" name="siteTitle" required maxLength={200} defaultValue={settings.siteTitle} className="field" />
      </div>
      <div>
        <label htmlFor="contactEmail" className="field-label">
          Contact email
        </label>
        <input
          id="contactEmail"
          name="contactEmail"
          type="email"
          required
          maxLength={254}
          defaultValue={settings.contactEmail}
          className="field"
        />
      </div>
      <div>
        <label htmlFor="socialLinks" className="field-label">
          Social links, one per line
        </label>
        <textarea id="socialLinks" name="socialLinks" defaultValue={settings.socialLinks?.join("\n")} className="field" />
      </div>
      <div>
        <label htmlFor="footerContent" className="field-label">
          Footer text
        </label>
        <textarea id="footerContent" name="footerContent" maxLength={2000} defaultValue={settings.footerContent} className="field" />
      </div>
      <FormError message={error} />
      <button type="submit" disabled={saving} className="btn btn-filled">
        {saving ? "Saving…" : "Save settings"}
      </button>
    </form>
  );
}
