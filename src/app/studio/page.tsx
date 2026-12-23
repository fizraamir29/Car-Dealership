import type { Metadata } from "next";
import { Studio } from "@/components/Studio";
export const metadata: Metadata = { title: "3D studio" };
export default function Page() { return <div className="studio-page"><Studio heading="h1" /></div>; }
