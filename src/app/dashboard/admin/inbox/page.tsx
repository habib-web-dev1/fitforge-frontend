"use client";

import { useState } from "react";
import { FitForgeApi } from "@/services/api";
import { Records, Title, useAdmin, field, secondary } from "../shared";

type Message = { _id:string; name:string; email:string; reason:string; subject:string; message:string; resolved:boolean; createdAt:string };

export default function Inbox() {
  const { data, setData, feedback, token, setNotice } = useAdmin<Message[]>(FitForgeApi.contact.inbox);
  const [filter, setFilter] = useState("open");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(false);

  async function toggle(row: Message) {
    setBusy(true);
    setError(false);
    try {
      const result = await FitForgeApi.contact.resolve(row._id,!row.resolved,token);
      if (!result.success) throw new Error();
      setData(rows => rows?.map(item => item._id === row._id ? result.data : item));
      setNotice(row.resolved ? "Message reopened." : "Message resolved.");
    } catch { setError(true); }
    finally { setBusy(false); }
  }

  return <div className="space-y-6">
    <Title title="Inbox"/>{feedback}
    {error && <p role="alert">Couldn’t update this message. Try again.</p>}
    {data && <Records rows={data.filter(row => filter === "all" || row.resolved === (filter === "resolved"))}
      label="Search messages" search={row=>[row.name,row.email,row.reason,row.subject,row.message].join(" ")}
      filters={<select className={field} aria-label="Message status" value={filter} onChange={e=>setFilter(e.target.value)}>
        <option value="open">Open</option><option value="resolved">Resolved</option><option value="all">All messages</option>
      </select>}
      columns={["Sender","Message","Received","Actions"]} cells={row=>[
        <div key="from"><strong>{row.name}</strong><p>{row.email}</p></div>,
        <details key="body"><summary className="cursor-pointer font-semibold">{row.subject}</summary>
          <p className="my-2 text-xs text-muted-foreground">{row.reason}</p><p className="whitespace-pre-wrap">{row.message}</p></details>,
        new Date(row.createdAt).toLocaleString(),
        <div className="flex flex-wrap items-center gap-3" key="actions">
          <a className="font-bold text-primary" href={`mailto:${encodeURIComponent(row.email).replace("%40","@")}?subject=${encodeURIComponent("Re: "+row.subject)}`}>Reply by email</a>
          <button className={secondary} disabled={busy} onClick={()=>toggle(row)}>{row.resolved ? "Reopen" : "Resolve"}</button>
        </div>
      ]}/>}
  </div>;
}
