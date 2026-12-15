"use client";

import { useEffect, useRef, useState } from "react";
import { Sparkles, X } from "lucide-react";
import { FitForgeApi } from "@/services/api";

export type SavedPlan = {
  _id: string;
  item: { _id: string; title: string; description: string; category: string; image: string; location: string } | null;
  personalContent?: string;
  revision?: number;
  status: "active" | "completed" | "archived";
  createdAt: string;
};

export default function ToneScaleModal({ plan, token, close, saved }: {
  plan: SavedPlan;
  token: string;
  close: () => void;
  saved: (plan: SavedPlan) => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const original = plan.item?.description ?? "";
  const initial = plan.personalContent ?? original;
  const [draft, setDraft] = useState(initial);
  const [instruction, setInstruction] = useState("");
  const [suggestion, setSuggestion] = useState("");
  const [busy, setBusy] = useState("");
  const [error, setError] = useState("");
  const [discard, setDiscard] = useState(false);
  useEffect(() => { dialog.current?.showModal(); }, []);

  function dismiss() {
    if (busy === "save") return;
    if (draft !== initial || suggestion) setDiscard(true);
    else close();
  }

  async function generate() {
    setBusy("ai");
    setError("");
    try {
      const result = await FitForgeApi.ai.modify({
        content: [plan.item?.title, plan.item?.category, draft].filter(Boolean).join("\n"),
        modificationProfile: instruction.trim(),
      }, token);
      const text = result.data?.modifiedContent?.trim();
      if (!result.success || !text) throw new Error();
      setSuggestion(text);
    } catch {
      setError("The coach couldn’t generate a revision. Your draft is still here. Try again or edit it yourself.");
    } finally { setBusy(""); }
  }

  async function save() {
    setBusy("save");
    setError("");
    try {
      const result = await FitForgeApi.bookings.saveContent(plan._id, draft, plan.revision ?? 0, token);
      if (!result.success || !result.data?.personalContent) throw new Error("Couldn’t save this plan.");
      saved({ ...plan, personalContent: result.data.personalContent, revision: result.data.revision });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Couldn’t save. Please retry.");
    } finally { setBusy(""); }
  }

  return (
    <dialog ref={dialog} aria-labelledby="plan-title" onCancel={event => { event.preventDefault(); dismiss(); }}
      className="m-auto max-h-[92dvh] w-[94vw] max-w-3xl rounded-3xl border border-border bg-card text-foreground shadow-xl backdrop:bg-black/65">
      <div className="flex items-start justify-between gap-3 border-b border-border p-5">
        <div>
          <p className="text-xs font-bold uppercase tracking-widest text-primary">Personal copy</p>
          <h2 id="plan-title" className="mt-1 text-xl font-bold">{plan.item?.title ?? "Saved plan"}</h2>
        </div>
        <button disabled={busy === "save"} aria-label="Close editor" className="rounded-full bg-muted p-2" onClick={dismiss}><X size={19}/></button>
      </div>
      {discard ? <div className="space-y-5 p-6">
        <p>Discard your unsaved changes?</p>
        <div className="flex gap-5 font-semibold">
          <button onClick={() => setDiscard(false)}>Keep editing</button>
          <button className="text-red-600 dark:text-red-300" onClick={close}>Discard changes</button>
        </div>
      </div> : <>
        <div className="space-y-4 p-5">
          <div className="flex justify-between gap-3 text-sm font-semibold">
            <label htmlFor="draft">Your plan</label>
            {original && draft !== original && <button disabled={!!busy || !!suggestion} className="text-primary" onClick={() => setDraft(original)}>Restore original</button>}
          </div>
          <textarea id="draft" value={draft} maxLength={20000} disabled={!!busy || !!suggestion} onChange={e => setDraft(e.target.value)}
            className="min-h-44 w-full rounded-xl border border-border bg-background p-4 text-sm leading-6"/>
          {suggestion ? <div className="space-y-3 rounded-2xl bg-muted p-4">
            <h3 className="font-bold">Suggested revision</h3>
            <p className="whitespace-pre-wrap text-sm leading-6">{suggestion}</p>
            <div className="flex flex-wrap gap-5 text-sm font-semibold">
              <button className="text-primary" onClick={() => { setDraft(suggestion); setSuggestion(""); }}>Use in draft</button>
              <button onClick={() => setSuggestion("")}>Keep my draft</button>
            </div>
          </div> : <div className="space-y-3 rounded-2xl bg-muted p-4">
            <label htmlFor="change" className="flex items-center gap-2 font-semibold"><Sparkles size={17}/>Customize with AI</label>
            <textarea id="change" maxLength={500} value={instruction} disabled={!!busy} onChange={e => setInstruction(e.target.value)}
              placeholder="Try a shorter session, equipment swaps or ingredient alternatives."
              className="w-full rounded-xl bg-card p-3 text-sm"/>
            <button disabled={!!busy || !instruction.trim() || !draft.trim() || draft.length > 20000}
              className="rounded-full border border-border bg-card px-4 py-2 text-sm font-bold disabled:opacity-50" onClick={generate}>
              {busy === "ai" ? "Preparing revision…" : "Preview revision"}
            </button>
          </div>}
          {draft.length > 20000 && <p role="alert">Shorten the draft to 20,000 characters before saving.</p>}
          {error && <p role="alert" className="text-sm text-red-700 dark:text-red-300">{error}</p>}
        </div>
        <div className="sticky bottom-0 flex items-center justify-end gap-5 border-t border-border bg-card p-4 text-sm font-bold">
          <button disabled={busy === "save"} onClick={dismiss}>Cancel</button>
          <button disabled={!!busy || !!suggestion || !draft.trim() || draft === initial || draft.length > 20000}
            className="rounded-full bg-volt px-5 py-3 text-black disabled:opacity-50" onClick={save}>
            {busy === "save" ? "Saving…" : "Save changes"}
          </button>
        </div>
      </>}
    </dialog>
  );
}
