import { useEffect } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import Footer from './Footer'
import Header from './Header'
import ModelBackground from './ModelBackground'

export default function Layout() {
  const { pathname } = useLocation()

  useEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])

  return (
    <div className="page">
      <ModelBackground />
      <Header />
      <main>
        <Outlet />
      </main>
      <Footer />
    </div>
  )
}
