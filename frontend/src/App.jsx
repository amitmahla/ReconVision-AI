import { BrowserRouter, Routes, Route } from 'react-router-dom'
import Layout from './components/Layout.jsx'
import Home from './pages/Home.jsx'
import Satellite from './pages/Satellite.jsx'
import Thermal from './pages/Thermal.jsx'
import History from './pages/History.jsx'

export default function App() {
  return (
    <BrowserRouter>
      <Layout>
        <Routes>
          <Route path="/"          element={<Home />} />
          <Route path="/satellite" element={<Satellite />} />
          <Route path="/thermal"   element={<Thermal />} />
          <Route path="/history"   element={<History />} />
        </Routes>
      </Layout>
    </BrowserRouter>
  )
}
