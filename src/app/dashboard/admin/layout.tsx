"use client";

import Link from "next/link";
import { useSession } from "next-auth/react";

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const { data } = useSession();
  if (data?.user.role !== "ADMIN" || !data.accessToken) {
    return <div role="alert">Administrator access required. <Link href="/dashboard" className="underline">Back to overview</Link></div>;
  }
  return children;
}
