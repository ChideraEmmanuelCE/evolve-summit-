import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "EVOLVE Business Summit 2027 | Building Beyond Survival",
  description: "A gathering for founders, builders and ambitious minds ready to move from survival to sustainable growth.",
  applicationName: "EVOLVE Business Summit",
  openGraph: {
    title: "EVOLVE Business Summit 2027",
    description: "BUILDING BEYOND SURVIVAL. A new chapter for African business builders.",
    type: "website"
  }
};
export const viewport: Viewport = { width: "device-width", initialScale: 1, themeColor: "#080d3d" };

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}
