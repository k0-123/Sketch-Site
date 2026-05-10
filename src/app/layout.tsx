import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "SketchSite — AI-Powered 3D Website Builder",
  description: "Type a prompt. Watch an AI generate a living 3D website in seconds. Export as a single HTML file.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="antialiased bg-[#080810] text-white min-h-screen">
        {children}
      </body>
    </html>
  );
}
