'use client';

import Link from 'next/link';
import { ArrowUpRight, Star } from 'lucide-react';
import { useEffect, useState } from 'react';
import { FitForgeApi } from '@/services/api';

interface Plan {
  _id: string;
  title: string;
  image: string;
  category: string;
  location: string;
  rating: number;
  price: number;
  description: string;
}

type Query = NonNullable<Parameters<typeof FitForgeApi.items.getAll>[0]>;

export function usePlans({ search, category, rating, sort, page, limit }: Query) {
  const [attempt, setAttempt] = useState(0);
  const key = JSON.stringify([search, category, rating, sort, page, limit, attempt]);
  const [result, setResult] = useState<{
    key: string; items: Plan[]; total: number; failed: boolean;
  }>();

  useEffect(() => {
    let active = true;
    FitForgeApi.items.getAll({ search, category, rating, sort, page, limit })
      .then(({ success, data, meta }) => {
        if (!success || !Array.isArray(data)) throw new Error('Invalid plan response');
        if (active) setResult({ key, items: data, total: meta?.total ?? data.length, failed: false });
      })
      .catch(() => {
        if (active) setResult({ key, items: [], total: 0, failed: true });
      });
    return () => { active = false; };
  }, [key, search, category, rating, sort, page, limit]);

  return {
    loading: result?.key !== key,
    items: result?.items ?? [],
    totalItems: result?.total ?? 0,
    failed: result?.key === key && result.failed,
    retry: () => setAttempt(value => value + 1),
  };
}

export function PlanError({ retry }: { retry: () => void }) {
  return <div role="alert" className="rounded-2xl border border-border p-10 text-center">
    Plans couldn’t load. <button onClick={retry} className="font-bold underline underline-offset-4">Try again</button>
  </div>;
}

export function PlanCard({ item }: { item: Plan }) {
  return (
    <Link href={`/explore/${item._id}`} className="group flex flex-col overflow-hidden rounded-3xl border border-border bg-card transition hover:shadow-lg focus-visible:outline-2 focus-visible:outline-primary">
      <div className="relative aspect-[5/3] overflow-hidden bg-zinc-900">
        <div className="absolute inset-0 bg-cover bg-center motion-safe:transition-transform motion-safe:duration-500 group-hover:scale-105"
          style={{ backgroundImage: `url("${item.image}")` }} />
        <span className="absolute left-4 top-4 rounded-full bg-black/75 px-3 py-1.5 text-xs font-semibold text-white">{item.category}</span>
      </div>
      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-center justify-between gap-2 text-xs text-muted-foreground">
          {item.location}
          <span className="flex items-center gap-1"><Star size={14} className="fill-amber-400 text-amber-400" />{item.rating || 'Unrated'}</span>
        </div>
        <h3 className="my-2 text-xl font-bold leading-tight">{item.title}</h3>
        <p className="mb-5 line-clamp-2 text-sm text-muted-foreground">{item.description}</p>
        <div className="mt-auto flex items-center justify-between border-t border-border pt-4 font-bold">
          {item.price ? '$' + item.price.toFixed(2) : 'Free'}
          <span className="flex items-center gap-1 text-sm">View plan <ArrowUpRight size={17}/></span>
        </div>
      </div>
    </Link>
  );
}
