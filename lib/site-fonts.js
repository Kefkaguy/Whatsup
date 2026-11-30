import localFont from "next/font/local"

export const display = localFont({ src: "../styles/fonts/BricolageGrotesque-ExtraBold.woff2", weight: "800", display: "swap", variable: "--font-home-display" })
export const inter = localFont({
  src: [
    { path: "../styles/fonts/Inter-Regular.woff2", weight: "400" },
    { path: "../styles/fonts/Inter-Medium.woff2", weight: "500" },
    { path: "../styles/fonts/Inter-SemiBold.woff2", weight: "600" },
  ],
  display: "swap",
  variable: "--font-home-body",
})

