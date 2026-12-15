import Link from "next/link";
import Brand from "./Brand";

const groups = [
  { title: "Training", links: [["Explore plans", "/explore"], ["Dashboard", "/dashboard"], ["Memberships", "/#pricing"]] },
  { title: "FitForge", links: [["About us", "/about"], ["Fitness blog", "/blog"], ["Contact", "/contact"]] },
];

export default function Footer() {
  return (
    <footer className="mt-auto border-t border-white/10 bg-[#0c1010] text-white">
      <div className="mx-auto max-w-7xl px-5 pb-8 pt-14 sm:px-8">
        <div className="grid grid-cols-2 gap-10 md:grid-cols-[2fr_1fr_1fr]">
          <div className="col-span-2 md:col-span-1">
            <Brand />
            <p className="mt-4 max-w-xs text-sm leading-6 text-zinc-300">
              Workout plans, meal ideas and an AI coach to help you plan your week.
            </p>
          </div>
          {groups.map(group => (
            <nav key={group.title} aria-label={group.title}>
              <h2 className="mb-3 font-bold">{group.title}</h2>
              {group.links.map(([label, href]) => (
                <Link key={href} href={href} className="block w-fit py-2 text-sm text-zinc-300 hover:text-volt">{label}</Link>
              ))}
            </nav>
          ))}
        </div>
        <div className="mt-10 flex flex-wrap justify-between gap-3 border-t border-white/15 pt-6 text-sm text-zinc-400">
          <span>© {new Date().getFullYear()} FitForge</span>
          <a href="mailto:support@fitforge.ai" className="hover:text-volt">support@fitforge.ai</a>
        </div>
      </div>
    </footer>
  );
}
