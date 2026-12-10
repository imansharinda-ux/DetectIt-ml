import { Route, Routes } from 'react-router-dom'
import Layout from './components/Layout'
import ClickedPage from './pages/ClickedPage'
import GuidePage from './pages/GuidePage'
import NotFoundPage from './pages/NotFoundPage'
import ScanPage from './pages/ScanPage'

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<ScanPage />} />
        <Route path="guide" element={<GuidePage />} />
        <Route path="clicked" element={<ClickedPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  )
}
