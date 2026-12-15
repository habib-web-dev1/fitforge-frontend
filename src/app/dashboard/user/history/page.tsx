"use client";

import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import { ChevronDown, MessagesSquare } from "lucide-react";
import AiCoachChat from "@/components/AiCoachChat";
import { FitForgeApi } from "@/services/api";

type Entry = { _id: string; agent: string; prompt: string; response?: string; createdAt: string; tokensConsumed: number };

function History({token}: {token: string}) {
  const [rows, setRows] = useState<Entry[]>();
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState("newest");
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let active = true;
    FitForgeApi.users.getMyAiLogs(token).then(result => {
      if (!result.success || !Array.isArray(result.data)) throw new Error();
      if (active) setRows(result.data);
    }).catch(() => { if (active) setFailed(true); });
    return () => { active = false; };
  }, [token, attempt]);

  function refresh() {
    setFailed(false);
    setAttempt(n => n + 1);
  }

  const entries = rows?.filter(row => [row.agent,row.prompt,row.response].join(" ").toLowerCase().includes(query.trim().toLowerCase()))
    .sort((a,b) => {
      if (sort === "agent") return a.agent.localeCompare(b.agent);
      if (sort === "tokens") return b.tokensConsumed - a.tokensConsumed;
      return (sort === "oldest" ? 1 : -1) * a.createdAt.localeCompare(b.createdAt);
    });
  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-4xl font-extrabold tracking-tight">AI history</h1>
        <AiCoachChat inline onReply={refresh}/>
      </div>
      <div className="flex flex-wrap gap-3">
        <input type="search" aria-label="Search history" placeholder="Search questions and replies" value={query}
          onChange={e=>setQuery(e.target.value)} className="min-w-0 flex-auto rounded-xl border border-border bg-card p-3 text-sm"/>
        <select aria-label="Sort history" value={sort} onChange={e=>setSort(e.target.value)} className="rounded-xl border border-border bg-card p-3 text-sm">
          <option value="newest">Newest first</option><option value="oldest">Oldest first</option>
          <option value="agent">By assistant</option><option value="tokens">Most tokens</option>
        </select>
      </div>
      {failed ? <p role="alert">Couldn’t load your history. <button className="underline" onClick={refresh}>Retry</button></p>
        : !entries ? <p role="status">Loading history…</p>
        : !entries.length ? <p className="rounded-2xl bg-card p-8">{query ? "No matching entries." : "Your questions and coach replies will appear here."}</p>
        : entries.map(row => (
          <details key={row._id} className="group rounded-2xl border border-border bg-card p-5">
            <summary className="flex cursor-pointer items-center gap-4">
              <MessagesSquare size={20} className="hidden shrink-0 text-primary sm:block"/>
              <div className="min-w-0 flex-1">
                <p className="mb-1 text-xs text-muted-foreground">{new Date(row.createdAt).toLocaleString()} · {row.agent} · {row.tokensConsumed} tokens</p>
                <p className="truncate font-semibold group-open:hidden">{row.prompt}</p>
              </div>
              <ChevronDown className="shrink-0 group-open:rotate-180" size={18}/>
            </summary>
            <div className="mt-4 space-y-4 whitespace-pre-wrap border-t border-border pt-4 text-sm leading-6 [overflow-wrap:anywhere]">
              <p className="font-semibold">{row.prompt}</p>
              {row.response ? <p>{row.response}</p> : <p className="text-muted-foreground">Only the request was recorded for this entry.</p>}
            </div>
          </details>
        ))}
    </div>
  );
}

export default function HistoryPage() {
  const { data } = useSession();
  return data?.accessToken ? <History key={data.user.id} token={data.accessToken}/> : null;
}
