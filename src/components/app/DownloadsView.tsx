import { Download, HardDriveDownload, ListMusic, Play, Shuffle, Trash2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useDownloads } from '@/components/player/DownloadsProvider'
import { usePlayer } from '@/components/player/PlayerProvider'
import { useIdentity } from '@/components/IdentityProvider'
import { TrackListSkeleton, TrackRow } from './TrackRow'
import { formatTime } from '@/lib/tracks'
import { cn } from '@/lib/utils'

export function DownloadsView({ onBrowse, onRequireSignIn }: { onBrowse: () => void; onRequireSignIn: () => void }) {
  const { saved, ready, remove } = useDownloads()
  const { user } = useIdentity()
  const player = usePlayer()
  const tracks = saved.map((s) => s.track)
  const totalMb = saved.reduce((sum, s) => sum + s.blob.size, 0) / 1024 / 1024
  const totalDuration = tracks.reduce((sum, t) => sum + (t.duration || 0), 0)

  const playAll = () => {
    if (tracks.length) player.play(tracks[0], tracks)
  }

  const shufflePlay = () => {
    if (!tracks.length) return
    const shuffled = [...tracks].sort(() => Math.random() - 0.5)
    player.play(shuffled[0], shuffled)
  }

  return (
    <section className="space-y-0">
      {/* Spotify-style playlist header */}
      <div
        className={cn(
          'relative -mx-4 overflow-hidden rounded-t-2xl px-6 pt-8 pb-6 sm:-mx-6 sm:px-8',
          'bg-gradient-to-b from-saffron/25 via-primary/15 to-transparent',
        )}
      >
        <div className="flex flex-col gap-6 sm:flex-row sm:items-end">
          {/* Cover art placeholder */}
          <div className="mx-auto flex size-40 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-saffron/40 to-primary/50 shadow-2xl sm:mx-0 sm:size-52">
            <HardDriveDownload className="size-16 text-white/90 drop-shadow" aria-hidden />
          </div>

          <div className="min-w-0 flex-1 space-y-2 text-center sm:text-left">
            <p className="text-xs font-semibold uppercase tracking-wider text-white/80">Playlist</p>
            <h1 className="font-display text-4xl font-extrabold tracking-tight sm:text-5xl lg:text-6xl">
              My downloads
            </h1>
            <p className="text-sm text-muted-foreground">
              {saved.length
                ? `${saved.length} song${saved.length === 1 ? '' : 's'} · ${totalMb.toFixed(1)} MB · about ${formatTime(totalDuration)} · plays offline`
                : 'Tracks you save live on this device and play without internet.'}
            </p>
            {user && (
              <p className="text-xs text-muted-foreground">
                Signed in as {user.name || user.email}
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Action buttons – always visible when there are tracks */}
      {tracks.length > 0 && (
        <div className="flex flex-wrap items-center gap-3 px-1 py-5">
          <Button
            size="lg"
            className="size-14 rounded-full bg-primary p-0 text-primary-foreground shadow-lg hover:scale-105 hover:bg-primary/90"
            onClick={playAll}
            aria-label="Play all"
          >
            <Play className="size-6 fill-current" />
          </Button>

          <Button
            variant="ghost"
            size="icon"
            className="size-10 rounded-full text-muted-foreground hover:text-foreground"
            onClick={shufflePlay}
            aria-label="Shuffle play"
          >
            <Shuffle className="size-5" />
          </Button>

          <Button
            variant="ghost"
            size="icon"
            className="size-10 rounded-full text-muted-foreground hover:text-foreground"
            onClick={playAll}
            aria-label="Play in order"
          >
            <ListMusic className="size-5" />
          </Button>

          <div className="ml-auto flex items-center gap-2 text-sm text-muted-foreground">
            <Download className="size-4" />
            <span>All tracks already on this device</span>
          </div>
        </div>
      )}

      {!ready && (
        <div className="pt-4">
          <TrackListSkeleton rows={5} />
        </div>
      )}

      {ready && !saved.length && (
        <div className="rounded-2xl border border-dashed p-10 text-center">
          <HardDriveDownload className="mx-auto size-12 text-saffron" aria-hidden />
          <h2 className="mt-4 font-display text-xl font-bold">Nothing saved yet</h2>
          <p className="mx-auto mt-2 max-w-sm text-sm text-muted-foreground">
            Look for the download button on tracks under “Free to keep”. They’re Creative Commons, so you can
            keep them forever.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Button onClick={onBrowse} className="rounded-full">
              Browse free music
            </Button>
            {!user && (
              <Button variant="outline" onClick={onRequireSignIn} className="rounded-full">
                Sign in
              </Button>
            )}
          </div>
        </div>
      )}

      {ready && saved.length > 0 && (
        <div className="pt-2">
          {/* Column headers like Spotify */}
          <div className="mb-1 grid grid-cols-[auto_1fr_auto_auto] items-center gap-3 border-b border-border/50 px-2 pb-2 text-xs font-medium uppercase tracking-wider text-muted-foreground sm:grid-cols-[2.5rem_1fr_1fr_4rem_auto]">
            <span className="hidden text-center sm:block">#</span>
            <span>Title</span>
            <span className="hidden sm:block">Artist</span>
            <span className="hidden text-right sm:block">Time</span>
            <span className="w-10" />
          </div>

          <ul className="space-y-0.5">
            {tracks.map((track, i) => (
              <TrackRow
                key={track.id}
                track={track}
                list={tracks}
                position={i + 1}
                onRequireSignIn={onRequireSignIn}
                trailing={
                  <Button
                    variant="ghost"
                    size="icon-sm"
                    aria-label={`Remove ${track.title} from this device`}
                    onClick={() => void remove(track.id)}
                  >
                    <Trash2 />
                  </Button>
                }
              />
            ))}
          </ul>
        </div>
      )}
    </section>
  )
}
