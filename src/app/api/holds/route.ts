import { hold, HoldInput } from "@/lib/desk";
import { post } from "@/lib/post";
export const POST = post("hold", HoldInput, hold);
