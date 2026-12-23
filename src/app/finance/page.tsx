import type { Metadata } from "next";
import { Loan } from "@/components/Loan";
export const metadata: Metadata = { title: "Finance" };
export default function Page() {
  return <div className="page"><h1>What would it cost a month?</h1><Loan /><dl className="answers"><div><dt>Can I pay it off early?</dt><dd>Yes, at any time. You only pay interest for the months you used.</dd></div><div><dt>Does the calculator check my credit?</dt><dd>No. Nothing is sent anywhere while you move the sliders.</dd></div><div><dt>Can my old car be the deposit?</dt><dd>Yes. Send us its details on the Sell your car page and use our price as the deposit.</dd></div></dl></div>;
}
