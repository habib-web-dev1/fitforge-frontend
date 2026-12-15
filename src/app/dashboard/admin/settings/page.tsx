"use client";

import { useState } from "react";
import { FitForgeApi } from "@/services/api";
import { Title, useAdmin, primary, field, panel, secondary } from "../shared";

type Settings = Parameters<typeof FitForgeApi.dashboard.saveSettings>[1];
const toggles = [
  ["registrations","New accounts","Allow visitors to register. Existing members can still sign in when paused."],
  ["reviews","Review submissions","Allow members to post reviews. Existing reviews remain visible."],
  ["ai","AI tools","Enable coaching, plan revisions, descriptions and summaries for all accounts."],
] as const;

export default function SettingsPage() {
  const { data, token, setData, feedback, setNotice } = useAdmin<Settings>(FitForgeApi.dashboard.settings);
  const [draft, setDraft] = useState<Settings>();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const config = draft ?? data;
  return <div className="max-w-3xl space-y-6">
    <Title title="Platform settings"/>{feedback}
    {config && <form className={panel+" space-y-6"} onSubmit={async event=>{
      event.preventDefault(); setBusy(true); setError("");
      try {
        const result = await FitForgeApi.dashboard.saveSettings(token,config);
        if (!result.success || !result.data) throw new Error();
        setData(result.data); setDraft(undefined); setNotice("Settings saved.");
      } catch { setError("Couldn’t save settings. Your changes are still here."); }
      finally { setBusy(false); }
    }}>
      <h2 className="text-xl font-bold">Platform access</h2>
      {toggles.map(([key,title,text])=><label key={key} className="flex cursor-pointer items-center justify-between gap-5 border-t border-border pt-5">
        <span><strong>{title}</strong><span className="mt-1 block text-sm text-muted-foreground">{text}</span></span>
        <input type="checkbox" role="switch" aria-label={title} className="h-6 w-11 shrink-0 cursor-pointer appearance-none rounded-full bg-zinc-400 p-1 before:block before:size-4 before:rounded-full before:bg-black before:transition-transform checked:bg-volt checked:before:translate-x-5"
          checked={config[key]} disabled={busy} onChange={e=>setDraft({...config,[key]:e.target.checked})}/>
      </label>)}
      <label className="grid gap-2 text-sm font-semibold">AI model
        <select className={field} disabled={busy || !config.ai} value={config.model} onChange={e=>setDraft({...config,model:e.target.value})}>
          <option value="gemini-2.5-flash">Gemini 2.5 Flash</option>
          <option value="gemini-2.5-pro">Gemini 2.5 Pro</option>
        </select>
      </label>
      {error && <p role="alert">{error}</p>}
      <div className="flex flex-wrap justify-end gap-3">
        <button type="button" className={secondary} disabled={!draft || busy} onClick={()=>{setDraft(undefined);setError("");}}>Discard</button>
        <button className={primary} disabled={!draft || busy}>{busy ? "Saving…" : "Save changes"}</button>
      </div>
    </form>}
  </div>;
}
