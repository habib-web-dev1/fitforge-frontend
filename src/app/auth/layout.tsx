import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main className="mx-auto grid w-full max-w-7xl flex-1 items-stretch gap-8 px-5 py-10 sm:px-8 lg:grid-cols-2 lg:py-14">
        <aside className="relative hidden min-h-[560px] overflow-hidden rounded-[2rem] bg-[#101410] bg-cover bg-center p-12 text-white lg:flex lg:flex-col lg:justify-end"
          style={{ backgroundImage: "linear-gradient(0deg, #070c09 0%, transparent 78%),url('https://images.unsplash.com/photo-1517838277536-f5f99be501cd?w=1200&q=85')" }}>
          <div className="mb-6 flex -skew-x-12 gap-2" aria-hidden="true">
            {[1,2,3].map(i => <span key={i} className="h-7 w-3 bg-volt"/>)}
          </div>
          <p className="font-display text-6xl font-extrabold leading-none tracking-tight">
            One session<br/><span className="text-volt">at a time.</span>
          </p>
        </aside>
        <section className="mx-auto w-full max-w-md self-center py-4 lg:px-4">{children}</section>
      </main>
      <Footer />
    </div>
  );
}
