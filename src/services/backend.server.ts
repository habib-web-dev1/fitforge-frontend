// Server-side only. Never send deployment credentials through a browser or redirect.
export function backendRequest(path: string, init: RequestInit) {
  const base = process.env.BACKEND_URL;
  if (!base) throw new Error("Missing BACKEND_URL");
  const url = new URL("/api/" + path, base);
  if (!url.pathname.startsWith("/api/")) throw new Error("Invalid backend path");
  const headers = new Headers(init.headers);
  const bypass = process.env.VERCEL_AUTOMATION_BYPASS_SECRET;
  if (bypass) headers.set("x-vercel-protection-bypass", bypass);
  return fetch(url, {
    ...init, headers, cache: "no-store", redirect: "error",
    signal: AbortSignal.timeout(path.startsWith("ai/") ? 60000 : 20000),
  });
}
