import type { Metadata } from "next";
import { Suspense } from "react";
import { List } from "@/components/List";
export const metadata: Metadata = { title: "Cars" };
export default function Page() { return <div className="page"><h1>Every car we have</h1><Suspense fallback={<p role="status">Getting the cars ready</p>}><List /></Suspense></div>; }
