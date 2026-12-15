"use client";

import { useState, type FormEvent } from "react";
import { signIn, getSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowRight, Eye, EyeOff, LoaderCircle, CircleCheck } from "lucide-react";
import { FitForgeApi } from "@/services/api";

const copy = {
  login: ["Welcome back", "Sign in to pick up where you left off.", "Sign in"],
  register: ["Create your account", "Save plans and keep your coaching history in one place.", "Create account"],
  forgot: ["Reset your password", "Enter your account email to request a reset link.", "Request reset link"],
  reset: ["Choose a new password", "Use a password you haven’t used here before.", "Save new password"],
};

type Mode = keyof typeof copy;
const input = "mt-2 w-full rounded-xl border border-border bg-card px-4 py-3 font-normal text-base text-foreground placeholder:text-muted-foreground";
const link = "font-semibold text-primary underline-offset-4 hover:underline";

export default function AuthForm({ mode }: { mode: Mode }) {
  const router = useRouter();
  const [visible, setVisible] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [done, setDone] = useState("");
  const [title, subtitle, action] = copy[mode];
  const creating = mode === "register" || mode === "reset";

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    const data = new FormData(event.currentTarget);
    const email = String(data.get("email") ?? "").trim().toLowerCase();
    const password = String(data.get("password") ?? "");
    const name = String(data.get("name") ?? "").trim();
    setError("");
    if (mode === "register" && !name) return setError("Enter your name.");
    if (creating && new TextEncoder().encode(password).length > 72) {
      return setError("Use a shorter password. The maximum length is 72 bytes.");
    }
    setBusy(true);
    try {
      if (mode === "login") {
        const result = await signIn("credentials", { email, password, redirect: false });
        if (!result?.ok || result.error) {
          setError("Sign-in failed. Check your email and password and try again.");
          return;
        }
        const session = await getSession();
        const target = new URLSearchParams(window.location.search).get("callbackUrl") ?? "";
        const admin = session?.user.role === "ADMIN";
        const allowed = /^\/(explore\/[\w-]+|dashboard\/user\/(profile|history|saved))$/.test(target)
          || (admin && /^\/dashboard\/admin\/(analytics|users|blueprints|reviews|inbox|settings)$/.test(target));
        router.replace(allowed ? target : admin ? "/dashboard/admin/analytics" : "/dashboard");
        return;
      }
      if (mode === "register") {
        await FitForgeApi.auth.register({ name, email, password });
        setDone("Your account is ready. Sign in to start saving plans.");
      } else if (mode === "forgot") {
        await FitForgeApi.auth.forgot(email);
        setDone("If the email matches an account, check your inbox and spam folder for a link. It expires in 15 minutes.");
      } else {
        const token = window.location.hash.slice(1);
        if (!/^[a-f0-9]{64}$/.test(token)) {
          setError("Open the full link from your email or request a new one.");
          return;
        }
        await FitForgeApi.auth.reset(token, password);
        window.history.replaceState(null, "", window.location.pathname);
        setDone("Your password has been updated. Sign in with your new password.");
      }
    } catch (err) {
      setError(mode === "forgot" ? "Email recovery is unavailable. Try again later or contact support."
        : err instanceof Error && mode !== "login" ? err.message : "Unable to sign in. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  if (done) return (
    <div role="status" className="space-y-5">
      <CircleCheck className="text-primary" size={40}/>
      <h1 className="text-4xl font-bold tracking-tight">{mode === "forgot" ? "Check your email" : mode === "reset" ? "Password updated" : "Account created"}</h1>
      <p>{done}</p>
      <Link href="/auth/login" className={link}>Continue to sign in →</Link>
      {mode === "forgot" && <p className="mt-5 text-sm">No email? <a href="mailto:support@fitforge.ai" className={link}>Contact support</a></p>}
    </div>
  );

  return (
    <>
      <h1 className="text-4xl font-extrabold tracking-tight sm:text-5xl">{title}</h1>
      <p className="mb-8 mt-3 text-muted-foreground">{subtitle}</p>
      <form onSubmit={submit} className="space-y-5 text-sm font-semibold" aria-busy={busy}>
        {mode === "register" && <label className="block">Full name
          <input className={input} name="name" autoComplete="name" required maxLength={100} placeholder="Your name"/>
        </label>}
        {mode !== "reset" && <label className="block">Email address
          <input className={input} name="email" type="email" autoComplete="email" required placeholder="you@example.com"/>
        </label>}
        {mode !== "forgot" && <div>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <label htmlFor="password">{mode === "reset" ? "New password" : "Password"}</label>
            {mode === "login" && <Link href="/auth/forgot" className={link}>Forgot password?</Link>}
          </div>
          <div className="relative">
            <input id="password" className={input + " pr-14"} name="password" required
              type={visible ? "text" : "password"} minLength={creating ? 8 : undefined}
              autoComplete={creating ? "new-password" : "current-password"}
              aria-describedby={creating ? "hint" : undefined}/>
            <button type="button" className="absolute right-1 bottom-1 grid size-11 place-items-center rounded-lg text-muted-foreground hover:text-foreground"
              aria-label={visible ? "Hide password" : "Show password"} onClick={() => setVisible(!visible)}>
              {visible ? <EyeOff size={19}/> : <Eye size={19}/>}
            </button>
          </div>
          {creating && <p id="hint" className="mt-2 font-normal text-muted-foreground">Use at least 8 characters.</p>}
        </div>}
        {error && <div role="alert" className="rounded-xl border border-red-500/40 bg-red-500/10 p-4 font-normal text-red-800 dark:text-red-200">
          {error} {mode === "forgot" && <a className="underline" href="mailto:support@fitforge.ai">Email support</a>}
        </div>}
        <button disabled={busy} className="flex w-full items-center justify-center gap-3 rounded-full bg-volt py-4 text-base font-bold text-[#101410] hover:brightness-95 disabled:opacity-60">
          {action} {busy ? <LoaderCircle className="animate-spin" size={19}/> : <ArrowRight size={19}/>}
        </button>
      </form>
      <div className="mt-7 text-center text-sm text-muted-foreground">
        {mode === "login" ? <>New to FitForge? <Link href="/auth/register" className={link}>Create an account</Link></>
          : mode === "reset" ? <Link href="/auth/forgot" className={link}>Request a new link</Link>
          : <Link href="/auth/login" className={link}>Back to sign in</Link>}
      </div>
    </>
  );
}
