import { book, BookingInput } from "@/lib/desk";
import { post } from "@/lib/post";
export const POST = post("booking", BookingInput, (d) => book(d));
