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

const title = "DataGood at Berkeley";
const groupPhoto = {
  url: "/datagood-group.jpg",
  width: 1200,
  height: 686,
  alt: "DataGood members making hearts with their hands on the steps at Berkeley",
};

export const metadata: Metadata = {
  metadataBase: new URL("https://datagood.studentorg.berkeley.edu"),
  openGraph: {
    title,
    siteName: title,
    type: "website",
    images: [{ ...groupPhoto, type: "image/jpeg" }],
  },
  twitter: {
    card: "summary_large_image",
    title,
    images: [groupPhoto],
  },
  title,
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
