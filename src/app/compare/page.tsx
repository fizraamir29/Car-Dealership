import type { Metadata } from "next";
import { Suspense } from "react";
import { Compare } from "@/components/List";
export const metadata: Metadata = { title: "Compare cars" };
export default function Page() { return <div className="page"><h1>Side by side</h1><Suspense fallback={<p role="status">Getting the cars ready</p>}><Compare /></Suspense></div>; }
