import { Gowun_Batang, Klee_One } from "next/font/google";
import { profile } from "@/content/content";
import "./globals.css";

const kleeOne = Klee_One({
  weight: ["400", "600"],
  subsets: ["latin"],
  variable: "--font-klee-one",
});

const gowunBatang = Gowun_Batang({
  weight: ["400", "700"],
  subsets: ["latin"],
  variable: "--font-gowun-batang",
});

export const metadata = {
  title: profile.name,
  description: profile.description,
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`${kleeOne.variable} ${gowunBatang.variable}`}>
      <body>{children}</body>
    </html>
  );
}
