import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "CSV Insight - Data Review Workspace",
  description:
    "Upload a CSV file and review summary metrics, charts, and practical insights.",
  keywords: "CSV analytics, data visualization, data insights, CSV dashboard",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="antialiased" suppressHydrationWarning>
        {children}
      </body>
    </html>
  );
}
