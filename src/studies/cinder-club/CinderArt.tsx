import type { ReactElement } from "react"
import posterSrc from "./assets/cinder-poster.jpg"
import runnerSrc from "./assets/cinder-runner.jpg"
import deckSrc from "./assets/cinder-deck.webp"


function Confetti({ id, fill }: { id: string; fill: string }) {
  return (
    <pattern id={id} width="18" height="18" patternUnits="userSpaceOnUse">
      <rect width="18" height="18" fill={fill} />
      <rect x="2" y="3" width="5" height="1.6" fill="#111" transform="rotate(28 4.5 3.8)" />
      <rect x="10" y="8" width="4.5" height="1.5" fill="#111" transform="rotate(-32 12 8.7)" />
      <rect x="4" y="13" width="3.8" height="1.4" fill="#111" transform="rotate(12 6 13.7)" />
      <rect x="12" y="1" width="3.2" height="1.3" fill="#111" transform="rotate(50 13.6 1.6)" />
    </pattern>
  )
}

export function StickerField() {
  return (
    <svg className="cc-stickers" viewBox="0 0 1440 900" aria-hidden="true">
      <defs>
        <Confetti id="cc-pink-confetti" fill="#f4a8c8" />
        <Confetti id="cc-orange-confetti" fill="#f08a32" />
        <Confetti id="cc-blue-confetti" fill="#6aa7d8" />
      </defs>
      <g className="cc-float is-slow">
        <g transform="translate(150 190) rotate(-36)">
          <path d="M110 20a86 86 0 1 1-86 86" fill="none" stroke="#111" strokeWidth="38" strokeLinecap="butt" transform="translate(7 9)" />
          <path d="M110 20a86 86 0 1 1-86 86" fill="none" stroke="url(#cc-pink-confetti)" strokeWidth="32" strokeLinecap="butt" />
          <path d="M110 20a86 86 0 1 1-86 86" fill="none" stroke="#111" strokeWidth="7" strokeLinecap="butt" />
        </g>
      </g>
      <g className="cc-float is-mid">
        <g transform="translate(1120 210)">
          <circle cx="54" cy="62" r="48" fill="#111" />
          <circle cx="48" cy="48" r="48" fill="url(#cc-orange-confetti)" stroke="#111" strokeWidth="7" />
        </g>
      </g>
      <g className="cc-float is-slow">
        <g transform="translate(1180 620) rotate(18)">
          <path d="M20 8a92 92 0 1 0 0 16" fill="none" />
          <path d="M110 20a86 86 0 1 1-86 86" fill="none" stroke="#111" strokeWidth="38" strokeLinecap="butt" transform="translate(8 10)" />
          <path d="M110 20a86 86 0 1 1-86 86" fill="none" stroke="url(#cc-blue-confetti)" strokeWidth="32" strokeLinecap="butt" />
          <path d="M110 20a86 86 0 1 1-86 86" fill="none" stroke="#111" strokeWidth="7" strokeLinecap="butt" />
        </g>
      </g>
      <g className="cc-float">
        <g transform="translate(90 620)">
          <path d="M42 8 90 8 54 92 96 92 8 188 42 112 6 112Z" fill="#111" transform="translate(8 10)" />
          <path d="M42 8 90 8 54 92 96 92 8 188 42 112 6 112Z" fill="#efe44a" stroke="#111" strokeWidth="6" strokeLinejoin="round" />
        </g>
      </g>
      <g className="cc-float is-mid">
        <g transform="translate(1288 -20) rotate(16)">
          <path d="M70 8 132 116H8Z" fill="#111" transform="translate(6 8)" />
          <path d="M70 8 132 116H8Z" fill="#1f6a5a" stroke="#111" strokeWidth="7" strokeLinejoin="round" />
        </g>
      </g>
    </svg>
  )
}

export function PosterArt() {
  return (
    <div className="cc-poster-art">
      <img className="cc-poster-photo" src={posterSrc} alt="" />
      <svg className="cc-poster-lockup" viewBox="0 0 220 160" aria-hidden="true">
        <g transform="translate(110 96)">
          <path d="M-86 18 86 18 8-78Z" fill="#111" transform="translate(5 7)" />
          <path d="M-86 18 86 18 8-78Z" fill="#3a6a78" stroke="#111" strokeWidth="5" strokeLinejoin="round" />
          <path d="M-86 18 86 18 8-78Z" fill="#5a2a6a" opacity="0.45" />
          <text
            x="0"
            y="-18"
            textAnchor="middle"
            fill="#f7f1e8"
            fontFamily="Bricolage Grotesque, Arial, sans-serif"
            fontStyle="italic"
            fontWeight="800"
            fontSize="36"
            transform="rotate(-8)"
          >
            Cinder
          </text>
          <text
            x="10"
            y="10"
            textAnchor="middle"
            fill="#ff6a2a"
            fontFamily="Archivo Black, Arial Black, sans-serif"
            fontSize="42"
            letterSpacing="-2"
            transform="rotate(-6)"
          >
            CLUB
          </text>
        </g>
      </svg>
    </div>
  )
}

export function RunnerBleed(): ReactElement {
  return <img className="cc-runner-art" src={runnerSrc} alt="" />
}

export function DecadeDeck(): ReactElement {
  return <img className="cc-deck-art" src={deckSrc} alt="" />
}

export function GridMarks(): ReactElement {
  return (
    <svg className="cc-grid-marks" viewBox="0 0 1440 700" aria-hidden="true">
      <circle cx="980" cy="320" r="58" fill="#111" />
      <circle cx="972" cy="306" r="58" fill="#f08a32" stroke="#111" strokeWidth="8" />
      <g fill="#111">
        <rect x="944" y="286" width="18" height="6" transform="rotate(28 953 289)" />
        <rect x="986" y="318" width="16" height="6" transform="rotate(-30 994 321)" />
        <rect x="960" y="336" width="14" height="5" transform="rotate(12 967 338)" />
        <rect x="1000" y="274" width="12" height="5" transform="rotate(50 1006 276)" />
      </g>
      <path d="M430 470 470 510M470 470 430 510" fill="none" stroke="#111" strokeWidth="8" strokeLinecap="square" />
      <path d="M430 470 470 510M470 470 430 510" fill="none" stroke="#f7f1e8" strokeWidth="3" strokeLinecap="square" />
    </svg>
  )
}

export function DecadeBolt(): ReactElement {
  return (
    <svg className="cc-decade-bolt" viewBox="0 0 110 204" aria-hidden="true">
      <path d="M42 8 90 8 54 92 96 92 8 188 42 112 6 112Z" fill="#111" transform="translate(8 10)" />
      <path d="M42 8 90 8 54 92 96 92 8 188 42 112 6 112Z" fill="#efe44a" stroke="#111" strokeWidth="6" strokeLinejoin="round" />
    </svg>
  )
}
