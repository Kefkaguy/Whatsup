import "@/styles/globals.css"
import { Analytics } from "@vercel/analytics/next"
import Navbar from "@/components/navbar/Navbar"
import SiteMotion from "@/components/motion/SiteMotion"
import { display, inter } from "@/lib/site-fonts"

export default function App({ Component, pageProps }) {
  return <div className={`site-root ${display.variable} ${inter.variable}`}><Navbar /><Component {...pageProps} /><SiteMotion /><Analytics /></div>
}
