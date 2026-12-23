import { liveCars } from "@/lib/desk";
export const dynamic = "force-dynamic";
export async function GET() { return Response.json(await liveCars(), { headers: { "Cache-Control": "no-store" } }); }
