import daySrc from "./assets/brae-day.jpg"
import nightSrc from "./assets/brae-night.jpg"
import roomsSrc from "./assets/brae-rooms.jpg"
import pathSrc from "./assets/brae-path.jpg"
import letterSrc from "./assets/brae-letter.jpg"

export function FigMark() {
  return (
    <svg className="bh-mark-art" viewBox="0 0 32 32" aria-hidden="true">
      <path
        d="M16 3c2 5 2 8 0 12-2-4-2-7 0-12Z"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.2"
      />
      <path d="M16 15c5-2 8-2 12 0-4 2-7 2-12 0Z" fill="none" stroke="currentColor" strokeWidth="1.2" />
      <path d="M16 15c-5-2-8-2-12 0 4 2 7 2 12 0Z" fill="none" stroke="currentColor" strokeWidth="1.2" />
      <path d="M16 15c2 5 2 8 0 12-2-4-2-7 0-12Z" fill="none" stroke="currentColor" strokeWidth="1.2" />
      <circle cx="16" cy="15" r="1.6" fill="currentColor" />
    </svg>
  )
}

export function HouseScene({ night }: { night: boolean }) {
  return (
    <div className={`bh-scene-art ${night ? "is-night" : "is-day"}`} aria-hidden="true">
      <img className="bh-scene-photo is-day" src={daySrc} alt="" />
      <img className="bh-scene-photo is-night" src={nightSrc} alt="" />
    </div>
  )
}

export { roomsSrc, pathSrc, letterSrc }

export function RoomPlate({ src }: { src: string }) {
  return (
    <div className="bh-scene-art bh-plate" aria-hidden="true">
      <img className="bh-scene-photo" src={src} alt="" />
    </div>
  )
}
