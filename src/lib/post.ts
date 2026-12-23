import type { ZodType } from "zod";
import { fail, tooMany } from "./http";
import { Refused } from "./desk";
/** Every form goes through the same three gates: rate limit, validation, business rules. */
export function post<T>(name: string, schema: ZodType<T>, run: (data: T) => Promise<unknown>) {
  return async (req: Request) => {
    if (await tooMany(name, 15, 10)) return fail("Too many tries from this connection. Wait ten minutes.", 429);
    const p = schema.safeParse(await req.json().catch(() => null));
    if (!p.success) {
      const fields: Record<string, string> = {};
      for (const i of p.error.issues) fields[String(i.path[0] ?? "form")] ??= i.message;
      return fail("Check the marked fields.", 400, { fields });
    }
    try { return Response.json((await run(p.data)) ?? { ok: true }, { status: 201 }); }
    catch (e) {
      if (e instanceof Refused) return fail(e.message, 409);
      console.error(e);
      return fail("That didn't save. Nothing was sent, so try again.", 500);
    }
  };
}
