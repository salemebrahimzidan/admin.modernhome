import { Folders, LayoutDashboard, Menu, Package, ShoppingBag, Warehouse, X } from 'lucide-react'
import { useEffect, useState, type ReactNode } from 'react'
import { NavLink, Outlet, useLocation } from 'react-router-dom'
import { useAuth } from '../auth'

const links = [
  { to: '/', label: 'المؤشرات', icon: LayoutDashboard, end: true },
  { to: '/categories', label: 'الأقسام', icon: Folders, end: false },
  { to: '/products', label: 'المنتجات', icon: Package, end: false },
  { to: '/inventory', label: 'المخزون', icon: Warehouse, end: false },
  { to: '/orders', label: 'الطلبات', icon: ShoppingBag, end: false },
]

export function AppFrame({
  email,
  onSignOut,
  children,
}: {
  email?: string
  onSignOut: () => void
  children: ReactNode
}) {
  const location = useLocation()
  const [open, setOpen] = useState(false)

  useEffect(() => {
    setOpen(false)
  }, [location.pathname])

  useEffect(() => {
    if (!open) return
    const previous = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    function onKey(event: KeyboardEvent) {
      if (event.key === 'Escape') setOpen(false)
    }
    window.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = previous
      window.removeEventListener('keydown', onKey)
    }
  }, [open])

  return (
    <div className="app-shell min-h-dvh md:grid md:grid-cols-[240px_minmax(0,1fr)]">
      <header className="sticky top-0 z-30 flex items-center gap-3 bg-[#121826] px-4 py-3 text-white print:hidden md:hidden">
        <button
          type="button"
          className="grid size-10 place-items-center rounded-xl hover:bg-white/10"
          aria-label="القائمة"
          aria-expanded={open}
          onClick={() => setOpen(true)}
        >
          <Menu size={22} />
        </button>
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold">Modern Home</p>
          <p className="text-[11px] text-white/60">لوحة إدارة المتجر</p>
        </div>
      </header>

      {open ? (
        <div className="fixed inset-0 z-40 print:hidden md:hidden">
          <button
            type="button"
            className="absolute inset-0 bg-[#121826]/40"
            aria-label="إغلاق القائمة"
            onClick={() => setOpen(false)}
          />
          <aside className="absolute inset-y-0 start-0 flex w-[240px] max-w-[85vw] flex-col bg-[#121826] text-white shadow-lg">
            <div className="flex items-start justify-between gap-3 px-5 py-5">
              <div>
                <p className="text-lg font-semibold tracking-tight">Modern Home</p>
                <p className="text-xs text-white/60">لوحة إدارة المتجر</p>
              </div>
              <button
                type="button"
                className="grid size-9 shrink-0 place-items-center rounded-xl text-white/80 hover:bg-white/10"
                aria-label="إغلاق"
                onClick={() => setOpen(false)}
              >
                <X size={18} />
              </button>
            </div>
            <SideNav className="min-h-0 flex-1 space-y-1 overflow-y-auto px-3" />
            <AccountBar email={email} onSignOut={onSignOut} />
          </aside>
        </div>
      ) : null}

      <aside className="hidden flex-col bg-[#121826] text-white md:sticky md:top-0 md:flex md:h-dvh print:hidden">
        <div className="px-5 py-5">
          <p className="text-lg font-semibold tracking-tight">Modern Home</p>
          <p className="text-xs text-white/60">لوحة إدارة المتجر</p>
        </div>
        <SideNav className="min-h-0 flex-1 space-y-1 overflow-y-auto px-3" />
        <AccountBar email={email} onSignOut={onSignOut} />
      </aside>
      <main className="min-w-0 w-full px-4 py-6 md:px-6">{children}</main>
    </div>
  )
}

function SideNav({ className }: { className: string }) {
  return (
    <nav className={className}>
      {links.map((link) => (
        <NavLink
          key={link.to}
          to={link.to}
          end={link.end}
          title={link.label}
          className={({ isActive }) =>
            [
              'flex min-w-0 items-center justify-start gap-2 rounded-xl px-3 py-2 text-sm',
              isActive ? 'bg-white text-[#121826]' : 'text-white/75 hover:bg-white/10',
            ].join(' ')
          }
        >
          <link.icon size={18} className="shrink-0" />
          <span className="truncate">{link.label}</span>
        </NavLink>
      ))}
    </nav>
  )
}

function AccountBar({ email, onSignOut }: { email?: string; onSignOut: () => void }) {
  return (
    <div className="border-t border-white/10 px-4 py-3">
      <p className="truncate text-xs text-white/60">{email}</p>
      <button
        type="button"
        className="mt-3 w-full shrink-0 rounded-xl bg-white/10 px-3 py-1.5 text-sm hover:bg-white/15"
        onClick={onSignOut}
      >
        خروج
      </button>
    </div>
  )
}

export default function Shell() {
  const { session, signOut } = useAuth()
  return (
    <AppFrame email={session?.user.email} onSignOut={() => void signOut()}>
      <Outlet />
    </AppFrame>
  )
}
