import type { Metadata } from "next";
import "./globals.css";
import SiteFooter from "@/components/SiteFooter";

// "H" mark on the brand color, inlined so there's no external favicon request.
const FAVICON =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'%3E%3Crect width='100' height='100' rx='22' fill='%235b5bf0'/%3E%3Ctext x='50' y='73' font-size='62' font-family='Arial,sans-serif' font-weight='bold' fill='white' text-anchor='middle'%3EH%3C/text%3E%3C/svg%3E";

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || "https://hire-recrui.vercel.app"),
  title: {
    default: "HireFlow AI — screen a stack of resumes in an afternoon",
    template: "%s · HireFlow AI",
  },
  description:
    "Upload the resumes you already have. Each becomes an interactive profile, ranked against your open roles with reasons. You make every call. Free while we're testing.",
  icons: { icon: FAVICON },
  openGraph: {
    type: "website",
    siteName: "HireFlow AI",
    title: "HireFlow AI — screen a stack of resumes in an afternoon",
    description:
      "Bulk-upload resumes, get interactive profiles ranked against your open roles, and decide in a couple of clicks.",
  },
  twitter: {
    card: "summary_large_image",
    title: "HireFlow AI",
    description: "Bulk resume screening with interactive profiles. You make every hiring call.",
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen antialiased font-sans">
        {children}
        <SiteFooter />
      </body>
    </html>
  );
}
