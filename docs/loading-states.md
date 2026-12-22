# App Router loading states

Public marketing pages render their main content in place in the initial HTML. A route-wide `loading.tsx` let the footer paint just beneath a short spinner, then pushed it down when the actual content appeared. This could happen even on prerendered pages, while the browser parsed the HTML and applied the streamed update.

When a future section needs request-time data, place a Suspense boundary around that section and reserve space for its content. For a route that needs a loading indicator, the shared `components/ui/loader/Loader.tsx` provides an accessible, localized status.

```tsx
import { getTranslations } from "next-intl/server";
import Loader from "@/components/ui/loader/Loader";

export default async function Loading() {
  const t = await getTranslations("Common");
  return <Loader label={t("loading")} />;
}
```

The loader uses the existing token-based `CSLoader`, semantic status role, localized label, and global reduced-motion handling. It is a Server Component and adds no client state or dependency.

Next.js may skip the fallback for prefetched or quickly rendered pages. Keep this behavior: loading UI is a temporary fallback, not a replacement for page content. Do not use it to mask invalid routes or alter metadata, status codes, or static rendering.
