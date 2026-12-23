"use client";
import { useEffect, useRef, type ReactNode } from "react";
import { usePathname } from "next/navigation";

/** A native dialog, so focus stays inside and Escape closes it. */
export function Sheet({ side, label, onClose, children }: { side: "right" | "top" | "center"; label: string; onClose: () => void; children: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null);
  const path = usePathname();
  const start = useRef(path);
  const leaving = useRef(false);
  const close = () => {
    const d = ref.current;
    if (!d || leaving.current) return;
    leaving.current = true;
    d.classList.add("leaving");
    setTimeout(onClose, matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 260);
  };
  useEffect(() => {
    const d = ref.current!;
    if (!d.open) d.showModal();
    dispatchEvent(new CustomEvent("ember:hold", { detail: true }));
    return () => { dispatchEvent(new CustomEvent("ember:hold", { detail: false })); };
  }, []);
  useEffect(() => { if (path !== start.current) onClose(); }, [path]);
  return (
    <dialog ref={ref} className={`sheet ${side}`} aria-label={label} data-lenis-prevent
      onCancel={(e) => { e.preventDefault(); close(); }}
      onClick={(e) => { if (e.target === e.currentTarget) close(); }}>
      <div className="sheet-in">
        <button className="x" onClick={close} aria-label={`Close ${label.toLowerCase()}`}><svg viewBox="0 0 20 20" aria-hidden><path d="M4 4l12 12M16 4L4 16" /></svg></button>
        {children}
      </div>
    </dialog>
  );
}
