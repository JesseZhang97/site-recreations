import type { ReactElement } from "react"
import sleeveSrc from "./assets/sleeve.jpg"

export function Sleeve(): ReactElement {
  return (
    <div className="cin-sleeve" aria-hidden="true">
      <img className="cin-sleeve-photo" src={sleeveSrc} alt="" />
      <svg className="cin-sleeve-type" viewBox="0 0 800 800">
        <defs>
          <path id="cin-arc" d="M 80 78 Q 400 52 720 78" fill="none" />
        </defs>
        <text
          fill="#f4f1ea"
          fontFamily="Archivo Black, Arial Black, sans-serif"
          fontSize="52"
          letterSpacing="8"
          stroke="#0c0b0a"
          strokeWidth="6"
          paintOrder="stroke"
        >
          <textPath href="#cin-arc" startOffset="50%" textAnchor="middle">
            COUNT IN
          </textPath>
        </text>
        <text
          x="400"
          y="748"
          fill="#f0eadc"
          fontFamily="IBM Plex Mono, ui-monospace, monospace"
          fontSize="28"
          letterSpacing="10"
          textAnchor="middle"
          stroke="#0c0b0a"
          strokeWidth="6"
          paintOrder="stroke"
        >
          HALL TONE
        </text>
      </svg>
    </div>
  )
}
