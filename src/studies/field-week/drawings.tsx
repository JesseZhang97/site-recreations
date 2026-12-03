import type { Person } from "./people"
import adaSrc from "./assets/ada-lin.jpg"
import nourSrc from "./assets/nour.jpg"
import remySrc from "./assets/remy-cho.jpg"
import silaSrc from "./assets/sila-ortiz.jpg"
import valleySrc from "./assets/valley.jpg"

const portraits: Record<string, string> = {
  "ada-lin": adaSrc,
  nour: nourSrc,
  "remy-cho": remySrc,
  "sila-ortiz": silaSrc,
}

export function PortraitDrawing({ person }: { person: Person }) {
  return <img className="fw-draw-art" src={portraits[person.slug] ?? adaSrc} alt="" />
}

export function ValleyDrawing() {
  return <img className="fw-valley-art" src={valleySrc} alt="" />
}
