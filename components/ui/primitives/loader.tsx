import { cn } from "@/lib/cn";
import { CSLogo } from "./logo";
export type CSLoaderProps = { size?: number; label?: string; className?: string };
export function CSLoader({ size = 48, label = "Loading", className }: CSLoaderProps) {
  return (
    <span role="status" className={cn("inline-flex", className)}>
      <span className="cs-loader">
        <CSLogo type="secondary" size={size} title="" />
      </span>
      <span className="sr-only">{label}</span>
    </span>
  );
}
