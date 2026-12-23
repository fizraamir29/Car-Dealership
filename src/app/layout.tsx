import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import type { ReactNode } from "react";
import { Chrome } from "@/components/Chrome";
import "./globals.css";
const saira = localFont({ src: "./fonts/saira.woff2", weight: "100 900", variable: "--font", display: "swap", declarations: [{ prop: "font-stretch", value: "50% 125%" }] });
export const metadata: Metadata = { title: { default: "Ember Row, hand-picked cars", template: "%s | Ember Row" }, description: "Ten hand-picked cars, a 3D studio and test drives you book in a minute. A demo dealership.", robots: { index: false } };
export const viewport: Viewport = { themeColor: "#120205", width: "device-width", initialScale: 1 };
export default function Layout({ children }: { children: ReactNode }) {
  return <html lang="en" className={saira.variable}><head><link rel="preconnect" href="https://images.pexels.com" /></head><body><Chrome>{children}</Chrome></body></html>;
}
