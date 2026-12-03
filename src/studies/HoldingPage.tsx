import { Link } from "react-router-dom"
import "./HoldingPage.css"

type HoldingPageProps = {
  name: string
  note: string
}

export function HoldingPage({ name, note }: HoldingPageProps) {
  return (
    <main className="hold">
      <p className="hold-back">
        <Link to="/">Site Recreations</Link>
      </p>
      <h1>{name}</h1>
      <p className="hold-note">{note}</p>
    </main>
  )
}
