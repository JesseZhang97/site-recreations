import { Navigate, Route, Routes } from "react-router-dom"
import { IndexPage } from "./pages/IndexPage"
import { QuadPage } from "./studies/quad/QuadPage"
import { VellumPage } from "./studies/vellum/VellumPage"
import { TwillPage } from "./studies/twill/TwillPage"
import { BrumaPage } from "./studies/bruma/BrumaPage"
import { FieldWeekPage } from "./studies/field-week/FieldWeekPage"
import { HelicalPage } from "./studies/helical/HelicalPage"
import { CinderClubPage } from "./studies/cinder-club/CinderClubPage"
import { BraeHousePage } from "./studies/brae-house/BraeHousePage"
import { WrenPage } from "./studies/wren/WrenPage"
import { ClayWardPage } from "./studies/clay-ward/ClayWardPage"
import { CountInPage } from "./studies/count-in/CountInPage"

export function App() {
  return (
    <Routes>
      <Route path="/" element={<IndexPage />} />
      <Route path="/quad/*" element={<QuadPage />} />
      <Route path="/twill/*" element={<TwillPage />} />
      <Route path="/bruma/*" element={<BrumaPage />} />
      <Route path="/field-week/*" element={<FieldWeekPage />} />
      <Route path="/helical/*" element={<HelicalPage />} />
      <Route path="/cinder-club/*" element={<CinderClubPage />} />
      <Route path="/brae-house/*" element={<BraeHousePage />} />
      <Route path="/wren/*" element={<WrenPage />} />
      <Route path="/clay-ward/*" element={<ClayWardPage />} />
      <Route path="/count-in/*" element={<CountInPage />} />
      <Route path="/vellum/*" element={<VellumPage />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}
