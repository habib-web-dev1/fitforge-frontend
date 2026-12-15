"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useSession } from "next-auth/react";
import { ArrowUpRight, Check, Plus, Dumbbell, CircleCheck, MessagesSquare } from "lucide-react";
import AiCoachChat from "@/components/AiCoachChat";
import { FitForgeApi } from "@/services/api";

type Overview = {
  name: string;
  weeklyGoal?: number;
  workoutDays: string[];
  active: number;
  completed: number;
  prompts: number;
  macros?: { protein: number; fat: number; carbs: number };
  plans: { _id: string; title: string; image: string; category: string; location: string }[];
};

const card = "min-w-0 rounded-3xl border border-border bg-card p-5 sm:p-6";
const heading = "text-xl font-bold tracking-tight";
const saved = "/dashboard/user/saved";
const profile = "/dashboard/user/profile";

function localDay(date: Date) {
  return [date.getFullYear(), String(date.getMonth()+1).padStart(2,"0"), String(date.getDate()).padStart(2,"0")].join("-");
}

function Training({ data, save, busy }: {
  data: Overview;
  save: (change: { day: string; logged: boolean } | { weeklyGoal: number }) => void;
  busy: boolean;
}) {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 60000);
    return () => clearInterval(timer);
  }, []);
  const today = localDay(now);
  const days = new Set(data.workoutDays);
  const calendar = Array.from({ length: 28 }, (_, index) => {
    const date = new Date(now);
    date.setDate(now.getDate() - (now.getDay() + 6) % 7 - 21 + index);
    const key = localDay(date);
    return { key, date, logged: days.has(key) };
  });
  const weeks = [0, 7, 14, 21].map(i => calendar.slice(i, i + 7));
  const count = weeks[3].filter(d => d.logged).length;
  const goal = data.weeklyGoal;

  return (
    <section className="rounded-3xl bg-[#101613] p-5 text-white sm:p-7">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h2 className={heading}>Training this week</h2>
        <label className="flex items-center gap-2 text-sm text-zinc-300">Weekly goal
          <select disabled={busy} value={goal ?? ""} onChange={e => save({ weeklyGoal: Number(e.target.value) })}
            className="rounded-xl border border-white/20 bg-[#202921] px-3 py-2 font-semibold text-white">
            <option value="" disabled>Set goal</option>
            {[1,2,3,4,5,6,7].map(n => <option key={n} value={n}>{n} {n === 1 ? "day" : "days"}</option>)}
          </select>
        </label>
      </div>
      <div className="mt-6 grid gap-7 xl:grid-cols-[1.7fr_1fr]">
        <div>
          <p className="mb-5 flex items-baseline gap-2">
            <strong className="font-display text-5xl tracking-tight text-volt">{count}{goal && <span className="text-3xl text-white/60"> / {goal}</span>}</strong>
            <span className="text-sm text-zinc-300">{goal && count >= goal ? "Goal reached" : "training days"}</span>
          </p>
          <div className="grid grid-cols-7 gap-1 sm:gap-2">
            {weeks[3].map(({ key, date, logged }) => (
              <button key={key} disabled={busy || key > today} aria-pressed={logged}
                aria-label={date.toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" })}
                onClick={() => save({ day: key, logged: !logged })}
                className={`flex flex-col items-center gap-2 rounded-xl py-3 text-sm transition disabled:opacity-50 ${logged ? "bg-volt text-black" : "bg-white/10 enabled:hover:bg-white/20"} ${key === today ? "outline outline-1 outline-volt" : ""}`}>
                <span className="text-xs">{date.toLocaleDateString("en-US", { weekday: "short" })}</span>
                <strong>{date.getDate()}</strong>
                {logged ? <Check size={16}/> : <Plus size={16}/>}
              </button>
            ))}
          </div>
          <p className="mt-4 text-sm text-zinc-300" aria-live="polite">{busy ? "Saving…" : "Select a day to log or undo a workout."}</p>
        </div>
        <figure className="flex flex-col justify-center rounded-2xl border border-white/10 bg-white/5 p-5">
          <figcaption className="mb-4 text-sm font-semibold">Training days by week</figcaption>
          {weeks.map((week, index) => {
            const total = week.filter(d => d.logged).length;
            return (
              <div key={week[0].key} className="grid grid-cols-[5rem_1fr_1rem] items-center gap-3 py-2 text-xs text-zinc-300">
                <span>{index === 3 ? "This week" : week[0].date.toLocaleDateString("en-US", { month: "short", day: "numeric" })}</span>
                <div className="h-2 overflow-hidden rounded-full bg-white/10">
                  <div className={`h-full rounded-full ${index === 3 ? "bg-volt" : "bg-white/60"}`} style={{width: total / 7 * 100 + "%"}}/>
                </div>
                <strong>{total}</strong>
              </div>
            );
          })}
        </figure>
      </div>
    </section>
  );
}

