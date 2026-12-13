import Link from "next/link";

export default function NotFound() {
  return (
    <div className="page py-28 text-center sm:py-40">
      <h1 className="text-title-1">This page doesn&rsquo;t exist.</h1>
      <p className="mx-auto mt-4 max-w-md text-balance text-lead text-label-2">The link may be old, or the address might have a typo.</p>
      <Link href="/" className="btn btn-filled mt-7">
        Go to the home page
      </Link>
    </div>
  );
}
