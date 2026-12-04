import type { Metadata } from "next";
import { Inter, Sarabun } from "next/font/google";
import "./globals.css";

const inter = Inter({ subsets: ["latin"] });
const sarabun = Sarabun({
  subsets: ["latin"],
  weight: "500"
});

export const metadata: Metadata = {
  title: "Visual search task",
  description: "Visual Search Task Elders Study",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={`${sarabun.className} ${sarabun.className}`}>
        {children}
      </body>
    </html>
  );
}