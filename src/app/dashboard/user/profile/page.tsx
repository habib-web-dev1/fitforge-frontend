"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useSession } from "next-auth/react";
import { FitForgeApi } from "@/services/api";

type Profile = {
  name:string; email:string; weight:number; height:number;
  targetMacros:{ protein:number; carbs:number; fat:number };
};
const input = "mt-2 w-full rounded-xl border border-border bg-background px-4 py-3 text-base font-normal";
const panel = "space-y-5 rounded-3xl border border-border bg-card p-5 sm:p-7";
const nutrients = [["protein","Protein","bg-lime-500"],["carbs","Carbs","bg-orange-400"],["fat","Fat","bg-sky-400"]] as const;

function Editor({ profile, token, id }: {profile:Profile; token:string; id:string}) {
  const [saved, setSaved] = useState(profile);
  const [draft, setDraft] = useState(profile);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const { protein, carbs, fat } = draft.targetMacros;
  const kcal = { protein:protein*4, carbs:carbs*4, fat:fat*9 };
  const total = kcal.protein + kcal.carbs + kcal.fat;
  const dirty = JSON.stringify(saved) !== JSON.stringify(draft);

  return <form className="space-y-6" onChange={()=>setMessage("")} onSubmit={async event=>{
    event.preventDefault();
    if (!draft.name.trim()) { setMessage("Enter your name."); return; }
    const body = {name:draft.name.trim(),weight:draft.weight,height:draft.height,targetMacros:draft.targetMacros};
    setBusy(true);
    try {
      const result = await FitForgeApi.users.update(id,body,token);
      if (!result.success) throw new Error();
      const next = {...draft,...body};
      setSaved(next); setDraft(next); setMessage("Profile saved.");
    } catch { setMessage("Couldn’t save your profile. Your edits are still here."); }
    finally { setBusy(false); }
  }}>
    <h1 className="text-4xl font-extrabold tracking-tight">My profile</h1>
    <fieldset disabled={busy} className="grid min-w-0 items-start gap-5 xl:grid-cols-[1.4fr_1fr]">
      <div className="space-y-5 text-sm font-semibold">
        <section className={panel}>
          <div className="flex items-center gap-4">
            <span className="grid size-14 shrink-0 place-items-center rounded-full bg-volt text-xl font-bold text-black">{draft.name.trim()[0]?.toUpperCase() || "?"}</span>
            <div className="min-w-0"><h2 className="text-xl font-bold">Account details</h2><p className="break-all font-normal text-muted-foreground">{saved.email}</p></div>
          </div>
          <label className="block">Display name<input autoComplete="name" className={input} required maxLength={100} value={draft.name} onChange={e=>setDraft({...draft,name:e.target.value})}/></label>
          <div className="grid gap-4 sm:grid-cols-2">
            {(["weight","height"] as const).map(key=><label key={key}>{key==="weight" ? "Weight (kg)" : "Height (cm)"}
              <input type="number" step="any" min="0" max="10000" placeholder="Optional" className={input}
                value={draft[key] || ""} onChange={e=>setDraft({...draft,[key]:Number(e.target.value)})}/>
            </label>)}
          </div>
        </section>
        <section className={panel}>
          <h2 className="text-xl font-bold">Daily nutrition targets</h2>
          <div className="grid gap-4 sm:grid-cols-3">
            {nutrients.map(([key,label])=><label key={key}>{label} (g)
              <input type="number" min="0" max="10000" step="any" className={input} placeholder="0"
                value={draft.targetMacros[key] || ""}
                onChange={e=>setDraft({...draft,targetMacros:{...draft.targetMacros,[key]:Number(e.target.value)}})}/>
            </label>)}
          </div>
        </section>
      </div>
      <aside className="space-y-5 rounded-3xl bg-[#101613] p-6 text-white">
        <h2 className="text-xl font-bold">Daily calorie target</h2>
        <p className="text-zinc-300"><strong className="font-display text-5xl text-volt">{Math.round(total).toLocaleString()}</strong> kcal</p>
        <div className="flex h-3 overflow-hidden rounded-full bg-white/10">
          {nutrients.map(([key,,color])=><div key={key} className={color} style={{width:(total ? kcal[key]/total*100 : 0)+"%"}}/>)}
        </div>
        {nutrients.map(([key,label,color])=><div key={key} className="flex items-center gap-2 text-sm">
          <span className={color+" size-2 rounded-full"}/>{label}<span className="ml-auto">{Math.round(kcal[key])} kcal</span>
        </div>)}
        <p className="border-t border-white/15 pt-4 text-sm text-zinc-300">This preview uses the targets you enter. Save changes to update your dashboard.</p>
      </aside>
    </fieldset>
    <div className="flex flex-wrap items-center justify-end gap-4 text-sm font-bold">
      <p role="status" className="mr-auto">{message || (dirty ? "Unsaved changes" : "")}</p>
      <button type="button" disabled={!dirty || busy} className="disabled:opacity-50" onClick={()=>{setDraft(saved);setMessage("");}}>Discard</button>
      <button className="rounded-full bg-volt px-5 py-3 text-black disabled:opacity-50" disabled={!dirty || busy}>{busy ? "Saving…" : "Save changes"}</button>
    </div>
  </form>;
}

function ProfileLoader({id,token}:{id:string;token:string}) {
  const [profile,setProfile] = useState<Profile>();
  const [failed,setFailed] = useState(false);
  const [attempt,setAttempt] = useState(0);
  useEffect(()=>{
    let current = true;
    FitForgeApi.users.getById(id,token).then(({data,success})=>{
      if (!success || !data) throw new Error();
      const {name,email,weight,height,targetMacros} = data;
      if (current) setProfile({name:name ?? "",email,weight:weight ?? 0,height:height ?? 0,targetMacros:{protein:0,carbs:0,fat:0,...targetMacros}});
    }).catch(()=>{if(current)setFailed(true);});
    return ()=>{current=false;};
  },[id,token,attempt]);
  if(failed)return <p role="alert">Couldn’t load your profile. <button className="underline" onClick={()=>{setFailed(false);setAttempt(n=>n+1);}}>Retry</button></p>;
  return profile ? <Editor id={id} token={token} profile={profile}/> : <p role="status">Loading profile…</p>;
}

export default function ProfilePage() {
  const { data } = useSession();
  return data?.accessToken ? <ProfileLoader key={data.user.id} id={data.user.id} token={data.accessToken}/> : <Link href="/auth/login">Sign in to view your profile</Link>;
}
