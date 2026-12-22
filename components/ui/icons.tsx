import { cn } from "@/lib/cn";

type CSIconProps = { size?: number; className?: string };

/** Downward chevron drawn on a centered 16px box, so it aligns optically with label text. */
export function CSChevron({ size = 14, className }: CSIconProps) {
  return (
    <svg
      aria-hidden="true"
      width={size}
      height={size}
      viewBox="0 0 16 16"
      fill="none"
      className={cn("shrink-0", className)}
    >
      <path
        d="M4 6l4 4 4-4"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/** Inline-end arrow. Flips automatically under dir="rtl". */
export function CSArrow({ size = 16, className }: CSIconProps) {
  return (
    <svg
      aria-hidden="true"
      width={size}
      height={size}
      viewBox="0 0 16 16"
      fill="none"
      className={cn("shrink-0 rtl:-scale-x-100", className)}
    >
      <path
        d="M3 8h10M9 4l4 4-4 4"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function CSCheck({ size = 16, className }: CSIconProps) {
  return (
    <svg
      aria-hidden="true"
      width={size}
      height={size}
      viewBox="0 0 16 16"
      fill="none"
      className={cn("shrink-0", className)}
    >
      <path
        d="M3.5 8.5l3 3 6-7"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/** Three-line menu icon that morphs into a close icon when `open` is true. */
export function CSMenuIcon({ open, size = 20, className }: CSIconProps & { open: boolean }) {
  return (
    <svg
      aria-hidden="true"
      width={size}
      height={size}
      viewBox="0 0 20 20"
      fill="none"
      data-open={open}
      className={cn("cs-menu-icon shrink-0", className)}
    >
      <path d="M3 5h14" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" />
      <path d="M3 10h14" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" />
      <path d="M3 15h14" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" />
    </svg>
  );
}

/** Shared 24px outline frame for the content icons below. */
function CSOutlineIcon({ size = 24, className, d }: CSIconProps & { d: string }) {
  return (
    <svg
      aria-hidden="true"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      className={cn("shrink-0", className)}
    >
      <path
        d={d}
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function CSCodeIcon(props: CSIconProps) {
  return <CSOutlineIcon {...props} d="M9 7l-5 5 5 5M15 7l5 5-5 5" />;
}

export function CSBrowserIcon(props: CSIconProps) {
  return (
    <CSOutlineIcon
      {...props}
      d="M5 4h14a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2zM3 9h18"
    />
  );
}

export function CSTrendIcon(props: CSIconProps) {
  return <CSOutlineIcon {...props} d="M3 17l6-6 4 4 8-8M15 7h6v6" />;
}

export function CSLayersIcon(props: CSIconProps) {
  return <CSOutlineIcon {...props} d="M12 3l9 5-9 5-9-5 9-5zM3 13l9 5 9-5" />;
}

export function CSCloudIcon(props: CSIconProps) {
  return (
    <CSOutlineIcon
      {...props}
      d="M7 18h10a4 4 0 0 0 .6-7.95A6 6 0 0 0 6.2 9.6 4.2 4.2 0 0 0 7 18z"
    />
  );
}

export function CSSparkleIcon(props: CSIconProps) {
  return <CSOutlineIcon {...props} d="M12 3q1 8 9 9-8 1-9 9-1-8-9-9 8-1 9-9z" />;
}

/** Two curved arrows forming a loop, for ongoing or repeated work. */
export function CSCycleIcon(props: CSIconProps) {
  return (
    <CSOutlineIcon
      {...props}
      d="M20 11a8 8 0 0 0-14.9-3M4 13a8 8 0 0 0 14.9 3M5 4v4h4M19 20v-4h-4"
    />
  );
}

/** Two opposing arrows, for moving or exchanging something. */
export function CSSwapIcon(props: CSIconProps) {
  return <CSOutlineIcon {...props} d="M4 8h15M15 4l4 4-4 4M20 16H5M9 12l-4 4 4 4" />;
}

/** Two chain links, for connections and integrations. */
export function CSLinkIcon(props: CSIconProps) {
  return (
    <CSOutlineIcon
      {...props}
      d="M10 14a4 4 0 0 0 5.7 0l3.6-3.6a4 4 0 0 0-5.7-5.7L12 6.3M14 10a4 4 0 0 0-5.7 0l-3.6 3.6a4 4 0 0 0 5.7 5.7l1.6-1.6"
    />
  );
}

/** Clock face, for ongoing work over time. */
export function CSClockIcon(props: CSIconProps) {
  return <CSOutlineIcon {...props} d="M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 7v5l3 2" />;
}

/** Page with text lines, for documents and editorial content. */
export function CSDocumentIcon(props: CSIconProps) {
  return (
    <CSOutlineIcon
      {...props}
      d="M7 3h10a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2zM9 8h6M9 12h6M9 16h4"
    />
  );
}

const CIRCLE = "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z";

/** Diagonal cross, for close and dismiss buttons. */
export function CSCloseIcon(props: CSIconProps) {
  return <CSOutlineIcon {...props} d="M6 6l12 12M18 6L6 18" />;
}

/** Check mark in a circle, for success states. */
export function CSSuccessIcon(props: CSIconProps) {
  return <CSOutlineIcon {...props} d={`${CIRCLE}M8 12.5l2.5 2.5L16 9.5`} />;
}

/** Exclamation mark in a circle, for errors. */
export function CSErrorIcon(props: CSIconProps) {
  return <CSOutlineIcon {...props} d={`${CIRCLE}M12 7.5v5M12 16h.01`} />;
}

/** Exclamation mark in a triangle, for warnings. */
export function CSWarningIcon(props: CSIconProps) {
  return <CSOutlineIcon {...props} d="M12 4L2.8 19.5h18.4L12 4zM12 10v4M12 17h.01" />;
}

/** Letter i in a circle, for neutral information. */
export function CSInfoIcon(props: CSIconProps) {
  return <CSOutlineIcon {...props} d={`${CIRCLE}M12 11v5M12 8h.01`} />;
}
