import type { Metadata } from "next";
import { Inter, Quicksand } from "next/font/google";
import "./globals.css";
import Navbar from "@/components/navbar";
import { cn } from "@/lib/utils";
import { TooltipProvider } from "@/components/ui/tooltip";
import { PackageManagerProvider } from "@/components/package-manager-provider";

const inter = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-ui",
  display: "optional",
});

const quicksand = Quicksand({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  variable: "--font-quicksand",
  display: "optional",
});


export const metadata: Metadata = {
  metadataBase: new URL("https://grainlyicons.abhii.space"),
  title: "Grainly",
  description: "Animated grainy icons",
  openGraph: {
    title: "Grainly",
    description: "Animated grainy icons",
    url: "/",
    siteName: "Grainly",
    images: [
      {
        url: "/og-image.png",
        width: 1672,
        height: 941,
        alt: "Grainly icons",
      },
    ],
    type: "website",
  },
  icons: {
    icon: "/grain.png",
    shortcut: "/grain.png",
    apple: "/grain.png",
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
      className={cn("h-full", "antialiased", inter.variable, quicksand.variable)}
    >
      <body className="min-h-full bg-[#fff]">
        <Navbar/>
        <PackageManagerProvider>
          <TooltipProvider>{children}</TooltipProvider>
        </PackageManagerProvider>
      </body>
    </html>
  );
}
