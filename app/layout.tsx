import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "Webnext — Independent Web Developer",
    template: "%s | Webnext",
  },
  description:
    "I design and build modern websites and digital products for ambitious businesses.",
  applicationName: "Webnext",
  icons: { icon: "/favicon.svg" },
  openGraph: {
    title: "Webnext — Independent Web Developer",
    description:
      "I design and build modern websites and digital products for ambitious businesses.",
    siteName: "Webnext",
    type: "website",
  },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  themeColor: "#111318",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
