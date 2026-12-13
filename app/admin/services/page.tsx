import Link from "next/link";
import EmptyState from "@/components/EmptyState";
import { AdminHeader } from "@/components/admin/ui";

export default function AdminServicesPage() {
  return (
    <>
      <AdminHeader title="Services" />
      <EmptyState
        title="Services are edited in the code"
        text="The text on the services pages lives in lib/staticServices.ts. Ask your developer to change it."
      >
        <Link href="/services" className="btn btn-gray">
          View services page
        </Link>
      </EmptyState>
    </>
  );
}
