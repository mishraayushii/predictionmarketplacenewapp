import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import Navbar from "@/components/Navbar";
import { ToastProvider } from "@/components/ToastProvider";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Let's predict",
  description: "Decentralized Prediction Marketplace",
};

// ... imports
import { Web3Provider } from "@/context/Web3Context";

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <body className={`${inter.className} min-h-screen bg-[#0d0d10]`}>
        <Web3Provider>
           <ToastProvider>
              <Navbar />
              <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                  {children}
              </main>
           </ToastProvider>
        </Web3Provider>
      </body>
    </html>
  );
}
