import { Logo } from "@/components/Logo";

/** The app's mark on its tile. */
export const Mark = ({ size = 24, className = "" }: { size?: number; className?: string }) => (
  <span className={`inline-flex shrink-0 ${className}`} style={{ width: size, height: size }}>
    <Logo variant="icon" title="" className="size-full" />
  </span>
);
