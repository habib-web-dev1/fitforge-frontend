export default function Loading() {
  return <div role="status" className="m-auto flex items-center gap-3 p-10 font-semibold">
    <span className="size-5 rounded-full border-2 border-primary border-t-transparent motion-safe:animate-spin"/>Loading FitForge…
  </div>;
}
