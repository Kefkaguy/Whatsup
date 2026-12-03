import "@/styles/globals.css"
import localFont from "next/font/local"
import { Analytics } from "@vercel/analytics/next"
import Navbar from "@/components/navbar/Navbar"
import { display, inter } from "@/lib/site-fonts"

const geist = localFont({ src: "./fonts/GeistVF.woff", variable: "--font-geist", display: "swap" })

export default function App({ Component, pageProps }) {
  return <div className={`site-root ${geist.variable} ${display.variable} ${inter.variable}`}><Navbar /><Component {...pageProps} /><Analytics /></div>
}
