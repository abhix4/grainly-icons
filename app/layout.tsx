import type { Metadata } from "next";
import { GeistSans } from "geist/font/sans";
import { GeistSerif } from "geist/font/serif";
import { GeistMono } from "geist/font/mono";
import "./globals.css";
import Navbar from "@/components/navbar";
import { cn } from "@/lib/utils";
import { PackageManagerProvider } from "@/components/package-manager-provider";

export const metadata: Metadata = {
  metadataBase: new URL("https://grainlyicons.abhii.space"),
  title: "Grainly Icons",
  description:
    "Animated dot-matrix icons for React, built on Lucide and available through the shadcn CLI.",
  openGraph: {
    title: "Grainly Icons",
    description:
      "Animated dot-matrix icons for React, built on Lucide and available through the shadcn CLI.",
    url: "/",
    siteName: "Grainly",
    images: [
      {
        url: "/og-image.png",
        width: 1440,
        height: 918,
        alt: "Grainly icons",
      },
    ],
    type: "website",
  },
  icons: {
    icon: "/grainly.svg",
    shortcut: "/grainly.svg",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={cn(
        "h-full",
        "antialiased",
        GeistSans.variable,
        GeistMono.variable,
        GeistSerif.variable,
      )}
    >
      <body className="min-h-full">
        <script
          dangerouslySetInnerHTML={{
            __html: `
          try {
            if (localStorage.getItem("grainly-theme") === "dark") document.documentElement.classList.add("dark");
          } catch {}
        `,
          }}
        />
        <Navbar />
        <PackageManagerProvider>{children}</PackageManagerProvider>
      </body>
    </html>
  );
}
