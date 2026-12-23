export default function pexelsLoader({ src, width }: { src: string; width: number; quality?: number }) {
  if (!src.startsWith("https://images.pexels.com/")) return `${src}?w=${width}`;
  return `${src}?auto=compress&cs=tinysrgb&w=${width}`;
}
