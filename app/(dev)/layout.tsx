import type { Metadata } from "next";
import { arabic, inter } from "@/lib/fonts";
import "../globals.css";
import { CSToaster } from "@/components/ui/toast";

export const metadata: Metadata = {
  title: "Design system",
  robots: { index: false, follow: false },
};

export default function DevLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${inter.variable} ${arabic.variable}`}>
      <body className="min-h-screen bg-canvas text-fg">
        {children}
        <CSToaster labels={{ region: "Notifications", close: "Dismiss notification" }} />
      </body>
    </html>
  );
}
