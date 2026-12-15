"use client";

import Link from "next/link";

export default function ErrorPage({ unstable_retry }: { unstable_retry: () => void }) {
  return <main role="alert" className="m-auto space-y-5 px-6 py-16 text-center">
    <h1 className="text-4xl font-extrabold">This page couldn’t load</h1>
    <button className="rounded-full bg-volt px-6 py-3 font-bold text-black" onClick={()=>unstable_retry()}>Try again</button>
    <Link className="block underline" href="/">Return home</Link>
  </main>;
}
