import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "EVOLVE Business Summit 2027 | Building Beyond Survival",
  description: "A gathering for founders, builders and ambitious minds ready to move from survival to sustainable growth.",
  applicationName: "EVOLVE Business Summit",
  icons: { icon: "https://evolve-business-summit.lovable.app/favicon.png" },
  openGraph: {
    title: "EVOLVE Business Summit 2027",
    description: "BUILDING BEYOND SURVIVAL. A new chapter for African business builders.",
    type: "website",
    images: ["https://pub-bb2e103a32db4e198524a2e9ed8f35b4.r2.dev/lovp_3q8k76pg278hna69dz12yrvq8e/ce096fb7a15e42059641aece5c370bc1_1797330787647.png"]
  }
};
export const viewport: Viewport = { width: "device-width", initialScale: 1, themeColor: "#070b36" };

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}
