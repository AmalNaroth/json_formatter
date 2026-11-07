import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "JSON Studio PRO — Modern Formatter, Validator & Inspector",
  description: "Professional developer tool for JSON formatting, validation, tree inspection, VS Code bracket pair colorization, and conversions.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="dark h-full antialiased" suppressHydrationWarning>
      <body className="min-h-full flex flex-col font-sans bg-[#080c14] text-slate-100 selection:bg-sky-500/30">
        {children}
      </body>
    </html>
  );
}
