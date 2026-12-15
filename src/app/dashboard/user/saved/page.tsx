"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useSession } from "next-auth/react";
import { ArrowUpRight, Search, Trash2, PencilLine, CheckCircle } from "lucide-react";
import ToneScaleModal, { type SavedPlan } from "@/components/ToneScaleModal";
import { FitForgeApi } from "@/services/api";

const statuses = ["active", "completed", "archived"] as const;

function Workspace({ token }: { token: string }) {
  const [plans, setPlans] = useState<SavedPlan[]>();
  const [filter, setFilter] = useState("all");
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);
  const [editing, setEditing] = useState<SavedPlan>();
  const [remove, setRemove] = useState("");
  const [busy, setBusy] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let current = true;
    FitForgeApi.bookings.mine(token).then(res => {
      if (!res.success || !Array.isArray(res.data)) throw new Error();
      if (current) setPlans(res.data);
    }).catch(() => { if (current) setError("Couldn’t load your saved plans."); });
    return () => { current = false; };
  }, [token, attempt]);
  useEffect(() => {
    if (!notice) return;
    const timer = setTimeout(() => setNotice(""), 3800);
    return () => clearTimeout(timer);
  }, [notice]);

  async function change(plan: SavedPlan, status?: SavedPlan["status"]) {
    setBusy(plan._id);
    setError("");
    setNotice("");
    try {
      const res = status ? await FitForgeApi.bookings.updateStatus(plan._id, { status }, token)
        : await FitForgeApi.bookings.delete(plan._id, token);
      if (!res.success) throw new Error();
      setPlans(list => list?.flatMap(row => row._id !== plan._id ? [row] : status ? [{ ...row, status }] : []));
      setNotice(status ? "Plan marked " + status + "." : "Plan deleted.");
      setRemove("");
    } catch { setError("Couldn’t update your plan. Try again."); }
    finally { setBusy(""); }
  }

  const matches = (plans ?? []).filter(plan =>
    (filter === "all" || filter === plan.status) &&
    [plan.item?.title, plan.item?.category, plan.personalContent].join(" ").toLowerCase().includes(query.trim().toLowerCase()));
  const pages = Math.max(1, Math.ceil(matches.length / 6));
  const current = Math.min(page, pages);

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-4xl font-extrabold tracking-tight">My plans</h1>
        <Link className="flex items-center gap-2 rounded-full bg-volt px-5 py-3 text-sm font-bold text-black" href="/explore">Explore plans <ArrowUpRight size={16}/></Link>
      </header>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="grid grid-cols-2 gap-1 sm:flex">
          {["all", ...statuses].map(status => (
            <button key={status} aria-pressed={filter === status} onClick={() => { setFilter(status); setPage(1); }}
              className="rounded-full px-3 py-2.5 text-sm font-semibold capitalize hover:bg-muted aria-pressed:bg-foreground aria-pressed:text-background">{status}</button>
          ))}
        </div>
        <label className="flex w-full items-center gap-2 rounded-xl border border-border bg-card px-3 sm:w-auto">
          <Search size={16}/><input type="search" aria-label="Search plans" placeholder="Search plans" className="min-w-0 flex-1 py-3 text-sm"
            value={query} onChange={event => { setQuery(event.target.value); setPage(1); }}/>
        </label>
      </div>
      {notice && <p role="status" className="fixed bottom-5 left-1/2 z-40 flex -translate-x-1/2 items-center gap-2 rounded-xl bg-foreground px-5 py-3 text-sm text-background shadow-lg"><CheckCircle size={17}/>{notice}</p>}
      {error && <p role="alert" className="sticky top-3 z-10 rounded-xl border border-red-400 bg-card p-4">{error} {!plans && <button className="underline" onClick={() => {setError(""); setAttempt(n=>n+1);}}>Retry</button>}</p>}
      {!plans ? !error && <p role="status">Loading plans…</p> : !matches.length ? (
        <div className="rounded-3xl border border-dashed border-border p-10 text-center">
          <h2 className="mb-3 text-xl font-bold">{plans.length ? "No matching plans" : "Your library is empty"}</h2>
          {plans.length ? <button className="underline" onClick={() => { setQuery(""); setFilter("all"); setPage(1); }}>Clear filters</button>
            : <Link className="font-semibold text-primary" href="/explore">Find your first plan →</Link>}
        </div>
      ) : (
        <div className="grid gap-5 md:grid-cols-2 2xl:grid-cols-3">
          {matches.slice((current-1)*6,current*6).map(plan => (
            <article key={plan._id} className="flex min-w-0 flex-col overflow-hidden rounded-3xl border border-border bg-card">
              <div className="flex h-36 items-end gap-2 bg-zinc-800 bg-cover bg-center p-4"
                style={{ backgroundImage: plan.item ? `linear-gradient(transparent,#0009),url("${plan.item.image}")` : undefined }}>
                <span className="rounded-full bg-white px-3 py-1 text-xs font-bold text-black">{plan.item?.category ?? "Unavailable"}</span>
                {plan.personalContent && <span className="rounded-full bg-volt px-3 py-1 text-xs font-bold text-black">Personalized</span>}
              </div>
              <div className="flex flex-1 flex-col gap-3 p-5">
                <h2 className="text-xl font-bold leading-tight">{plan.item?.title ?? "Original plan unavailable"}</h2>
                <p className="line-clamp-3 flex-1 whitespace-pre-line text-sm leading-6 text-muted-foreground">{plan.personalContent ?? plan.item?.description}</p>
                {plan.item && <Link href={`/explore/${plan.item._id}`} className="w-fit text-sm font-semibold text-primary">View original →</Link>}
                <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border pt-3">
                  <select aria-label="Plan status" disabled={!!busy} className="rounded-xl bg-muted p-2 text-sm capitalize" value={plan.status}
                    onChange={e => change(plan, e.target.value as SavedPlan["status"])}>
                    {statuses.map(s => <option key={s} value={s}>{s}</option>)}
                  </select>
                  <button disabled={!!busy} className="flex items-center gap-2 rounded-full bg-volt px-4 py-2 text-sm font-bold text-black" onClick={() => { setEditing(plan); setError(""); }}>
                    <PencilLine size={16}/>Open plan
                  </button>
                  <button disabled={!!busy} onClick={() => setRemove(plan._id)} className="rounded-lg p-2 hover:bg-muted" aria-label="Delete plan"><Trash2 size={17}/></button>
                </div>
                {remove === plan._id && <div className="rounded-xl bg-muted p-4 text-sm">
                  <p>Delete this saved plan and all your edits?</p>
                  <div className="mt-3 flex gap-5 font-bold">
                    <button disabled={!!busy} onClick={() => setRemove("")}>Cancel</button>
                    <button className="text-red-600 dark:text-red-300" disabled={!!busy} onClick={() => change(plan)}>Delete permanently</button>
                  </div>
                </div>}
              </div>
            </article>
          ))}
        </div>
      )}
      {pages > 1 && <div className="flex justify-center gap-5 text-sm">
        <button disabled={current === 1} className="disabled:opacity-40" onClick={() => setPage(current-1)}>Previous</button>
        {current} / {pages}
        <button disabled={current === pages} className="disabled:opacity-40" onClick={() => setPage(current+1)}>Next</button>
      </div>}
      {editing && <ToneScaleModal plan={editing} token={token} close={() => setEditing(undefined)} saved={updated => {
        setPlans(rows => rows?.map(row => row._id === updated._id ? updated : row));
        setEditing(undefined);
        setNotice("Personal plan saved.");
      }}/>}
    </div>
  );
}

export default function SavedPlansPage() {
  const { data } = useSession();
  return data?.accessToken ? <Workspace key={data.user.id} token={data.accessToken}/> : <Link href="/auth/login">Sign in to see your plans</Link>;
}
