import { useEffect, useState } from 'react'
import { createFileRoute } from '@tanstack/react-router'
import { Download, Heart } from 'lucide-react'
import { AppHeader } from '@/components/app/AppHeader'
import { DiscoverView } from '@/components/app/DiscoverView'
import { DownloadsView } from '@/components/app/DownloadsView'
import { HomeFeed } from '@/components/app/HomeFeed'
import { LikedView } from '@/components/app/LikedView'
import { LibraryView, PlaylistDetail } from '@/components/app/PlaylistView'
import { MantraChat } from '@/components/app/MantraChat'
import { NowPlaying } from '@/components/app/NowPlaying'
import { PlayerBar } from '@/components/app/PlayerBar'
import { SearchBox } from '@/components/app/SearchBox'
import { SearchResults } from '@/components/app/SearchResults'
import { LatestTeluguRow, SouthCinema } from '@/components/app/SouthCinema'
import { Sidebar, type AppView } from '@/components/app/Sidebar'
import { SignInDialog } from '@/components/app/SignInDialog'
import { Sidebar, MobileNav, type AppView } from '@/components/app/Sidebar'
import { PlaylistView } from '@/components/app/PlaylistView'
import { Button } from '@/components/ui/button'
import { useDownloads } from '@/components/player/DownloadsProvider'
import { useOnline } from '@/lib/use-online'
import { cn } from '@/lib/utils'

export const Route = createFileRoute('/')({
  component: Home,
})

type Section = { status: 'idle' | 'loading' | 'done' | 'error'; tracks: Track[]; error?: string }
const empty: Section = { status: 'idle', tracks: [] }

