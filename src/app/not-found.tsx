import Link from "next/link";

export default function NotFound() {
  return <main className="m-auto space-y-5 px-6 py-16 text-center">
    <p className="font-bold text-primary">404</p>
    <h1 className="text-4xl font-extrabold">Page not found</h1>
    <p>This page may have moved or been removed.</p>
    <Link className="inline-block rounded-full bg-volt px-6 py-3 font-bold text-black" href="/">Back to FitForge</Link>
  </main>;
}
