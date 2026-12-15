"use client";

import { useState } from "react";
import { FitForgeApi } from "@/services/api";
import { Title, useAdmin, Records, Confirm, danger, field, primary, panel } from "../shared";

type Review = { _id:string; user:{name:string}|null; item:{_id:string; title:string}|null; rating:number; comment:string; createdAt:string };

export default function Reviews() {
  const { data, token, setData, feedback, setNotice } = useAdmin<Review[]>(FitForgeApi.dashboard.moderation);
  const [item, setItem] = useState("");
  const [remove, setRemove] = useState<Review>();
  const [summary, setSummary] = useState("");
  const [busy, setBusy] = useState(false);
  const choices = new Map<string,string>();
  data?.forEach(row=>{ if(row.item) choices.set(row.item._id,row.item.title); });
  async function summarize() {
    setBusy(true); setSummary("");
    try {
      const result = await FitForgeApi.ai.reviewSummary(item,token);
      setSummary(result.data?.summary || "No summary available.");
    } catch { setSummary("Couldn’t summarize these reviews. Try again later."); }
    finally { setBusy(false); }
  }
  return <div className="space-y-6">
    <Title title="Reviews"/>{feedback}
    {data && <Records rows={data.filter(row=>!item || row.item?._id===item)} label="Search reviews, members or plans"
      search={row=>[row.user?.name,row.item?.title,row.comment].join(" ")}
      filters={<>
        <select aria-label="Filter plan" className={field+" max-w-full sm:max-w-64"} disabled={busy} value={item} onChange={e=>{setItem(e.target.value);setSummary("");}}>
          <option value="">All plans</option>{Array.from(choices,([id,name])=><option value={id} key={id}>{name}</option>)}
        </select>
        <button className={primary} disabled={!item || busy} onClick={summarize}>{busy ? "Summarizing…" : "Summarize plan reviews"}</button>
        {summary && <div role="status" className={panel+" w-full whitespace-pre-wrap text-sm leading-6"}>{summary}</div>}
      </>}
      columns={["Plan","Member","Rating","Comment","Actions"]}
      cells={row=>[row.item?.title ?? "Removed plan",row.user?.name || "Former member",row.rating+" / 5",
        <div key="comment"><p>{row.comment}</p><time className="text-xs text-muted-foreground">{new Date(row.createdAt).toLocaleDateString()}</time></div>,
        <button key="delete" className={danger} disabled={busy} onClick={()=>setRemove(row)}>Delete</button>]}/>}
    {remove && data && <Confirm title="Delete review?" detail={`Remove this review and recalculate the rating? “${remove.comment}”`} action="Delete review"
      close={()=>setRemove(undefined)} submit={async()=>{
        await FitForgeApi.reviews.delete(remove._id,token);
        const remaining = data.filter(row=>row._id!==remove._id);
        setData(remaining); setSummary(""); setNotice("Review deleted.");
        if (!remaining.some(row=>row.item?._id===item)) setItem("");
      }}/>}
  </div>;
}
