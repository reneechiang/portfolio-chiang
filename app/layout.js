import "./globals.css";

export const metadata = {
  title: "Renee Chiang",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
