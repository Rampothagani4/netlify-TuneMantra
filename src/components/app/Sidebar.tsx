import {
  Download,
  Heart,
  Home,
  Library,
  Plus,
  Search,
} from 'lucide-react'
import { Logo } from './AppHeader'
import { cn } from '@/lib/utils'
import { useDownloads } from '@/components/player/DownloadsProvider'
import { useIdentity } from '@/components/IdentityProvider'

export type AppView = 'home' | 'search' | 'library' | 'liked' | 'downloads' | 'playlist'

interface SidebarProps {
  view: AppView
  onNavigate: (view: AppView) => void
  onSignIn: () => void
}

const NAV = [
  { id: 'home' as const, label: 'Home', icon: Home },
  { id: 'search' as const, label: 'Search', icon: Search },
  { id: 'library' as const, label: 'Your Library', icon: Library },
  { id: 'liked' as const, label: 'Liked Songs', icon: Heart },
  { id: 'downloads' as const, label: 'Downloads', icon: Download },
]

export function Sidebar({ view, onNavigate, onSignIn }: SidebarProps) {
  const { saved } = useDownloads()
  const { user } = useIdentity()

  return (
    <aside
      className="hidden h-[calc(100vh-5.5rem)] w-[15.5rem] shrink-0 flex-col gap-2 rounded-xl bg-sidebar p-3 text-sidebar-foreground lg:flex"
      aria-label="Main navigation"
    >
      <div className="px-2 pt-1 pb-3">
        <Logo />
      </div>

      <nav className="flex flex-col gap-0.5" aria-label="Main">
        {NAV.map(({ id, label, icon: Icon }) => {
          const active = view === id
          return (
            <button
              key={id}
              type="button"
              onClick={() => onNavigate(id)}
              className={cn(
                'flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors',
                'hover:bg-sidebar-accent hover:text-sidebar-accent-foreground',
                'focus-visible:ring-2 focus-visible:ring-sidebar-ring focus-visible:outline-none',
                active && 'bg-sidebar-accent text-sidebar-accent-foreground',
              )}
            >
              <Icon
                className={cn('size-5 shrink-0', active ? 'text-primary' : 'text-muted-foreground')}
                aria-hidden
              />
              <span className="flex-1 text-left">{label}</span>
              {id === 'downloads' && saved.length > 0 && (
                <span className="rounded-full bg-primary/20 px-1.5 text-[10px] font-semibold text-primary">
                  {saved.length}
                </span>
              )}
            </button>
          )
        })}
      </nav>

      <div className="mt-4 flex flex-1 flex-col overflow-hidden rounded-lg bg-black/20 p-3">
        <div className="mb-2 flex items-center justify-between px-1">
          <span className="text-[11px] font-semibold tracking-wider text-muted-foreground uppercase">
            Playlists
          </span>
          <button
            type="button"
            className="rounded-full p-1 text-muted-foreground hover:bg-sidebar-accent hover:text-foreground"
            aria-label="Create playlist"
            onClick={() => (user ? onNavigate('downloads') : onSignIn())}
          >
            <Plus className="size-4" />
          </button>
        </div>

        <div className="flex-1 space-y-1 overflow-y-auto text-sm">
          <button
            type="button"
            onClick={() => onNavigate('liked')}
            className={cn(
              'flex w-full items-center gap-3 rounded-md px-2 py-2 text-left transition-colors hover:bg-sidebar-accent',
              view === 'liked' && 'bg-sidebar-accent',
            )}
          >
            <div className="grid size-10 place-items-center rounded bg-gradient-to-br from-indigo-500 to-purple-600">
              <Heart className="size-4 fill-white text-white" />
            </div>
            <div className="min-w-0">
              <p className="truncate font-medium">Liked Songs</p>
              <p className="truncate text-xs text-muted-foreground">Playlist</p>
            </div>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('downloads')}
            className={cn(
              'flex w-full items-center gap-3 rounded-md px-2 py-2 text-left transition-colors hover:bg-sidebar-accent',
              view === 'downloads' && 'bg-sidebar-accent',
            )}
          >
            <div className="grid size-10 place-items-center rounded bg-gradient-to-br from-saffron/80 to-primary/80">
              <Download className="size-4 text-white" />
            </div>
            <div className="min-w-0">
              <p className="truncate font-medium">My downloads</p>
              <p className="truncate text-xs text-muted-foreground">
                {saved.length ? `${saved.length} songs · offline` : 'Playlist'}
              </p>
            </div>
          </button>

          {!user && (
            <p className="px-2 pt-3 text-xs text-muted-foreground">
              Sign in to create playlists and download free tracks.
            </p>
          )}

          {user && saved.length === 0 && (
            <p className="px-2 pt-3 text-xs text-muted-foreground">
              Create a playlist, then add songs from the ⋯ menu on any track.
            </p>
          )}
        </div>
      </div>
    </aside>
  )
}

/** Mobile bottom-style nav for smaller screens */
export function MobileNav({ view, onNavigate }: { view: AppView; onNavigate: (v: AppView) => void }) {
  const items = [
    { id: 'home' as const, label: 'Home', icon: Home },
    { id: 'search' as const, label: 'Search', icon: Search },
    { id: 'library' as const, label: 'Library', icon: Library },
    { id: 'downloads' as const, label: 'Downloads', icon: Download },
  ]

  return (
    <nav
      className="fixed inset-x-0 bottom-[4.25rem] z-30 flex justify-around border-t bg-background/95 px-2 py-1.5 backdrop-blur-xl lg:hidden"
      aria-label="Mobile navigation"
    >
      {items.map(({ id, label, icon: Icon }) => (
        <button
          key={id}
          type="button"
          onClick={() => onNavigate(id)}
          className={cn(
            'flex flex-1 flex-col items-center gap-0.5 rounded-lg py-1.5 text-[10px] font-medium',
            view === id ? 'text-primary' : 'text-muted-foreground',
          )}
        >
          <Icon className="size-5" />
          {label}
        </button>
      ))}
    </nav>
  )
}
