import type { Metadata } from "next";
import { Be_Vietnam_Pro, DM_Mono, Space_Grotesk } from "next/font/google";
import "./globals.css";
import Providers from "./providers";

const beVietnam = Be_Vietnam_Pro({
  variable: "--font-be-vietnam",
  subsets: ["latin", "vietnamese"],
  weight: ["400", "500", "600", "700", "800"],
  display: "swap",
});

const spaceGrotesk = Space_Grotesk({
  variable: "--font-space-grotesk",
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  display: "swap",
});

const dmMono = DM_Mono({
  variable: "--font-dm-mono",
  subsets: ["latin"],
  weight: ["400", "500"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "NOVA.VPS — Server mạnh. Ý tưởng bay xa.",
  description: "VPS hiệu suất cao tại Việt Nam cho những người đang xây điều quan trọng.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="vi" className={`${beVietnam.variable} ${spaceGrotesk.variable} ${dmMono.variable}`}><body><Providers>{children}</Providers></body></html>;
}
