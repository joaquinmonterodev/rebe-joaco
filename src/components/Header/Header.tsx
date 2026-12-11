import { useEffect, useState } from 'react'
import { NavLink } from 'react-router'
import { supabase } from '../../lib/supabase'
import { useAuth } from '../../features/auth/AuthContext'

const iconProps = {
  width: 24,
  height: 24,
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 2,
  strokeLinecap: 'round' as const,
  strokeLinejoin: 'round' as const,
  'aria-hidden': true,
}

const links = [
  {
    label: 'Inicio',
    href: '/',
    icon: (
      <svg {...iconProps}>
        <path d="M3 10.5 12 3l9 7.5" />
        <path d="M5 9.5V20a1 1 0 0 0 1 1h4v-6h4v6h4a1 1 0 0 0 1-1V9.5" />
      </svg>
    ),
  },
  {
    label: 'Gastos',
    href: '/gastos',
    icon: (
      <svg {...iconProps}>
        <rect x="2" y="6" width="20" height="14" rx="2" />
        <path d="M2 10h20" />
        <path d="M16 15h2" />
      </svg>
    ),
  },
  {
    label: 'Viajes',
    href: '/viajes',
    icon: (
      <svg {...iconProps}>
        <path d="M17.8 19.2 16 11l3.5-3.5C21 6 21.5 4 21 3c-1-.5-3 0-4.5 1.5L13 8 4.8 6.2c-.5-.1-.9.1-1.1.5l-.3.5c-.2.5-.1 1 .3 1.3L9 12l-2 3H4l-1 1 3 2 2 3 1-1v-3l3-2 3.5 5.3c.3.4.8.5 1.3.3l.5-.2c.4-.3.6-.7.5-1.2z" />
      </svg>
    ),
  },
  {
    label: 'Nosotros',
    href: '/nosotros',
    icon: (
      <svg {...iconProps}>
        <path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z" />
      </svg>
    ),
  },
]

export function Header() {
  const [nombre, setNombre] = useState<string | null>(null);
  const { session } = useAuth();
  const userId = session?.user.id;

  useEffect(() => {
    if (!userId) return

    let cancelled = false

    supabase
      .from('perfiles')
      .select('nombre')
      .eq('id', userId)
      .maybeSingle()
      .then(({ data, error }) => {
        if (cancelled) return
        if (error) console.error('Error al cargar el perfil:', error)
        setNombre(data?.nombre ?? null)
      })

    return () => { cancelled = true }
  }, [userId])

  return (
    <header className="w-full flex items-center justify-between">
      <img src="img/logo.png" alt="Logo" className="w-20 h-auto" />

      <div className="flex flex-col items-end text-sm">
        <p className="flex items-center gap-1 font-black truncate max-w-[50vw]">
          <img className="w-5 h-5 inline-block" src="img/heart.png" alt="Corazón" />
          {nombre ?? session?.user.email}
        </p>
        <button
          type="button"
          className="text-text/60 transition-colors hover:text-primary"
          onClick={() => supabase.auth.signOut()}
        >
          Cerrar sesión
        </button>
      </div>

      <nav
        aria-label="Navegación principal"
        className="fixed inset-x-0 bottom-0 z-30 bg-card border-t border-black/5 shadow-[0_-8px_24px_-12px_rgba(74,45,35,0.2)] pb-[env(safe-area-inset-bottom)]"
      >
        <ul className="mx-auto flex max-w-md items-stretch justify-around">
          {links.map(({ label, href, icon }) => (
            <li key={label} className="flex-1">
              <NavLink
                to={href}
                end={href === '/'}
                aria-label={label}
                title={label}
                className={({ isActive }) =>
                  `flex h-16 items-center justify-center transition-colors ${isActive ? 'text-primary' : 'text-text/50 hover:text-text'}`
                }
              >
                {icon}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>
    </header>
  )
}
