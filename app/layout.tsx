import "./style.css";
import type { Metadata } from "next";
export const metadata: Metadata = {
  title: "SANDY STORE | أناقتك تبدأ من هنا",
  description: "تسوق الأحذية والشنط والإكسسوارات من SANDY STORE."
};
export default function RootLayout({children}:{children:React.ReactNode}) {
  return <html lang="ar" dir="rtl"><body>{children}</body></html>;
}