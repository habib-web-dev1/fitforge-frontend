import Link from "next/link";

export default function Brand() {
  return (
    <Link href="/" aria-label="FitForge home" className="inline-flex items-center gap-2 font-display text-2xl font-extrabold tracking-tighter">
      <svg aria-hidden="true" viewBox="0 0 40 40" className="size-10">
        <rect width="40" height="40" rx="12" fill="var(--volt)" />
        <path fill="#101410" d="M13 9h21l-4 6H18l-1.5 4h11l-4 6h-9l-2 6H5z"/>
      </svg>
      FitForge
    </Link>
  );
}
