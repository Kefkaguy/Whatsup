import "@/styles/globals.css"
import "../styles/admin.css"
import { SessionProvider } from "next-auth/react"
import { display, inter } from "@/lib/site-fonts"
export default function AdminApp({ Component, pageProps }) {
  return <SessionProvider session={pageProps.session}><div className={`${display.variable} ${inter.variable}`}><Component {...pageProps} /></div></SessionProvider>
}
