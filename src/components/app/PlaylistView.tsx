import { Download, ListMusic, Play, Shuffle, Trash2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { usePlayer } from '@/components/player/PlayerProvider'
import { useDownloads } from '@/components/player/DownloadsProvider'
import { useIdentity } from '@/components/IdentityProvider'
import { canDownload, formatTime, type Track } from '@/lib/tracks'
import { TrackListSkeleton, TrackRow } from './TrackRow'
import { cn } from '@/lib/utils'

interface PlaylistViewProps {
  title: string
  subtitle?: string
  description?: string
  tracks: Track[]
  coverGradient?: string
  coverIcon?: React.ReactNode
  loading?: boolean
  emptyTitle?: string
  emptyDescription?: string
  emptyAction?: React.ReactNode
  showDownloadAll?: boolean
  onRequireSignIn: () => void
  onRemoveTrack?: (id: string) => void
}

export function PlaylistView({
  title,
  subtitle = 'Playlist',
  description,
  tracks,
  coverGradient = 'from-saffron/50 to-primary/60',
  coverIcon,
  loading,
  emptyTitle = 'Nothing here yet',
  emptyDescription,
  emptyAction,
  showDownloadAll = false,
  onRequireSignIn,
  onRemoveTrack,
}: PlaylistViewProps) {
  const player = usePlayer()
  const downloads = useDownloads()
  const { user } = useIdentity()

  const totalDuration = tracks.reduce((sum, t) => sum + (t.duration || 0), 0)
  const downloadable = tracks.filter((t) => canDownload(t) && !downloads.isSaved(t.id))

  const playAll = () => {
    if (tracks.length) player.play(tracks[0], tracks)
  }

  const shufflePlay = () => {
    if (!tracks.length) return
    const shuffled = [...tracks].sort(() => Math.random() - 0.5)
    player.play(shuffled[0], shuffled)
  }

  const downloadAll = async () => {
    if (!user) {
      onRequireSignIn()
      return
    }
    for (const track of downloadable) {
      await downloads.download(track)
    }
  }

  return (
    <section className="space-y-0">
      {/* Header */}
      <div
        className={cn(
          'relative -mx-4 overflow-hidden rounded-t-2xl px-6 pt-8 pb-6 sm:-mx-6 sm:px-8',
          `bg-gradient-to-b ${coverGradient} to-transparent`,
        )}
      >
        <div className="flex flex-col gap-6 sm:flex-row sm:items-end">
          <div
            className={cn(
              'mx-auto flex size-40 shrink-0 items-center justify-center rounded-lg shadow-2xl sm:mx-0 sm:size-52',
              `bg-gradient-to-br ${coverGradient}`,
            )}
          >
            {coverIcon ?? <ListMusic className="size-16 text-white/90 drop-shadow" aria-hidden />}
          </div>

          <div className="min-w-0 flex-1 space-y-2 text-center sm:text-left">
            <p className="text-xs font-semibold uppercase tracking-wider text-white/80">{subtitle}</p>
            <h1 className="font-display text-4xl font-extrabold tracking-tight sm:text-5xl lg:text-6xl">
              {title}
            </h1>
            {description && <p className="max-w-xl text-sm text-white/80">{description}</p>}
            <p className="text-sm text-muted-foreground">
              {tracks.length > 0
                ? `${tracks.length} song${tracks.length === 1 ? '' : 's'}${totalDuration ? ` · about ${formatTime(totalDuration)}` : ''}`
                : 'Empty playlist'}
            </p>
          </div>
        </div>
      </div>

      {/* Action bar – always show when there are tracks */}
      {tracks.length > 0 && (
        <div className="flex flex-wrap items-center gap-3 px-1 py-5">
          <Button
            size="lg"
            className="size-14 rounded-full bg-primary p-0 text-primary-foreground shadow-lg transition-transform hover:scale-105 hover:bg-primary/90"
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

          {showDownloadAll && downloadable.length > 0 && (
            <Button
              variant="ghost"
              size="icon"
              className="size-10 rounded-full text-muted-foreground hover:text-saffron"
              onClick={() => void downloadAll()}
              aria-label={`Download ${downloadable.length} tracks for offline`}
              title={user ? `Download ${downloadable.length} free tracks` : 'Sign in to download'}
            >
              <Download className="size-5" />
            </Button>
          )}

          <div className="ml-auto hidden items-center gap-2 text-sm text-muted-foreground sm:flex">
            {showDownloadAll && downloadable.length > 0 ? (
              <>
                <Download className="size-4" />
                <span>{downloadable.length} free to keep</span>
              </>
            ) : tracks.every((t) => downloads.isSaved(t.id)) ? (
              <>
                <Download className="size-4 text-saffron" />
                <span>All on this device</span>
              </>
            ) : null}
          </div>
        </div>
      )}

      {loading && (
        <div className="pt-4">
          <TrackListSkeleton rows={6} />
        </div>
      )}

      {!loading && tracks.length === 0 && (
        <div className="rounded-2xl border border-dashed p-10 text-center">
          <ListMusic className="mx-auto size-12 text-muted-foreground" aria-hidden />
          <h2 className="mt-4 font-display text-xl font-bold">{emptyTitle}</h2>
          {emptyDescription && (
            <p className="mx-auto mt-2 max-w-sm text-sm text-muted-foreground">{emptyDescription}</p>
          )}
          {emptyAction && <div className="mt-6 flex flex-wrap justify-center gap-3">{emptyAction}</div>}
        </div>
      )}

      {!loading && tracks.length > 0 && (
        <div className="pt-1">
          <div className="mb-1 grid grid-cols-[auto_1fr_auto] items-center gap-3 border-b border-border/40 px-2 pb-2 text-xs font-medium uppercase tracking-wider text-muted-foreground sm:grid-cols-[2.5rem_1fr_1fr_4rem_auto]">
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
                  onRemoveTrack ? (
                    <Button
                      variant="ghost"
                      size="icon-sm"
                      aria-label={`Remove ${track.title}`}
                      onClick={() => onRemoveTrack(track.id)}
                    >
                      <Trash2 />
                    </Button>
                  ) : undefined
                }
              />
            ))}
          </ul>
        </div>
      )}
    </section>
  )
}
