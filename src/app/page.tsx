import { Floor } from "@/components/Floor";
import { Hero, Reveal } from "@/components/Hero";
import { Jobs, Lit } from "@/components/Sections";
import { Studio } from "@/components/Studio";
export default function Home() {
  return <><Hero /><Lit text="We buy the cars we would want to keep, tell you what is wrong with them, and let you drive them before we talk about money." /><Reveal /><Floor /><Studio /><Jobs /></>;
}
