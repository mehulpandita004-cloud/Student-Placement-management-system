import { useState } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import Sidebar from './Sidebar'
import Topbar from './Topbar'

const ROUTE_TITLES = {
  '/admin': 'Admin Dashboard',
  '/students': 'Student Management',
  '/companies': 'Company Management',
  '/drives': 'Placement Drives',
  '/applications': 'Applications & Shortlisting',
  '/analytics': 'Placement Analytics',
  '/ai-assistant': 'AI Assistant',
  '/settings': 'Platform Settings',
}

export default function AppLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const { pathname } = useLocation()
  const pageTitle = ROUTE_TITLES[pathname] || 'PlaceMate AI'

  return (
    <div className="flex min-h-screen bg-[#F4F7FB] text-slate-900">
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      <div className="flex min-w-0 flex-1 flex-col">
        <Topbar
          title={pageTitle}
          onOpenSidebar={() => setSidebarOpen(true)}
        />

        <main className="flex-1 px-4 py-6 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-[1440px]">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  )
}
