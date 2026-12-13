import { text } from "@/lib/api";

type AuthorRecord = {
  _id: unknown;
  name?: string | null;
  role?: string | null;
  avatar?: string | null;
  social?: { facebook?: string | null; linkedin?: string | null } | null;
};

export function serializeAuthor(author: AuthorRecord) {
  return {
    _id: String(author._id),
    name: author.name ?? "",
    role: author.role ?? "",
    avatar: author.avatar ?? "",
    facebook: author.social?.facebook ?? "",
    linkedin: author.social?.linkedin ?? "",
  };
}

/** Uses dotted paths so saving Facebook and LinkedIn leaves any other stored social links alone. */
export function authorUpdate(body: Record<string, unknown>) {
  const { social, ...fields } = authorFields(body);
  return { ...fields, "social.facebook": social.facebook, "social.linkedin": social.linkedin };
}

export function authorFields(body: Record<string, unknown>) {
  return {
    name: text(body, "name", { label: "Name", required: true, max: 120 }),
    role: text(body, "role", { label: "Role", max: 120 }),
    avatar: text(body, "avatar", { label: "Photo", max: 2000 }),
    social: {
      facebook: text(body, "facebook", { label: "Facebook link", max: 500 }),
      linkedin: text(body, "linkedin", { label: "LinkedIn link", max: 500 }),
    },
  };
}
