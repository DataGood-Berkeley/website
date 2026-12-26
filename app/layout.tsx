import type { Metadata } from "next";
import { Funnel_Display, Funnel_Sans } from "next/font/google";
import "./globals.css";

const funnelDisplay = Funnel_Display({
  variable: "--font-display",
  subsets: ["latin"],
  weight: ["500", "600", "800"],
});

const funnelSans = Funnel_Sans({
  variable: "--font-sans",
  subsets: ["latin"],
  weight: ["400", "500", "700"],
});

export const metadata: Metadata = {
  metadataBase: new URL("https://datagood.studentorg.berkeley.edu"),
  openGraph: {
    siteName: "DataGood at Berkeley",
    type: "website",
    images: [{ url: "/heart-thumbnail.png", width: 1027, height: 944, alt: "DataGood at Berkeley" }],
  },
  title: "datagood",
  description:
    "A data science club at UC Berkeley. Student teams spend a semester building tech projects for client companies.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${funnelDisplay.variable} ${funnelSans.variable}`}>
      <body>{children}</body>
    </html>
  );
}
