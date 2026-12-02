import daySrc from "./assets/hill-day.jpg"
import nightSrc from "./assets/hill-night.jpg"
import thenDaySrc from "./assets/hill-then.jpg"
import thenNightSrc from "./assets/hill-then-night.jpg"
import { HillScene, type PanZoomRefs, type PinRefMap } from "./HillScene"

type HillProps = {
  night?: boolean
  then?: boolean
  variant?: "strip" | "map"
  motion?: boolean
  pins?: PinRefMap
  panZoom?: PanZoomRefs
  focus?: string | null
}

export function HillWorld({
  night = false,
  then = false,
  variant = "map",
  motion = true,
  pins,
  panZoom,
  focus = null,
}: HillProps) {
  if (variant === "map" && pins && panZoom) {
    return (
      <div className={`cw-hill is-map ${night ? "is-night" : "is-day"} ${then ? "is-then" : ""}`} aria-hidden="true">
        <HillScene night={night} then={then} motion={motion} pins={pins} panZoom={panZoom} focus={focus} />
      </div>
    )
  }

  const classes = [
    "cw-hill",
    "is-strip",
    night ? "is-night" : "is-day",
    then ? "is-then" : "",
  ]
    .filter(Boolean)
    .join(" ")

  return (
    <div className={classes} aria-hidden="true">
      <img className="cw-hill-photo is-now is-day" src={daySrc} alt="" />
      <img className="cw-hill-photo is-now is-night" src={nightSrc} alt="" />
      <img className="cw-hill-photo is-then-day" src={thenDaySrc} alt="" />
      <img className="cw-hill-photo is-then-night" src={thenNightSrc} alt="" />
    </div>
  )
}
