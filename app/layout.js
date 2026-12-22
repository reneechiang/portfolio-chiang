import { Gowun_Batang, Klee_One, Nanum_Pen_Script } from "next/font/google";
import SketchDefs from "@/components/art/SketchDefs";
import PreferencesProvider from "@/components/PreferencesProvider";
import TopBar from "@/components/ui/TopBar";
import { profile } from "@/content/content";
import "./globals.css";

// These fonts also cover Japanese or Korean, split into hundreds of small files.
// With preload off, the browser downloads only the few files this page needs.
const kleeOne = Klee_One({
  weight: ["400", "600"],
  subsets: ["latin"],
  variable: "--font-klee-one",
  preload: false,
});

const gowunBatang = Gowun_Batang({
  weight: ["400", "700"],
  subsets: ["latin"],
  variable: "--font-gowun-batang",
  preload: false,
});

// Handwritten font for short margin notes only
const nanumPen = Nanum_Pen_Script({
  weight: "400",
  subsets: ["latin"],
  variable: "--font-nanum-pen",
  preload: false,
});

export const metadata = {
  title: profile.name,
  description: profile.description,
};

// Runs before the first paint so a saved theme or view never flashes.
const preferencesScript = `(function () {
  var theme, recruiter;
  try {
    theme = localStorage.getItem("theme");
    recruiter = localStorage.getItem("recruiter");
  } catch (e) {}
  if (theme !== "day" && theme !== "night") {
    theme = matchMedia("(prefers-color-scheme: dark)").matches ? "night" : "day";
  }
  document.documentElement.dataset.theme = theme;
  document.documentElement.dataset.view = recruiter === "off" ? "ride" : "recruiter";
})()`;

export default function RootLayout({ children }) {
  return (
    // The script changes <html> before React loads, so that mismatch is expected.
    <html
      lang="en"
      className={`${kleeOne.variable} ${gowunBatang.variable} ${nanumPen.variable}`}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: preferencesScript }} />
      </head>
      <body>
        <SketchDefs />
        <PreferencesProvider>
          <TopBar />
          {children}
        </PreferencesProvider>
      </body>
    </html>
  );
}
