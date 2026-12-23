import { lead, LeadInput } from "@/lib/desk";
import { post } from "@/lib/post";
export const POST = post("lead", LeadInput, lead);
