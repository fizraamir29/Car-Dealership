import Image from "next/image";
import { place, type Photo } from "@/lib/photo";
/** A photo cropped around its subject. `size` is its width on screen as [phone vw, desktop vw]. */
export function Frame({ photo, ratio = 1.5, size = [100, 33], first = false, className = "" }: { photo: Photo; ratio?: number; size?: [number, number]; first?: boolean; className?: string }) {
  const b = place(photo, ratio), pc = (n: number) => `${(n * 100).toFixed(3)}%`;
  return (
    <span className={`frame ${className}`} style={{ aspectRatio: String(ratio) }}>
      <Image src={photo.src} alt={photo.alt} width={1200} height={Math.round(1200 / photo.ratio)} unoptimized={photo.src.startsWith("/")}
        sizes={`(max-width: 800px) ${Math.round(size[0] * b.w)}vw, ${Math.round(size[1] * b.w)}vw`} loading={first ? "eager" : "lazy"} preload={first} fetchPriority={first ? "high" : "auto"} draggable={false}
        style={{ position: "absolute", width: pc(b.w), height: pc(b.h), left: pc(b.left), top: pc(b.top), maxWidth: "none" }} />
    </span>
  );
}
