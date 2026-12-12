import { useEffect } from 'react'
import { Routes, Route, useLocation } from 'react-router-dom'
import Navbar from './components/Navbar.jsx'
import RequireAuth from './components/RequireAuth.jsx'
import Home from './pages/Home.jsx'
import Login from './pages/Login.jsx'
import Register from './pages/Register.jsx'
import TenantDashboard from './pages/tenant/TenantDashboard.jsx'
import LandlordDashboard from './pages/landlord/LandlordDashboard.jsx'
import Rooms from './pages/Rooms.jsx'
import HowItWorks from './pages/HowItWorks.jsx'
import Landlords from './pages/Landlords.jsx'
import Footer from './components/Footer.jsx'
import NotFound from './pages/NotFound.jsx'

const titles = { '/': 'Smart rental living', '/rooms': 'Vacant rooms', '/how-it-works': 'How it works', '/landlords': 'For landlords', '/login': 'Log in', '/register': 'Create account', '/landlord': 'Landlord dashboard', '/tenant': 'My rent' }

// Scrolls to the top and updates the tab title on every navigation.
function RouteEffects() {
  const { pathname } = useLocation()
  useEffect(() => { window.scrollTo(0, 0); document.title = `${titles[pathname] ?? 'Page not found'} · KejaPay` }, [pathname])
  return null
}

export default function App() {
  return (
    <>
      <RouteEffects />
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-full focus:bg-ink focus:px-5 focus:py-2.5 focus:text-cream">Skip to content</a>
      <Navbar />
      <div id="main" tabIndex={-1} className="outline-none">
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/landlord" element={<RequireAuth role="LANDLORD"><LandlordDashboard /></RequireAuth>} />
        <Route path="/tenant" element={<RequireAuth role="TENANT"><TenantDashboard /></RequireAuth>} />
        <Route path="/rooms" element={<Rooms />} />
        <Route path="/how-it-works" element={<HowItWorks />} />
        <Route path="/landlords" element={<Landlords />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
      </div>
      <Footer />
    </>
  )
}
