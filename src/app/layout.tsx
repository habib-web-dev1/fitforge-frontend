import type { Metadata, Viewport } from 'next';
import './globals.css';
import { Providers } from '@/components/Providers';

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
};

export const metadata: Metadata = {
  title: 'FitForge | Workout plans and nutrition',
  description: 'Explore workouts and meal plans, customize your saved plans with an AI coach and track your training days.',
  authors: [{ name: 'FitForge AI Team' }],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full scroll-smooth dark" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: `
          let preference;
          try { preference = localStorage.getItem("fitforge-theme"); } catch {}
          document.documentElement.classList.toggle("dark",
            preference ? preference === "dark" : !matchMedia("(prefers-color-scheme: light)").matches);
        ` }} />
      </head>
      <body className="flex min-h-screen flex-col bg-background text-foreground transition-colors duration-200">
        <Providers>
          {children}
        </Providers>
      </body>
    </html>
  );
}
