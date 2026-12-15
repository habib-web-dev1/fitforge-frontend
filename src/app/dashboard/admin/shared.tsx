"use client";

import { useSession } from "next-auth/react";
import { useState, useEffect, useRef, type ReactNode } from "react";
import { Search, X } from "lucide-react";

export const field = "min-w-0 rounded-xl border border-border bg-card px-3 py-2.5 text-sm font-normal";
export const primary = "inline-flex items-center justify-center gap-2 rounded-full bg-volt px-5 py-3 text-sm font-bold text-black hover:brightness-95 disabled:opacity-50";
export const secondary = "rounded-xl border border-border px-3 py-2 text-sm font-semibold hover:bg-muted disabled:opacity-50";
export const danger = "rounded-xl px-3 py-2 text-sm font-semibold text-red-700 hover:bg-red-500/10 dark:text-red-300 disabled:opacity-50";
export const panel = "rounded-3xl border border-border bg-card p-5 sm:p-6";

export function useAdmin<T>(load: (token: string) => Promise<{success: boolean; data: T}>) {
  const { data: session } = useSession();
  const token = session?.accessToken ?? "";
  const [data, setData] = useState<T>();
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const [notice, setNotice] = useState("");
  useEffect(() => {
    let active = true;
    load(token).then(result => {
      if (!result.success || result.data == null) throw new Error();
      if (active) setData(result.data);
    }).catch(() => { if (active) setFailed(true); });
    return () => { active = false; };
  }, [token, load, attempt]);
  useEffect(() => {
    if (!notice) return;
    const timer = setTimeout(() => setNotice(""), 4000);
    return () => clearTimeout(timer);
  }, [notice]);
  const feedback = failed ? <div role="alert" className={panel}>Couldn’t load data. <button className="underline" onClick={() => { setFailed(false); setAttempt(n => n+1); }}>Retry</button></div>
    : !data ? <p role="status" className={panel}>Loading…</p>
    : notice ? <p role="status" className="fixed bottom-5 left-1/2 z-40 -translate-x-1/2 rounded-xl bg-foreground px-5 py-3 text-sm text-background shadow-lg">{notice}</p> : null;
  return { token, id: session?.user.id, data, setData, feedback, setNotice };
}

export function Title({ title, children }: {title: string; children?: ReactNode}) {
  return <header className="flex flex-wrap items-center justify-between gap-4">
    <div><p className="mb-1 text-xs font-bold uppercase tracking-widest text-muted-foreground">Administration</p>
      <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">{title}</h1></div>{children}
  </header>;
}

export function Dialog({ title, close, children, busy }: {title: string; close: () => void; children: ReactNode; busy: boolean}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => { ref.current?.showModal(); }, []);
  return <dialog ref={ref} aria-labelledby="dialog-title" onCancel={e => {e.preventDefault(); if (!busy) close();}}
    className="m-auto max-h-[92dvh] w-[94vw] max-w-xl rounded-3xl bg-card p-6 text-foreground backdrop:bg-black/60">
    <div className="mb-5 flex items-center justify-between gap-2"><h2 id="dialog-title" className="text-xl font-bold">{title}</h2>
      <button aria-label="Close" disabled={busy} onClick={close}><X size={21}/></button></div>
    {children}
  </dialog>;
}

export function Confirm({ title, detail, action, close, submit }: {
  title: string; detail: string; action: string; close: () => void; submit: () => Promise<void>;
}) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  return <Dialog title={title} busy={busy} close={close}>
    <p className="break-words text-sm leading-6">{detail}</p>
    {error && <p role="alert" className="mt-4 text-red-600 dark:text-red-300">{error}</p>}
    <div className="mt-6 flex flex-wrap justify-end gap-3">
      <button disabled={busy} className={secondary} onClick={close}>Cancel</button>
      <button disabled={busy} className={primary} onClick={async () => {
        setBusy(true);
        try { await submit(); close(); }
        catch (err) { setError(err instanceof Error ? err.message : "Couldn’t save. Try again."); setBusy(false); }
      }}>{busy ? "Working…" : action}</button>
    </div>
  </Dialog>;
}

export function Records<T extends {_id: string}>({ rows, columns, search, cells, label, filters }: {
  rows: T[]; columns: string[]; search: (row:T) => string; cells: (row:T) => ReactNode[]; label: string; filters?: ReactNode;
}) {
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);
  const matches = rows.filter(row => search(row).toLowerCase().includes(query.trim().toLowerCase()));
  const pages = Math.max(1, Math.ceil(matches.length/10));
  const current = Math.min(page, pages);
  return <div className="space-y-4">
    <div className="flex flex-wrap items-center gap-3">
      <label className="flex min-w-0 flex-auto items-center gap-2 rounded-xl border border-border bg-card px-3">
        <Search size={17}/><input className="min-w-0 flex-1 py-3 text-sm" type="search" placeholder={label} aria-label={label}
          value={query} onChange={e => {setQuery(e.target.value); setPage(1);}}/>
      </label>{filters}
    </div>
    <table className="block w-full rounded-2xl border border-border bg-card text-left text-sm xl:table">
      <thead className="hidden text-xs uppercase tracking-wide text-muted-foreground xl:table-header-group">
        <tr>{columns.map(col => <th key={col} className="p-4">{col}</th>)}</tr>
      </thead>
      <tbody className="block xl:table-row-group">
        {matches.slice((current-1)*10,current*10).map(row => (
          <tr key={row._id} className="block border-t border-border p-4 first:border-t-0 hover:bg-muted/40 xl:table-row">
            {cells(row).map((value,i) => <td key={columns[i]} className="block py-1.5 [overflow-wrap:anywhere] xl:table-cell xl:p-4">
              <span className="mb-1 block text-xs text-muted-foreground xl:hidden">{columns[i]}</span>{value}
            </td>)}
          </tr>
        ))}
        {!matches.length && <tr className="block xl:table-row"><td className="block p-8 text-center xl:table-cell" colSpan={columns.length}>No matching records.</td></tr>}
      </tbody>
    </table>
    <div className="flex flex-wrap items-center justify-between gap-3 text-sm">
      <span>{matches.length} results</span>
      {pages > 1 && <div className="flex items-center gap-3">
        <button className={secondary} disabled={current===1} onClick={()=>setPage(current-1)}>Previous</button>
        {current} / {pages}
        <button className={secondary} disabled={current===pages} onClick={()=>setPage(current+1)}>Next</button>
      </div>}
    </div>
  </div>;
}
