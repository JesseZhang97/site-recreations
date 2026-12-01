import daySrc from "./assets/hill-day.jpg"
import nightSrc from "./assets/hill-night.jpg"
import thenDaySrc from "./assets/hill-then.jpg"
import thenNightSrc from "./assets/hill-then-night.jpg"

type HillProps = { night?: boolean; then?: boolean; variant?: "strip" | "map" }

export function HillWorld({ night = false, then = false, variant = "map" }: HillProps) {
  const classes = [
    "cw-hill",
    variant === "strip" ? "is-strip" : "is-map",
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
