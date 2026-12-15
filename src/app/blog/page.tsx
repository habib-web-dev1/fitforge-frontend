"use client";

import { useRef, useState } from "react";
import { ArrowUpRight, Search, X } from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { articles } from "./articles";

const topics = [...new Set(articles.map(post=>post.tag))];
type Article = typeof articles[number];

export default function Blog() {
  const [query,setQuery] = useState("");
  const [topic,setTopic] = useState("");
  const [selected,setSelected] = useState<Article>();
  const reader = useRef<HTMLDialogElement>(null);
  const posts = articles.filter(post=>(!topic || post.tag===topic) &&
    [post.title,post.author,post.tag,post.content,post.desc].join(" ").toLowerCase().includes(query.trim().toLowerCase()));

  return <>
    <Navbar/>
    <main className="mx-auto w-full max-w-7xl flex-1 px-5 py-12 sm:px-8">
      <header className="flex flex-wrap items-end justify-between gap-6">
        <div>
          <p className="mb-3 text-xs font-bold uppercase tracking-[.2em] text-primary">FitForge blog</p>
          <h1 className="text-5xl font-extrabold tracking-tight sm:text-6xl">Training notes</h1>
        </div>
        <label className="flex min-w-0 items-center gap-3 rounded-full border border-border bg-card px-5">
          <Search size={17}/><input type="search" className="min-w-0 py-3 text-sm" aria-label="Search articles" placeholder="Search articles or authors" value={query} onChange={e=>setQuery(e.target.value)}/>
        </label>
      </header>
      <div className="my-7 flex flex-wrap gap-2">
        {["",...topics].map(tag=><button aria-pressed={topic===tag} className="rounded-full border border-border bg-card px-4 py-2 text-sm font-semibold aria-pressed:border-transparent aria-pressed:bg-volt aria-pressed:text-black" key={tag} onClick={()=>setTopic(tag)}>{tag || "All articles"}</button>)}
      </div>
      {!posts.length && <div className="rounded-3xl bg-card p-12 text-center">
        <h2 className="mb-3 text-xl font-bold">No articles found</h2>
        <button className="underline" onClick={()=>{setQuery("");setTopic("");}}>Clear filters</button>
      </div>}
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {posts.map((post,i)=><article key={post.id} className={`group relative overflow-hidden rounded-3xl border border-border ${i===0 ? "col-span-full grid bg-[#101613] text-white md:grid-cols-2" : "flex flex-col bg-card"}`}>
          <div className={`bg-cover bg-center ${i===0 ? "min-h-60 md:min-h-80" : "aspect-[16/9]"}`} style={{backgroundImage:`url("${post.image}")`}}/>
          <div className={`flex flex-1 flex-col justify-center p-6 ${i===0 ? "sm:p-10" : ""}`}>
            <p className={`text-xs font-bold uppercase tracking-wider ${i===0 ? "text-volt" : "text-primary"}`}>{post.tag}</p>
            <h2 className={`my-4 font-bold leading-tight tracking-tight ${i===0 ? "text-3xl lg:text-4xl" : "text-2xl"}`}>
              <button className="text-left after:absolute after:inset-0 group-hover:underline" onClick={()=>{setSelected(post);reader.current?.showModal();}}>{post.title}</button>
            </h2>
            <p className={`mb-6 text-sm leading-6 ${i===0 ? "text-zinc-300" : "flex-1 text-muted-foreground"}`}>{post.desc}</p>
            <p className="flex items-center justify-between gap-2 text-xs font-semibold">{post.author} · {post.date}<ArrowUpRight size={18}/></p>
          </div>
        </article>)}
      </div>
      <dialog ref={reader} aria-labelledby="post-title" className="m-auto max-h-[90dvh] w-[94vw] max-w-2xl rounded-3xl bg-card text-foreground backdrop:bg-black/70">
        <button aria-label="Close article" className="absolute right-4 top-4 rounded-full bg-black/75 p-3 text-white" onClick={()=>reader.current?.close()}><X size={18}/></button>
        {selected && <article key={selected.id}>
          <div className="h-48 bg-cover bg-center" style={{backgroundImage:`url("${selected.image}")`}}/>
          <div className="space-y-5 p-6 sm:p-10">
            <h2 id="post-title" className="text-3xl font-extrabold tracking-tight">{selected.title}</h2>
            <p className="text-sm text-muted-foreground">{selected.author} · {selected.date}</p>
            <p className="leading-8">{selected.content}</p>
          </div>
        </article>}
      </dialog>
    </main>
    <Footer/>
  </>;
}
