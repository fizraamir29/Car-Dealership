import type { Metadata } from "next";
import { Suspense } from "react";
import { Book } from "@/components/Book";
export const metadata: Metadata = { title: "Book a test drive" };
export default function Page() { return <div className="page"><h1>Book a test drive</h1><Suspense fallback={<p role="status">Getting the cars ready</p>}><Book /></Suspense></div>; }
