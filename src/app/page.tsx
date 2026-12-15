'use client';

import Link from 'next/link';
import { ArrowRight, Check, Plus } from 'lucide-react';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import AiCoachChat from '@/components/AiCoachChat';
import { PlanCard, PlanError, usePlans } from '@/components/Plans';

const questions = [
  ['How do I choose a plan?', 'Start with where you train. Open a plan to check equipment needs, read reviews and compare it with your goals.'],
  ['Where are my saved plans?', 'Sign in and open your dashboard. You can search your saved plans by name or filter by status.'],
  ['What can I ask the AI coach?', 'Try asking for a home alternative to a gym exercise, or share how much time you have and ask for a shorter session.'],
];

export default function Home() {
  const { items, loading, failed, retry } = usePlans({ sort: '-rating', limit: 3 });
  const pricingTiers = [
    {
      name: "Free Athlete", price: "$0", desc: "Build a weekly routine and keep your plans together.",
      features: ["Browse training and meal plans", "Track training days and nutrition targets", "Customize saved plans with the AI coach"],
      cta: "Create account", available: true,
    },
    {
      name: "Pro Athlete", price: "$29", desc: "Planned tools for individual training.",
      features: ["Advanced progress reports", "Personal training calendar", "Expanded coaching tools"],
      cta: "Ask about Pro", available: false,
    },
    {
      name: "Elite Coach", price: "$89", desc: "Planned tools for coaches and teams.",
      features: ["Team dashboard", "Shared planning tools", "Custom workspace branding"],
      cta: "Ask about teams", available: false,
    },
  ];
  return (
    <div className="min-h-screen bg-background text-foreground">
      <Navbar />
      <main>
        <section className="relative isolate overflow-hidden bg-[#0c1010] text-white">
          <div className="absolute inset-y-0 right-0 -z-20 w-full bg-cover bg-center opacity-65 md:w-2/3 md:opacity-100 md:[mask-image:linear-gradient(to_right,transparent,black_26%)]"
            style={{ backgroundImage: "url('https://images.unsplash.com/photo-1581009146145-b5ef050c2e1e?w=1600&q=85')" }} />
          <div className="absolute inset-0 -z-10 bg-[linear-gradient(90deg,#0c1010_6%,rgba(12,16,16,.8)_40%,rgba(12,16,16,.12)),linear-gradient(0deg,rgba(12,16,16,.6),transparent)]" />
          <div className="mx-auto max-w-7xl px-5 py-14 sm:px-8 sm:py-20 lg:py-28">
            <p className="flex items-center gap-3 text-xs font-bold uppercase tracking-[.2em] text-[#c1fa57]">
              <span className="h-0.5 w-9 bg-current"/> Training & nutrition
            </p>
            <h1 className="my-6 text-[clamp(3.3rem,7.6vw,7.5rem)] font-extrabold leading-[.96] tracking-[-.055em]">
              Your goals.<br/><span className="text-[#c1fa57]">Your pace.</span>
            </h1>
            <p className="max-w-md text-lg leading-relaxed text-zinc-200">
              Find a workout or meal plan that fits your week. Ask the AI coach how to adapt it to your schedule and equipment.
            </p>
            <div className="mt-8 flex flex-wrap gap-3 font-bold">
              <Link href="/explore" className="flex items-center gap-2 rounded-full bg-volt px-4 py-3 text-sm text-zinc-950 transition hover:bg-white sm:gap-4 sm:px-6 sm:py-4 sm:text-base">
                Explore plans <ArrowRight size={19}/>
              </Link>
              <AiCoachChat />
            </div>
          </div>
        </section>
        <section id="features" className="mx-auto max-w-7xl px-5 py-10 sm:px-8 sm:py-16">
          <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
            <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">Featured plans</h2>
            <Link className="flex items-center gap-1 text-sm font-semibold hover:underline" href="/explore">See all <ArrowRight size={18}/></Link>
          </div>
          {failed ? <PlanError retry={retry}/> : loading ? (
            <div role="status" aria-label="Loading plans" className="grid gap-6 md:grid-cols-3">
              {[1,2,3].map(n => <div key={n} className="h-80 rounded-3xl bg-muted motion-safe:animate-pulse"/>)}
            </div>
          ) : items.length ? (
            <div className="grid gap-6 md:grid-cols-3">
              {items.map(item => <PlanCard key={item._id} item={item}/>)}
            </div>
          ) : <p>No plans are available yet.</p>}
        </section>
      {/* 6. PRICING PLANS SECTION */}
      <section id="pricing" className="py-20 bg-background border-b border-border/20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="font-display text-3xl font-bold tracking-tight sm:text-4xl mb-4">
              Memberships
            </h2>
            <p className="text-muted-foreground max-w-xl mx-auto">
              Registration is free. Paid memberships are planned and prices are indicative.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-16">
            {pricingTiers.map((tier) => (
              <div
                key={tier.name}
                className={`border rounded-2xl p-6 bg-card flex flex-col relative transition-all duration-300 hover:shadow-xl ${
                  tier.available
                    ? 'border-primary ring-2 ring-primary/20 md:scale-105 z-10'
                    : 'border-border/60 hover:-translate-y-1'
                }`}
              >
                {tier.available && (
                  <span className="absolute -top-3 right-6 rounded-full bg-primary px-3 py-1 text-[10px] font-bold text-primary-foreground uppercase tracking-wider">
                    Available now
                  </span>
                )}

                <h3 className="font-display text-xl font-bold text-foreground mb-1">{tier.name}{!tier.available && <span className="ml-2 text-xs text-muted-foreground">Planned</span>}</h3>
                <p className="text-xs text-muted-foreground mb-4 min-h-[32px]">{tier.desc}</p>

                <div className="flex items-baseline gap-1 mb-6">
                  <span className="text-4xl font-extrabold font-display text-foreground">{tier.price}</span>
                  <span className="text-xs text-muted-foreground">/ month</span>
                </div>

                <ul className="space-y-3 mb-8 text-sm flex-1">
                  {tier.features.map((f, index) => (
                    <li key={index} className="flex items-start gap-2">
                      <Check className="h-4.5 w-4.5 text-primary shrink-0 mt-0.5" />
                      <span className="text-muted-foreground text-xs leading-relaxed">{f}</span>
                    </li>
                  ))}
                </ul>

                <Link
                  href={tier.available ? "/auth/register" : "/contact"}
                  className={`w-full py-3 px-4 rounded-xl text-xs font-bold text-center transition-all ${
                    tier.available
                      ? 'bg-primary text-primary-foreground hover:bg-primary/95 shadow-md shadow-primary/25'
                      : 'border border-border hover:bg-muted text-foreground'
                  }`}
                >
                  {tier.cta}
                </Link>
              </div>
            ))}
          </div>

        </div>
      </section>
      <section className="mx-auto max-w-3xl px-5 py-16">
        <h2 className="mb-8 text-4xl font-bold tracking-tight">Getting started</h2>
        {questions.map(([question, answer]) => (
          <details key={question} className="group border-t border-border py-5">
            <summary className="flex cursor-pointer items-center justify-between gap-4 font-semibold">
              {question}<Plus className="shrink-0 group-open:rotate-45" size={20}/>
            </summary>
            <p className="mt-3 leading-relaxed text-muted-foreground">{answer}</p>
          </details>
        ))}
      </section>
      </main>

      <Footer />
    </div>
  );
}