function Dashboard({ token }: { token: string }) {
  const [data, setData] = useState<Overview>();
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const [error, setError] = useState("");
  useEffect(() => {
    let current = true;
    FitForgeApi.dashboard.overview(token).then(result => {
      if (!result.success || !result.data) throw new Error();
      if (current) setData(result.data);
    }).catch(() => { if (current) setFailed(true); });
    return () => { current = false; };
  }, [token, attempt]);

  async function save(change: Parameters<typeof FitForgeApi.dashboard.activity>[1]) {
    if (busy) return;
    setBusy(true);
    setError("");
    try {
      const result = await FitForgeApi.dashboard.activity(token, change);
      if (!result.success) throw new Error();
      setData(prev => prev && { ...prev, ...result.data });
    } catch {
      setError("Couldn’t save your change. Try again.");
    } finally {
      setBusy(false);
    }
  }

  if (failed) return <div role="alert" className={card}>Couldn’t load your dashboard. <button className="underline" onClick={() => { setFailed(false); setAttempt(n => n + 1); }}>Try again</button> or <Link className="underline" href="/auth/login">sign in again</Link>.</div>;
  if (!data) return <div role="status" className="h-80 rounded-3xl bg-muted p-8 motion-safe:animate-pulse">Loading your overview…</div>;

  const { protein, carbs, fat } = data.macros ?? { protein: 0, carbs: 0, fat: 0 };
  const calories = protein * 4 + carbs * 4 + fat * 9;
  const first = data.name?.trim().split(/\s+/)[0];
  const stats = [
    ["Active plans", data.active, Dumbbell, saved],
    ["Completed plans", data.completed, CircleCheck, saved],
    ["AI requests", data.prompts, MessagesSquare, "/dashboard/user/history"],
  ] as const;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="break-all text-3xl font-extrabold tracking-tight sm:text-4xl">{first ? `Hello, ${first}` : "Your overview"}</h1>
        <AiCoachChat inline />
      </div>
      {error && <p role="alert" className="text-red-600 dark:text-red-300">{error}</p>}
      <Training data={data} save={save} busy={busy}/>
      <div className="grid gap-3 sm:grid-cols-3">
        {stats.map(([label, value, Icon, href]) => (
          <Link key={label} href={href} className="flex items-center gap-3 rounded-2xl border border-border bg-card p-4 hover:border-primary">
            <Icon size={20} className="shrink-0 text-primary"/>
            <span className="text-sm font-medium">{label}</span>
            <strong className="ml-auto text-2xl">{value}</strong>
          </Link>
        ))}
      </div>
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-[1.5fr_1fr]">
        <section className={card}>
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <h2 className={heading}>Active plans</h2>
            <Link href={saved} className="text-sm font-semibold text-primary">View all</Link>
          </div>
          {data.plans.map(plan => (
            <Link href={`/explore/${plan._id}`} key={plan._id} className="flex items-center gap-3 border-t border-border py-3 hover:text-primary">
              <span className="size-14 shrink-0 rounded-xl bg-muted bg-cover bg-center" style={{backgroundImage: `url("${plan.image}")`}}/>
              <div className="min-w-0 flex-1">
                <p className="truncate font-semibold">{plan.title}</p>
                <p className="truncate text-xs text-muted-foreground">{plan.category} · {plan.location}</p>
              </div>
              <ArrowUpRight size={18}/>
            </Link>
          ))}
          {!data.active && <div className="rounded-xl bg-muted p-5">
            <p className="mb-4 text-sm">Save a workout or meal plan to find it here.</p>
            <Link href="/explore" className="font-bold text-primary">Explore plans →</Link>
          </div>}
        </section>
        <section className={card}>
          <h2 className={heading}>Daily nutrition targets</h2>
          {calories > 0 ? <>
            <p className="my-5 text-sm text-muted-foreground"><strong className="text-3xl text-foreground">{calories.toLocaleString()}</strong> kcal target</p>
            <div className="mb-4 flex h-3 overflow-hidden rounded-full">
              {[protein*4, carbs*4, fat*9].map((value,i) => <span key={i} className={["bg-lime-500","bg-orange-400","bg-sky-400"][i]} style={{width: value/calories*100+"%"}}/>)}
            </div>
            <div className="mb-5 flex flex-wrap gap-4 text-sm">
              {[["Protein",protein,"bg-lime-500"],["Carbs",carbs,"bg-orange-400"],["Fat",fat,"bg-sky-400"]].map(([name,value,color]) =>
                <span key={name}><span className={`mr-1 inline-block size-2 rounded-full ${color}`}/>{name} <b>{value}g</b></span>)}
            </div>
          </> : <p className="my-5 text-sm text-muted-foreground">Add your protein, carbohydrate and fat targets to see your daily calorie target here.</p>}
          <Link href={profile} className="text-sm font-bold text-primary">{calories ? "Edit targets" : "Set targets"} →</Link>
        </section>
      </div>
    </div>
  );
}

export default function DashboardPage() {
  const { data } = useSession();
  return data?.accessToken ? <Dashboard key={data.user.id} token={data.accessToken}/> : <Link href="/auth/login">Sign in to view your dashboard</Link>;
}
