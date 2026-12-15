"use client";

import { useState } from "react";
import Link from "next/link";
import { FitForgeApi } from "@/services/api";
import { Title, useAdmin, Records, Confirm, Dialog, primary, secondary, danger, field } from "../shared";

type Plan = { _id: string; title: string; description: string; price: number; category: string; location: string; image: string };
const blank: Plan = {_id:"",title:"",description:"",price:0,category:"Hypertrophy",location:"Commercial Gym",image:""};
const categories = ["Hypertrophy","HIIT Endurance","Calisthenics","Keto Diet"];

function Editor({ plan, token, close, saved }: {plan: Plan; token: string; close:()=>void; saved:(row:Plan)=>void}) {
  const [title, setTitle] = useState(plan.title);
  const [description, setDescription] = useState(plan.description);
  const [busy, setBusy] = useState("");
  const [error, setError] = useState("");
  async function generate() {
    setBusy("ai"); setError("");
    try {
      const result = await FitForgeApi.ai.generateDescription(title.trim(),token);
      if (!result.data?.description) throw new Error();
      setDescription(result.data.description);
    } catch { setError("Couldn’t generate a description. Try again or write your own."); }
    finally { setBusy(""); }
  }
  return <Dialog title={plan._id ? "Edit plan" : "New plan"} close={close} busy={!!busy}>
    <form className="grid gap-4 text-sm font-semibold" onSubmit={async event => {
      event.preventDefault();
      const values = new FormData(event.currentTarget);
      const body = { title:title.trim(), description:description.trim(), price:Number(values.get("price")),
        location:String(values.get("location")).trim(), image:String(values.get("image")).trim(), category:String(values.get("category")).trim() };
      if (!body.title || !body.description || !body.location || !body.category) { setError("Complete all fields."); return; }
      setBusy("save"); setError("");
      try {
        const result = plan._id ? await FitForgeApi.items.update(plan._id,body,token) : await FitForgeApi.items.create(body,token);
        if (!result.data?._id) throw new Error("Couldn’t save the plan.");
        saved(result.data);
      } catch(err) { setError(err instanceof Error ? err.message : "Save failed."); setBusy(""); }
    }}>
      <label className="grid gap-1">Title<input className={field} value={title} disabled={!!busy} required onChange={e=>setTitle(e.target.value)}/></label>
      <div className="grid gap-3 sm:grid-cols-2">
        <label className="grid gap-1">Category<input list="categories" name="category" defaultValue={plan.category} className={field} required/></label>
        <datalist id="categories">{categories.map(name=><option value={name} key={name}/>)}</datalist>
        <label className="grid gap-1">Price (USD)<input name="price" type="number" min="0" step="0.01" defaultValue={plan.price} className={field} required/></label>
      </div>
      <label className="grid gap-1">Location<input className={field} name="location" required defaultValue={plan.location}/></label>
      <label className="grid gap-1">Image URL<input className={field} name="image" type="url" pattern="https?://.+" required defaultValue={plan.image}/></label>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <label htmlFor="description">Description</label>
        <button type="button" className={secondary} disabled={!title.trim() || !!busy} onClick={generate}>{busy==="ai" ? "Drafting…" : "Draft with AI"}</button>
      </div>
      <textarea id="description" className={field} rows={6} value={description} required disabled={!!busy} onChange={e=>setDescription(e.target.value)}/>
      {error && <p role="alert">{error}</p>}
      <button className={primary} disabled={!!busy}>{busy==="save" ? "Saving…" : "Save plan"}</button>
    </form>
  </Dialog>;
}

export default function Plans() {
  const { data, token, setData, feedback, setNotice } = useAdmin<Plan[]>(FitForgeApi.dashboard.catalog);
  const [edit, setEdit] = useState<Plan>();
  const [remove, setRemove] = useState<Plan>();
  return <div className="space-y-6">
    <Title title="Plan catalog"><button className={primary} disabled={!data} onClick={()=>setEdit(blank)}>New plan</button></Title>
    {feedback}
    {data && <Records rows={data} label="Search title, category or location" search={row=>[row.title,row.category,row.location].join(" ")}
      columns={["Plan","Category","Price","Actions"]} cells={row=>[
        <Link key="plan" href={`/explore/${row._id}`} className="font-bold hover:underline">{row.title}</Link>, row.category,
        row.price ? "$"+row.price.toFixed(2) : "Free",
        <div className="flex flex-wrap gap-2" key="buttons"><button className={secondary} onClick={()=>setEdit(row)}>Edit</button>
          <button className={danger} onClick={()=>setRemove(row)}>Delete</button></div>
      ]}/>}
    {edit && data && <Editor plan={edit} token={token} close={()=>setEdit(undefined)} saved={row=>{
      setData(edit._id ? data.map(item=>item._id===row._id ? row : item) : [row,...data]);
      setEdit(undefined); setNotice("Plan saved.");
    }}/>}
    {remove && data && <Confirm title="Delete plan?" detail={`Remove “${remove.title}” from the catalog? Members will lose access to the original plan.`}
      action="Delete plan" close={()=>setRemove(undefined)} submit={async()=>{
        await FitForgeApi.items.delete(remove._id,token);
        setData(data.filter(row=>row._id!==remove._id)); setNotice("Plan deleted.");
      }}/>}
  </div>;
}
