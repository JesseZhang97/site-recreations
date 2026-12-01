import { useEffect, type RefObject } from "react"
import gsap from "gsap"
import { ScrollTrigger } from "gsap/ScrollTrigger"
import Lenis from "lenis"
import "lenis/dist/lenis.css"

gsap.registerPlugin(ScrollTrigger)

export { gsap, ScrollTrigger }

export function prefersReducedMotion() {
  return typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches
}

type Session = { revert: () => void }

export function createStudioLenis(options?: ConstructorParameters<typeof Lenis>[0]): Session {
  const lenis = new Lenis({
    autoRaf: false,
    smoothWheel: true,
    lerp: 0.08,
    anchors: false,
    respectReducedMotion: false,
    ...options,
  })

  const onScroll = () => ScrollTrigger.update()
  lenis.on("scroll", onScroll)

  const tick = (time: number) => {
    lenis.raf(time * 1000)
  }
  gsap.ticker.add(tick)
  gsap.ticker.lagSmoothing(0)

  const onResize = () => {
    lenis.resize()
    ScrollTrigger.refresh()
  }
  window.addEventListener("resize", onResize)

  return {
    revert() {
      window.removeEventListener("resize", onResize)
      gsap.ticker.remove(tick)
      gsap.ticker.lagSmoothing(500, 33)
      lenis.off("scroll", onScroll)
      lenis.destroy()
    },
  }
}

export function useStudioLenis(enabled = true) {
  useEffect(() => {
    if (!enabled || prefersReducedMotion()) return
    const session = createStudioLenis()
    return () => session.revert()
  }, [enabled])
}

export function useStudioScroll(
  rootRef: RefObject<HTMLElement | null>,
  setup: () => void,
  deps: unknown[] = [],
) {
  useEffect(() => {
    const root = rootRef.current
    if (!root || prefersReducedMotion()) return
    const ctx = gsap.context(() => {
      setup()
    }, root)
    ScrollTrigger.refresh()
    return () => ctx.revert()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps)
}
