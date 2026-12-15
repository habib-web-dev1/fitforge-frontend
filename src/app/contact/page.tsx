"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight, CheckCircle, Mail } from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { FitForgeApi } from "@/services/api";

const input = "mt-2 block w-full min-w-0 rounded-xl border border-border bg-background px-4 py-3 text-base font-normal";
const reasons = ["General enquiry","Technical support","Billing and subscriptions","Coach partnership","Team access","Press and media","Other"];

export default function Contact() {
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  return <>
    <Navbar/>
    <main className="mx-auto grid w-full max-w-6xl flex-1 items-start gap-10 px-5 py-12 sm:px-8 lg:grid-cols-[2fr_3fr] lg:py-20">
      <section>
        <p className="mb-4 text-xs font-bold uppercase tracking-[.2em] text-primary">FitForge support</p>
        <h1 className="text-5xl font-extrabold leading-none tracking-tight sm:text-6xl">How can<br/>we help?</h1>
        <p className="mt-5 max-w-sm leading-7 text-muted-foreground">Tell us what happened and what you expected. For a technical issue, include the page and device you used.</p>
        <a className="mt-6 inline-flex items-center gap-2 font-semibold hover:underline" href="mailto:support@fitforge.ai"><Mail size={18}/>support@fitforge.ai</a>
        <div className="mt-8 space-y-3 border-t border-border pt-6 text-sm">
          <h2 className="font-bold">Quick links</h2>
          <Link className="block text-primary hover:underline" href="/auth/forgot">Reset your password →</Link>
          <Link className="block text-primary hover:underline" href="/dashboard/user/saved">Find saved plans →</Link>
        </div>
      </section>
      <section className="min-w-0 rounded-3xl border border-border bg-card p-5 sm:p-8">
        {sent ? <div className="space-y-4" role="status">
          <CheckCircle size={36} className="text-primary"/>
          <h2 className="text-2xl font-bold">Message received</h2>
          <p>Your message is in the FitForge support inbox.</p>
          <button className="font-bold underline" onClick={()=>setSent(false)}>Send another message</button>
        </div> : <form onSubmit={async e=>{
          e.preventDefault();
          const form = new FormData(e.currentTarget);
          const text = (key:string) => String(form.get(key) ?? "").trim();
          const body = {name:text("name"),email:text("email"),reason:text("reason"),subject:text("subject"),message:text("message")};
          if (Object.values(body).some(value=>!value)) {setError("Complete each field before sending.");return;}
          setBusy(true); setError("");
          try {
            const result = await FitForgeApi.contact.submit(body);
            if (!result.success || !result.data?.id) throw new Error();
            setSent(true);
          } catch { setError("We couldn’t save your message. Try again or email support directly."); }
          finally { setBusy(false); }
        }}>
          <fieldset disabled={busy} className="grid min-w-0 gap-5 text-sm font-semibold">
            <legend className="mb-6 font-display text-2xl font-bold">Send a message</legend>
            <div className="grid gap-5 sm:grid-cols-2">
              <label>Name<input name="name" autoComplete="name" className={input} required maxLength={100}/></label>
              <label>Email address<input type="email" autoComplete="email" name="email" className={input} required maxLength={254}/></label>
            </div>
            <label>Topic<select name="reason" className={input}>{reasons.map(reason=><option key={reason}>{reason}</option>)}</select></label>
            <label>Subject<input name="subject" required maxLength={160} className={input}/></label>
            <label>Message<textarea name="message" required maxLength={5000} rows={5} className={input}/></label>
            <p className="text-xs font-normal text-muted-foreground">Please leave out passwords, payment details and private medical information.</p>
            {error && <p className="text-red-700 dark:text-red-300" role="alert">{error}</p>}
            <button className="flex items-center justify-center gap-3 rounded-full bg-volt px-6 py-4 font-bold text-black disabled:opacity-50">{busy ? "Sending…" : "Send message"} <ArrowRight size={17}/></button>
          </fieldset>
        </form>}
      </section>
    </main>
    <Footer/>
  </>;
}
