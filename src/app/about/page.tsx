import Link from "next/link";
import { ArrowUpRight, CalendarCheck, NotebookPen, Sparkles } from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

export const metadata = {title:"About FitForge | Training and nutrition"};

const steps = [
  {icon:NotebookPen, title:"Choose a starting point", text:"Browse workout and meal plans by category. Compare prices and reviews before saving a plan to your library.", href:"/explore", label:"Explore plans"},
  {icon:Sparkles, title:"Make it fit your week", text:"Short on time or missing a piece of equipment? Request a revision, compare it with your draft and save only the changes you want.", href:"/dashboard/user/saved", label:"Open my plans"},
  {icon:CalendarCheck, title:"See what you’ve done", text:"Set a weekly goal and mark the days you train. Your four-week chart makes it easy to look back and plan next week.", href:"/dashboard", label:"Visit dashboard"},
];

export default function About() {
  return <>
    <Navbar/>
    <main className="mx-auto w-full max-w-7xl flex-1 px-5 py-10 sm:px-8 lg:py-16">
      <section className="grid overflow-hidden rounded-[2rem] bg-[#101613] text-white md:grid-cols-2">
        <div className="self-center p-7 sm:p-12 lg:p-16">
          <p className="text-xs font-bold uppercase tracking-[.2em] text-volt">About FitForge</p>
          <h1 className="my-6 text-4xl sm:text-5xl font-extrabold leading-none tracking-tight lg:text-7xl">A plan that<br/><span className="text-volt">can change.</span></h1>
          <p className="max-w-md leading-7 text-zinc-300">A longer shift, a busy gym or an empty fridge can change your plans. FitForge gives you a place to adjust your workouts and meals without starting over.</p>
          <Link href="/auth/register" className="mt-8 inline-flex items-center gap-3 rounded-full bg-volt px-6 py-3 font-bold text-black">Create account <ArrowUpRight size={18}/></Link>
        </div>
        <div className="min-h-64 bg-cover bg-center" style={{backgroundImage:"url('https://images.unsplash.com/photo-1534438327276-14e5300c3a48?w=1200&q=85')"}}/>
      </section>
      <h2 className="mb-7 mt-14 text-3xl font-bold tracking-tight">How FitForge works</h2>
      <div className="grid gap-5 md:grid-cols-3">
        {steps.map(({icon:Icon,title,text,href,label})=><section key={href} className="flex flex-col rounded-3xl border border-border bg-card p-6">
          <Icon className="mb-8 text-primary" size={26}/>
          <h3 className="text-xl font-bold">{title}</h3>
          <p className="mb-6 mt-3 flex-1 leading-7 text-muted-foreground">{text}</p>
          <Link href={href} className="font-semibold hover:underline">{label} →</Link>
        </section>)}
      </div>
      <p className="my-10 text-center">Have a question? <Link className="font-bold text-primary" href="/contact">Contact us →</Link></p>
    </main>
    <Footer/>
  </>;
}
