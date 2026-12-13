import { CircleAlert } from "lucide-react";
import { site } from "@/lib/site";

/** Says what went wrong and, on public forms, gives another way to reach us so no message is lost. */
export default function FormError({ message, offerEmail = false }: { message: string | null; offerEmail?: boolean }) {
  return (
    <div role="alert">
      {message && (
        <p className="flex gap-2.5 text-callout text-bad">
          <CircleAlert size={18} aria-hidden="true" className="mt-0.5 shrink-0" />
          <span>
            {message}
            {offerEmail && (
              <>
                {" "}
                You can also email us at{" "}
                <a href={`mailto:${site.email}`} className="underline underline-offset-2">
                  {site.email}
                </a>
                .
              </>
            )}
          </span>
        </p>
      )}
    </div>
  );
}