function Home() {
  const online = useOnline()
  const [view, setView] = useState<AppView>('home')
  const [signInOpen, setSignInOpen] = useState(false)
  const [mobileNav, setMobileNav] = useState(false)
  const [draft, setDraft] = useState('')
  const [query, setQuery] = useState<{ q: string; nonce: number } | null>(null)
  const [songs, setSongs] = useState<Section>(empty)
  const [free, setFree] = useState<Section>(empty)

  const requireSignIn = () => setSignInOpen(true)

  useEffect(() => {
    if (!online) setView('downloads')
  }, [online])

  useEffect(() => {
    if ('serviceWorker' in navigator && import.meta.env.PROD) {
      navigator.serviceWorker.register('/sw.js').catch(() => {})
    }
  }, [])

  useEffect(() => {
    if (!online || !query?.q) {
      setSongs(empty)
      setFree(empty)
      return
    }
    const controller = new AbortController()
    const q = query.q

    setSongs({ status: 'loading', tracks: [] })
    setFree({ status: 'loading', tracks: [] })

    searchTracks('youtube', q, controller.signal)
      .then((tracks) => setSongs({ status: 'done', tracks }))
      .catch((e: Error) => {
        if (e.name !== 'AbortError') setSongs({ status: 'error', tracks: [], error: e.message })
      })

    searchTracks('jamendo', q, controller.signal)
      .then((tracks) => setFree({ status: 'done', tracks }))
      .catch((e: Error) => {
        if (e.name !== 'AbortError') setFree({ status: 'error', tracks: [], error: e.message })
      })

    return () => controller.abort()
  }, [query, online])

  const runSearch = (q: string) => {
    const trimmed = q.trim()
    if (!trimmed) return
    rememberSearch(trimmed)
    setDraft(trimmed)
    setQuery({ q: trimmed, nonce: Date.now() })
    setView('search')
    setPlaylistId(null)
    setMobileNav(false)
  }

  const clearSearch = () => {
    setDraft('')
    setQuery(null)
    setSongs(empty)
    setFree(empty)
    setView('home')
  }

  const navigate = (next: AppView) => {
    setView(next)
    setPlaylistId(null)
    setMobileNav(false)
  }

  const openPlaylist = (id: string) => {
    setPlaylistId(id)
    setView('playlist')
    setMobileNav(false)
  }

  const showSearchResults = view === 'search' && query?.q

  return (
    <div className="tm-glow flex min-h-screen flex-col pb-28 lg:pb-24">
      {/* Mobile top bar */}
      <header className="sticky top-0 z-30 border-b bg-background/80 backdrop-blur-xl lg:hidden">
        <div className="flex h-14 items-center justify-between gap-3 px-4">
          <span className="font-display text-lg font-extrabold tracking-tight">
            Tune<span className="text-primary">Mantra</span>
          </span>
          <AppHeader online={online} onSignIn={requireSignIn} compact />
        </div>
      </header>

      <div className="mx-auto flex w-full max-w-[1600px] flex-1 gap-2 p-2 sm:p-3">
        <Sidebar view={view} onNavigate={setView} onSignIn={requireSignIn} />

        <main className="min-w-0 flex-1 overflow-y-auto rounded-xl bg-card/40">
          <div className="sticky top-0 z-20 hidden items-center justify-end gap-4 border-b border-border/40 bg-background/70 px-4 py-3 backdrop-blur-xl lg:flex">
            <AppHeader online={online} onSignIn={requireSignIn} compact />
          </div>

          <div className="px-4 py-6 sm:px-6">
            {(view === 'home' || view === 'search') && (
              <DiscoverView online={online} onRequireSignIn={requireSignIn} />
            )}

            {view === 'library' && (
              <div className="space-y-8">
                <div>
                  <h1 className="font-display text-3xl font-extrabold tracking-tight">Your Library</h1>
                  <p className="mt-1 text-muted-foreground">Playlists, downloads and liked songs</p>
                </div>
                <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  <LibraryCard
                    title="Liked Songs"
                    subtitle="Playlist"
                    gradient="from-indigo-600 to-purple-700"
                    icon={<Heart className="size-6 fill-white text-white" />}
                    onClick={() => setView('liked')}
                  />
                  <LibraryCard
                    title="My downloads"
                    subtitle={saved.length ? `${saved.length} songs · offline` : 'Playlist'}
                    gradient="from-saffron/90 to-primary"
                    icon={<Download className="size-6 text-white" />}
                    onClick={() => setView('downloads')}
                  />
                </div>
              </div>
            )}

            {view === 'liked' && (
              <PlaylistView
                title="Liked Songs"
                subtitle="Playlist"
                description="Songs you react to with ❤️ or 🔥 appear here over time."
                tracks={[]}
                coverGradient="from-indigo-600/80 to-purple-700/70"
                coverIcon={<Heart className="size-16 fill-white text-white drop-shadow" />}
                emptyTitle="No liked songs yet"
                emptyDescription="Tap the heart or fire on any track while it plays. Your favourites will collect here."
                emptyAction={
                  <Button className="rounded-full" onClick={() => setView('home')}>
                    Discover music
                  </Button>
                }
                onRequireSignIn={requireSignIn}
              />
            )}

            {view === 'downloads' && (
              <DownloadsView onBrowse={() => setView('home')} onRequireSignIn={requireSignIn} />
            )}

            {view === 'playlist' && (
              <PlaylistView
                title="Selected playlist"
                tracks={[]}
                onRequireSignIn={requireSignIn}
                emptyTitle="Open a section from Home"
                emptyDescription="Tap a mood chip or a row of songs on the Home tab to open it as a full playlist."
                emptyAction={
                  <Button className="rounded-full" onClick={() => setView('home')}>
                    Go to Home
                  </Button>
                }
              />
            )}
          </div>
        </main>

        <div className="hidden w-[22rem] shrink-0 xl:block">
          <div className="sticky top-3 space-y-4">
            <NowPlaying />
          </div>
        </div>
      </div>

      <MobileNav view={view} onNavigate={setView} />
      <PlayerBar />
      <KeyboardShortcuts />
      <MantraChat online={online} />
      <SignInDialog open={signInOpen} onOpenChange={setSignInOpen} />
    </div>
  )
}

function LibraryCard({
  title,
  subtitle,
  gradient,
  icon,
  onClick,
}: {
  title: string
  subtitle: string
  gradient: string
  icon: React.ReactNode
  onClick: () => void
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex items-center gap-4 overflow-hidden rounded-lg bg-card text-left transition-colors hover:bg-accent"
    >
      <div className={`grid size-20 shrink-0 place-items-center bg-gradient-to-br ${gradient}`}>{icon}</div>
      <div className="min-w-0 pr-4">
        <p className="truncate font-semibold">{title}</p>
        <p className="truncate text-sm text-muted-foreground">{subtitle}</p>
      </div>
    </button>
  )
}
