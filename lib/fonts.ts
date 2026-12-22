import { Cairo, Inter } from "next/font/google";

export const inter = Inter({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-inter",
});

export const arabic = Cairo({
  // Let the browser request only the subsets used by the rendered page.
  preload: false,
  // Keep the first layout when the Arabic font is slow to arrive.
  display: "optional",
  variable: "--font-arabic",
});
