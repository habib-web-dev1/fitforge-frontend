"use client";

import { useState } from "react";
import Link from "next/link";
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { FitForgeApi } from "@/services/api";
import { Title, useAdmin, panel, field } from "../shared";

type Stats = { totalUsers:number; totalItems:number; totalOrders:number; totalRevenue:number };
type Charts = {
  today:string;
  lineChart:{date:string;registrations:number}[];
  barChart:{date:string;generations:number}[];
  pieChart:{category:string;count:number}[];
};

async function load(token:string) {
  const [stats,charts] = await Promise.all([FitForgeApi.dashboard.getStats(token),FitForgeApi.dashboard.getChartData(token)]);
  return { success:stats.success && charts.success, data:{stats:stats.data as Stats,charts:charts.data as Charts} };
}

export default function Analytics() {
  const { data, feedback } = useAdmin(load);
  const [days,setDays] = useState(30);
  const [metric,setMetric] = useState<"Registrations"|"AI requests">("Registrations");
  if (!data) return <div className="space-y-6"><Title title="Analytics"/>{feedback}</div>;
  const {stats,charts} = data;
  const today = Date.parse(charts.today ?? new Date().toISOString().slice(0,10));
  const points = Array.from({length:days},(_,i)=>{
    const day = new Date(today-(days-1-i)*86400000);
    const date = day.toISOString().slice(0,10);
    return {
      date:day.toLocaleDateString("en-US",{month:"short",day:"numeric",timeZone:"UTC"}),
      Registrations:charts.lineChart.find(row=>row.date===date)?.registrations ?? 0,
      "AI requests":charts.barChart.find(row=>row.date===date)?.generations ?? 0,
    };
  });
  const cards = [
    ["Members",stats.totalUsers.toLocaleString(),"users"],
    ["Published plans",stats.totalItems.toLocaleString(),"blueprints"],
    ["Saved plans",stats.totalOrders.toLocaleString(),""],
    ["Saved plan value",stats.totalRevenue.toLocaleString("en-US",{style:"currency",currency:"USD"}),""],
  ];
  return <div className="space-y-6">
    <Title title="Analytics"/>
    <section className="grid grid-cols-2 gap-3 xl:grid-cols-4">
      {cards.map(([label,value,path])=><div className="rounded-2xl border border-border bg-card p-4 sm:p-6" key={label}>
        <p className="text-sm text-muted-foreground">{path ? <Link className="hover:underline" href={`/dashboard/admin/${path}`}>{label} ↗</Link> : label}</p>
        <p className="mt-2 break-words font-display text-xl sm:text-3xl font-extrabold">{value}</p>
      </div>)}
    </section>
    <p className="text-xs text-muted-foreground">All-time totals. Saved plan value sums listed prices at the time of saving. Payments are not tracked.</p>
    <div className="grid gap-5 xl:grid-cols-[1.8fr_1fr]">
      <section className={panel+" min-w-0"}>
        <div className="flex flex-wrap justify-between gap-3">
          <h2 className="text-xl font-bold">Daily activity</h2>
          <select className={field} aria-label="Date range" value={days} onChange={e=>setDays(Number(e.target.value))}>
            {[7,14,30].map(n=><option key={n} value={n}>Last {n} days</option>)}
          </select>
        </div>
        <div className="my-5 flex flex-wrap gap-2">
          {(["Registrations","AI requests"] as const).map(key=><button key={key} onClick={()=>setMetric(key)} aria-pressed={metric===key}
            className="rounded-xl bg-muted px-3 py-2 text-sm aria-pressed:bg-volt aria-pressed:text-black">{key} · <b>{points.reduce((sum,p)=>sum+p[key],0)}</b></button>)}
        </div>
        <div className="h-64">
          <ResponsiveContainer width="100%" height={256} initialDimension={{width:280,height:256}}>
            <AreaChart data={points} margin={{top:10,right:15,left:0,bottom:5}}>
              <CartesianGrid stroke="var(--border)" vertical={false}/>
              <XAxis dataKey="date" fontSize={11} stroke="var(--muted-foreground)" minTickGap={22}/>
              <YAxis width={35} allowDecimals={false} fontSize={11} stroke="var(--muted-foreground)"/>
              <Tooltip contentStyle={{background:"var(--card)",border:"1px solid var(--border)",borderRadius:12}}/>
              <Area type="linear" dataKey={metric} stroke="var(--accent)" strokeWidth={3} fill="var(--accent)" fillOpacity={0.15} isAnimationActive={false}/>
            </AreaChart>
          </ResponsiveContainer>
        </div>
        <p className="mt-2 text-xs text-muted-foreground">Daily totals in UTC</p>
      </section>
      <section className={panel+" space-y-5"}>
        <h2 className="text-xl font-bold">Plans by category</h2>
        {!charts.pieChart.length && <p>No plans published yet.</p>}
        {[...charts.pieChart].sort((a,b)=>b.count-a.count).map(row=><div key={row.category}>
          <div className="mb-2 flex justify-between gap-4 text-sm"><span className="break-all">{row.category}</span><b>{row.count}</b></div>
          <div className="h-2 overflow-hidden rounded-full bg-muted"><div className="h-full rounded-full bg-accent" style={{width:100*row.count/Math.max(stats.totalItems,1)+"%"}}/></div>
        </div>)}
      </section>
    </div>
  </div>;
}
