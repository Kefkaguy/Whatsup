import { useEffect, useLayoutEffect } from "react"
import gsap from "gsap"
import { ScrollTrigger } from "gsap/dist/ScrollTrigger"

if (typeof window !== "undefined") gsap.registerPlugin(ScrollTrigger)

export const MOTION_OK = "(prefers-reduced-motion: no-preference)"
export const useIsoLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect
export { gsap, ScrollTrigger }
