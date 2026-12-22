import { Anybody, Schibsted_Grotesk } from "next/font/google"

// Anybody's width axis (50 to 150) drives the "making room" motion across the site.
export const display = Anybody({ subsets: ["latin"], axes: ["wdth"], display: "swap", variable: "--font-home-display" })
export const inter = Schibsted_Grotesk({ subsets: ["latin"], display: "swap", variable: "--font-home-body" })
