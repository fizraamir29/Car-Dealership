import { cancelBooking } from "@/lib/desk";
import { fail, tooMany } from "@/lib/http";
export async function DELETE(_: Request, { params }: { params: Promise<{ token: string }> }) {
  if (await tooMany("cancel", 20, 10)) return fail("Too many tries. Wait ten minutes.", 429);
  return (await cancelBooking((await params).token)) ? Response.json({ ok: true }) : fail("This booking is not active.", 404);
}
