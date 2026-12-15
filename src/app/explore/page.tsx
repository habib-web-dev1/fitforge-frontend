'use client';

import React, { useState, useEffect } from 'react';

import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { PlanCard, PlanError, usePlans } from '@/components/Plans';
import { Search, Star, Dumbbell, ChevronLeft, ChevronRight } from 'lucide-react';

export default function ExplorePage() {
  // Filter and pagination states
  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [category, setCategory] = useState('');
  const [ratingFilter, setRatingFilter] = useState<number | ''>('');
  const [sort, setSort] = useState('-createdAt'); // Default to Newest
  const [page, setPage] = useState(1);
  const limit = 12;

  // Search input debouncer (300ms)
  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedSearch(search);
      setPage(1); // Reset page on new search
    }, 300);

    return () => clearTimeout(handler);
  }, [search]);

  const { items, loading, failed, retry, totalItems } = usePlans({
    search: debouncedSearch, category, rating: ratingFilter || undefined, sort, page, limit,
  });
  const totalPages = Math.ceil(totalItems / limit) || 1;

  const categories = [
    { value: '', label: 'All categories' },
    { value: 'Hypertrophy', label: 'Strength' },
    { value: 'HIIT Endurance', label: 'Cardio & HIIT' },
    { value: 'Calisthenics', label: 'Calisthenics' },
    { value: 'Keto Diet', label: 'Keto meals' }
  ];

  return (
    <div className="flex flex-col min-h-screen bg-background">
      <Navbar />

      <main className="flex-1 mx-auto max-w-7xl w-full px-4 py-8 sm:px-6 lg:px-8 space-y-6">
        <header>
          <h1 className="font-display text-3xl font-extrabold tracking-tight sm:text-5xl">Find your next plan</h1>
          <p className="mt-2 text-sm text-muted-foreground sm:text-base">Browse workouts and meal plans by category, price and rating.</p>
        </header>
        <div className="grid grid-cols-2 gap-2 sm:gap-3 lg:grid-cols-4">
          <label className="col-span-2 flex min-w-0 items-center gap-3 rounded-xl border border-border bg-card px-4">
            <Search size={18} className="shrink-0 text-muted-foreground"/>
            <input type="search" aria-label="Search plans" value={search} maxLength={150} onChange={e=>setSearch(e.target.value)}
              placeholder="Search plans" className="min-w-0 flex-1 py-3"/>
          </label>
          <select aria-label="Category" value={category} onChange={e=>{setCategory(e.target.value);setPage(1);}}
            className="min-w-0 rounded-xl border border-border bg-card px-2 py-3 text-sm sm:px-4">
            {categories.map(cat=><option key={cat.value} value={cat.value}>{cat.label}</option>)}
          </select>
          <select aria-label="Sort plans" value={sort} onChange={e=>{setSort(e.target.value);setPage(1);}}
            className="min-w-0 rounded-xl border border-border bg-card px-2 py-3 text-sm sm:px-4">
            <option value="-createdAt">Newest</option>
            <option value="-rating">Top rated</option>
            <option value="price">Lowest price</option>
            <option value="-price">Highest price</option>
          </select>
          <div role="group" aria-label="Minimum rating" className="col-span-full flex flex-wrap items-center gap-2 pt-2">
            {(["",4,3] as const).map(value=><button key={value} aria-pressed={ratingFilter===value}
              aria-label={value ? value+" stars and up" : "All ratings"}
              onClick={()=>{setRatingFilter(value);setPage(1);}}
              className="flex min-h-11 items-center gap-1 rounded-full border border-border bg-card px-4 text-sm font-semibold aria-pressed:border-transparent aria-pressed:bg-volt aria-pressed:text-black">
              {value ? <>{value}+ <Star size={14} className="fill-current"/></> : "All ratings"}
            </button>)}
            {!failed && <span role="status" className="ml-auto hidden text-sm text-muted-foreground sm:inline">{loading ? "Loading…" : totalItems+" plans"}</span>}
          </div>
        </div>
        {/* Blueprint results grid */}
        {failed ? <PlanError retry={retry} /> : loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {[...Array(8)].map((_, i) => (
              <div key={i} className="border border-border/40 rounded-2xl overflow-hidden bg-card flex flex-col h-[340px]">
                <div className="h-44 w-full animate-shimmer" />
                <div className="p-5 flex-1 space-y-3">
                  <div className="h-4 bg-muted rounded w-3/4 animate-shimmer" />
                  <div className="h-3 bg-muted rounded w-5/6 animate-shimmer" />
                  <div className="h-3 bg-muted rounded w-2/3 animate-shimmer" />
                  <div className="pt-4 mt-auto border-t border-border/20 flex justify-between">
                    <div className="h-4 bg-muted rounded w-10 animate-shimmer" />
                    <div className="h-4 bg-muted rounded w-16 animate-shimmer" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : items.length === 0 ? (
          <div className="text-center py-16 border border-dashed border-border rounded-2xl p-8 bg-card">
            <Dumbbell className="mx-auto h-12 w-12 text-muted-foreground/40 mb-4" />
            <h3 className="font-display font-bold text-lg text-foreground">No plans found</h3>
            <p className="text-sm text-muted-foreground max-w-md mx-auto mt-1 mb-6">
              No plans match your search. Clear all filters to browse our library.
            </p>
            <button
              onClick={() => {
                setPage(1);
                setSearch('');
                setCategory('');
                setRatingFilter('');
                setSort('-createdAt');
              }}
              className="px-5 py-2.5 rounded-xl bg-primary text-primary-foreground font-semibold hover:bg-primary/95 text-xs uppercase tracking-wider cursor-pointer"
            >
              Clear All Filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {items.map(item => <PlanCard key={item._id} item={item} />)}
          </div>
        )}

        {/* Pagination controls */}
        {!loading && items.length > 0 && (
          <div className="flex items-center justify-between border-t border-border/40 pt-6">
            <span className="text-xs text-muted-foreground">
              Showing page <span className="font-bold text-foreground">{page}</span> of <span className="font-bold text-foreground">{totalPages}</span> ({totalItems} plans)
            </span>
            <div className="flex gap-2">
              <button
                aria-label="Previous page" disabled={page === 1}
                onClick={() => setPage(prev => Math.max(prev - 1, 1))}
                className="p-3 rounded-xl border border-border hover:bg-muted text-muted-foreground hover:text-foreground disabled:opacity-50 transition-colors cursor-pointer"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                aria-label="Next page" disabled={page === totalPages}
                onClick={() => setPage(prev => Math.min(prev + 1, totalPages))}
                className="p-3 rounded-xl border border-border hover:bg-muted text-muted-foreground hover:text-foreground disabled:opacity-50 transition-colors cursor-pointer"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}
