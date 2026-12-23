import { getCar } from "@/lib/cars";
import { freeSlots } from "@/lib/desk";
import { fail } from "@/lib/http";
export async function GET(req: Request) {
  const car = new URL(req.url).searchParams.get("car") ?? "";
  if (!getCar(car)) return fail("We can't find that car.", 404);
  return Response.json(await freeSlots(car), { headers: { "Cache-Control": "no-store" } });
}
