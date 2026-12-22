import { CSLoader } from "@/components/ui/primitives/loader";

/** Centered, localized fallback for native App Router loading boundaries. */
export default function Loader({ label }: { label: string }) {
  return (
    <div className="grid min-h-[40vh] place-items-center px-4" aria-busy="true">
      <CSLoader label={label} />
    </div>
  );
}
