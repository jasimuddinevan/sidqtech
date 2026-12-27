import type { Metadata } from "next";
import { Geist, Geist_Mono, Inter_Tight, Raleway, Space_Grotesk } from "next/font/google";
import { MotionProvider } from "@/components/MotionProvider";
import { SITE } from "@/lib/site-config";
import "./globals.css";

const geist = Geist({
  variable: "--font-geist",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

const interTight = Inter_Tight({
  variable: "--font-inter-tight",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  display: "swap",
});

const spaceGrotesk = Space_Grotesk({
  variable: "--font-space-grotesk",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

const raleway = Raleway({
  variable: "--font-raleway",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE.domain),
  title: {
    default: SITE.tagline,
    template: `%s | ${SITE.name}`,
  },
  description: SITE.description,
  openGraph: {
    type: "website",
    siteName: SITE.name,
    title: SITE.tagline,
    description: SITE.description,
  },
  twitter: {
    card: "summary_large_image",
    title: SITE.tagline,
    description: SITE.description,
  },
};

const THEME_INIT_SCRIPT = `(function(){try{var t=localStorage.getItem("vx_theme");var m=t==="light"?"light":"dark";var r=document.documentElement;r.dataset.theme=m;r.classList.toggle("dark",m==="dark");r.classList.toggle("light",m==="light");var meta=document.querySelector('meta[name="color-scheme"]');if(meta)meta.setAttribute("content",m);}catch(e){}})();`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      data-theme="dark"
      suppressHydrationWarning
      className={`${geist.variable} ${interTight.variable} ${geistMono.variable} ${spaceGrotesk.variable} ${raleway.variable} dark antialiased`}
    >
      <head>
        <meta name="color-scheme" content="dark light" />
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
      </head>
      <body className="min-h-dvh bg-[#050508] text-[#faf9f6] font-sans overflow-x-clip selection:bg-amber-400/30 selection:text-white">
        <MotionProvider>{children}</MotionProvider>
      </body>
    </html>
  );
}
