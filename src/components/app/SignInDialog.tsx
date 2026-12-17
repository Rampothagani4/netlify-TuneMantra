import { useEffect, useState, type FormEvent } from 'react'
import { toast } from 'sonner'
import { getSettings, login, oauthLogin, signup } from '@netlify/identity'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { cn } from '@/lib/utils'

function GoogleMark() {
  return (
    <svg viewBox="0 0 24 24" className="size-5" aria-hidden>
      <path
        fill="#EA4335"
        d="M12 10.2v3.9h5.5c-.2 1.3-1.6 3.8-5.5 3.8-3.3 0-6-2.7-6-6.1s2.7-6.1 6-6.1c1.9 0 3.1.8 3.8 1.5l2.6-2.5C16.8 3.2 14.6 2.2 12 2.2 6.6 2.2 2.2 6.6 2.2 12s4.4 9.8 9.8 9.8c5.7 0 9.4-4 9.4-9.6 0-.6-.1-1.1-.2-1.6H12z"
      />
    </svg>
  )
}

export function SignInDialog({ open, onOpenChange }: { open: boolean; onOpenChange: (open: boolean) => void }) {
  const [mode, setMode] = useState<'choose' | 'login' | 'signup'>('choose')
  const [pending, setPending] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [googleEnabled, setGoogleEnabled] = useState(false)

  useEffect(() => {
    if (!open) return
    setMode('choose')
    setError(null)
    getSettings()
      .then((settings) => setGoogleEnabled(Boolean(settings.providers?.google)))
      .catch(() => setGoogleEnabled(false))
  }, [open])

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (pending) return
    const fields = new FormData(event.currentTarget)
    const email = String(fields.get('email'))
    const password = String(fields.get('password'))
    setPending(true)
    setError(null)
    try {
      if (mode === 'signup') {
        const user = await signup(email, password, { full_name: String(fields.get('name') ?? '') })
        if (!user.confirmedAt) {
          toast.success('Check your inbox to confirm your email, then sign in.')
          setMode('login')
          return
        }
      } else {
        await login(email, password)
      }
      toast.success('Signed in. Downloads are unlocked.')
      onOpenChange(false)
    } catch {
      setError(
        mode === 'signup'
          ? "We couldn't create that account. It may already exist."
          : "We couldn't sign you in. Check your email and password.",
      )
    } finally {
      setPending(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        className={cn(
          'gap-0 overflow-hidden border-0 bg-zinc-950 p-0 text-white sm:max-w-[420px]',
          '[&>button]:text-white/70 [&>button]:hover:text-white',
        )}
      >
        <div className="flex flex-col items-center px-8 pt-10 pb-8">
          <div className="mb-6 grid size-12 place-items-center rounded-full bg-white/10">
            <svg viewBox="0 0 24 24" className="size-7 text-white" fill="currentColor" aria-hidden>
              <path d="M12 0C5.4 0 0 5.4 0 12s5.4 12 12 12 12-5.4 12-12S18.66 0 12 0zm5.521 17.34c-.24.359-.66.48-1.021.24-2.82-1.74-6.36-2.101-10.561-1.141-.418.122-.779-.179-.899-.539-.12-.421.18-.78.54-.9 4.56-1.021 8.52-.6 11.64 1.32.42.18.479.659.301 1.02zm1.44-3.3c-.301.42-.841.6-1.262.3-3.239-1.98-8.159-2.58-11.939-1.38-.479.12-1.02-.12-1.14-.6-.12-.48.12-1.021.6-1.141C9.6 9.9 15 10.561 18.72 12.84c.361.181.54.78.241 1.2zm.12-3.36C15.24 8.4 8.82 8.16 5.16 9.301c-.6.179-1.2-.181-1.38-.721-.18-.601.18-1.2.72-1.381 4.26-1.26 11.28-1.02 15.721 1.621.539.3.719 1.02.419 1.56-.299.421-1.02.599-1.559.3z" />
            </svg>
          </div>

          <DialogHeader className="space-y-2 text-center">
            <DialogTitle className="font-display text-3xl font-bold tracking-tight text-white">
              Welcome back
            </DialogTitle>
            <DialogDescription className="text-sm text-zinc-400">
              Sign in to download free tracks and keep them forever on this device.
            </DialogDescription>
          </DialogHeader>

          <div className="mt-8 w-full space-y-3">
            {mode === 'choose' ? (
              <>
                {googleEnabled && (
                  <Button
                    size="lg"
                    variant="outline"
                    className="h-12 w-full rounded-full border-zinc-700 bg-transparent text-white hover:bg-zinc-900 hover:text-white"
                    onClick={() => oauthLogin('google')}
                  >
                    <GoogleMark />
                    Continue with Google
                  </Button>
                )}

                <Button
                  size="lg"
                  variant="outline"
                  className="h-12 w-full rounded-full border-zinc-700 bg-transparent text-white hover:bg-zinc-900 hover:text-white"
                  onClick={() => setMode('login')}
                >
                  Continue with email
                </Button>

                <div className="relative my-4">
                  <div className="absolute inset-0 flex items-center">
                    <span className="w-full border-t border-zinc-800" />
                  </div>
                  <div className="relative flex justify-center text-xs uppercase">
                    <span className="bg-zinc-950 px-3 text-zinc-500">or</span>
                  </div>
                </div>

                <Button
                  size="lg"
                  className="h-12 w-full rounded-full bg-emerald-500 font-semibold text-black hover:bg-emerald-400"
                  onClick={() => setMode('signup')}
                >
                  Sign up free
                </Button>

                <p className="pt-4 text-center text-xs text-zinc-500">
                  By continuing you agree that downloads are stored only on this device.
                </p>
              </>
            ) : (
              <form onSubmit={submit} className="space-y-4">
                <fieldset disabled={pending} className="space-y-3">
                  {mode === 'signup' && (
                    <div className="space-y-1.5">
                      <Label htmlFor="tm-name" className="text-zinc-300">
                        Name
                      </Label>
                      <Input
                        id="tm-name"
                        name="name"
                        autoComplete="name"
                        className="h-11 rounded-md border-zinc-700 bg-zinc-900 text-white placeholder:text-zinc-500"
                      />
                    </div>
                  )}
                  <div className="space-y-1.5">
                    <Label htmlFor="tm-email" className="text-zinc-300">
                      Email
                    </Label>
                    <Input
                      id="tm-email"
                      name="email"
                      type="email"
                      autoComplete="email"
                      required
                      className="h-11 rounded-md border-zinc-700 bg-zinc-900 text-white placeholder:text-zinc-500"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="tm-password" className="text-zinc-300">
                      Password
                    </Label>
                    <Input
                      id="tm-password"
                      name="password"
                      type="password"
                      minLength={mode === 'signup' ? 8 : undefined}
                      autoComplete={mode === 'signup' ? 'new-password' : 'current-password'}
                      required
                      className="h-11 rounded-md border-zinc-700 bg-zinc-900 text-white placeholder:text-zinc-500"
                    />
                  </div>
                  {error && (
                    <p role="alert" className="text-sm text-red-400">
                      {error}
                    </p>
                  )}
                  <Button
                    type="submit"
                    size="lg"
                    className="h-12 w-full rounded-full bg-emerald-500 font-semibold text-black hover:bg-emerald-400"
                  >
                    {pending ? 'One moment…' : mode === 'signup' ? 'Create account' : 'Log in'}
                  </Button>
                </fieldset>

                <p className="text-center text-sm text-zinc-400">
                  {mode === 'signup' ? 'Already have an account?' : 'New to TuneMantra?'}{' '}
                  <button
                    type="button"
                    className="font-medium text-white underline-offset-4 hover:underline"
                    onClick={() => setMode(mode === 'signup' ? 'login' : 'signup')}
                  >
                    {mode === 'signup' ? 'Log in' : 'Sign up free'}
                  </button>
                </p>

                <button
                  type="button"
                  className="w-full text-center text-sm text-zinc-500 hover:text-zinc-300"
                  onClick={() => setMode('choose')}
                >
                  ← Back to options
                </button>
              </form>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
