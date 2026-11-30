import { Navigate, Route, Routes } from "react-router-dom"
import { IndexPage } from "./pages/IndexPage"
import { RegletPage } from "./studies/reglet/RegletPage"
import { TwillPage } from "./studies/twill/TwillPage"
import { BrumaPage } from "./studies/bruma/BrumaPage"
import { FieldWeekPage } from "./studies/field-week/FieldWeekPage"
import { HelicalPage } from "./studies/helical/HelicalPage"

export function App() {
  return (
    <Routes>
      <Route path="/" element={<IndexPage />} />
      <Route path="/reglet" element={<RegletPage />} />
      <Route path="/twill/*" element={<TwillPage />} />
      <Route path="/bruma/*" element={<BrumaPage />} />
      <Route path="/field-week" element={<FieldWeekPage />} />
      <Route path="/helical/*" element={<HelicalPage />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}
