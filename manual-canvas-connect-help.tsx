import { Button } from "@/components/ui/button"
import { CanvasTokenTutorial } from "@/components/canvas/canvas-token-tutorial"
import {
  getCanvasOrigin,
  getCanvasProfileSettingsUrl,
  getNormalizedCanvasBaseUrlOrNull,
} from "@/lib/canvas/url"
import { ExternalLink, ShieldCheck } from "lucide-react"

interface ManualCanvasConnectHelpProps {
  canvasUrl: string
  showTutorial?: boolean
}

export function ManualCanvasConnectHelp({ canvasUrl, showTutorial = false }: ManualCanvasConnectHelpProps) {
  const canvasOrigin = getCanvasOrigin(canvasUrl)
  const canvasSettingsUrl = getCanvasProfileSettingsUrl(canvasUrl)
  const normalizedApiUrl = getNormalizedCanvasBaseUrlOrNull(canvasUrl)

  return (
    <div className="rounded-lg border border-border/70 bg-muted/25 p-4 space-y-4">
      <div className="flex items-start gap-3">
        <div className="mt-0.5 flex h-9 w-9 items-center justify-center rounded-full bg-accent/10 text-accent">
          <ShieldCheck className="h-4 w-4" />
        </div>
        <div className="space-y-1">
          <h4 className="text-sm font-semibold text-foreground">Canvas setup made simple</h4>
          <p className="text-sm text-muted-foreground">
            You only need 2 things: your normal Canvas homepage and a new token from Canvas settings.
          </p>
        </div>
      </div>

      <div className={showTutorial ? "grid gap-4 xl:grid-cols-[1.05fr_0.95fr] xl:items-start" : ""}>
        <div className="grid gap-3 sm:grid-cols-2">
          <div className="rounded-md border border-border/60 bg-background/80 p-3">
            <div className="flex items-center gap-2 text-sm font-medium text-foreground">
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-accent/10 text-xs text-accent">
                1
              </span>
              Paste your Canvas homepage
            </div>
            <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
              Paste the same website you already use to open Canvas, like{" "}
              <span className="font-mono text-foreground">https://school.instructure.com</span>.
            </p>
            <p className="mt-2 text-xs text-muted-foreground">
              Do not paste a course link, assignment link, or Google sign-in page.
            </p>
          </div>

          <div className="rounded-md border border-border/60 bg-background/80 p-3">
            <div className="flex items-center gap-2 text-sm font-medium text-foreground">
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-accent/10 text-xs text-accent">
                2
              </span>
              Make a new token in Canvas
            </div>
            <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
              In Canvas go to <span className="font-medium text-foreground">Account</span> then{" "}
              <span className="font-medium text-foreground">Settings</span>, scroll to{" "}
              <span className="font-medium text-foreground">Approved Integrations</span>, and click{" "}
              <span className="font-medium text-foreground">+ New Access Token</span>.
            </p>
            <p className="mt-2 text-xs text-muted-foreground">
              Copy that token and paste it here right away.
            </p>
          </div>
        </div>

        {showTutorial ? (
          <CanvasTokenTutorial
            canvasUrl={canvasUrl}
            title="Watch the quick token walkthrough"
            description="This short loop shows the same clicks students use to open Canvas settings, make a token, and paste it back here."
            className="h-full"
          />
        ) : null}
      </div>

      <div className="flex flex-wrap gap-2">
        {canvasOrigin ? (
          <Button asChild variant="outline" size="sm">
            <a href={canvasOrigin} target="_blank" rel="noreferrer">
              Open Canvas Home
              <ExternalLink className="ml-2 h-4 w-4" />
            </a>
          </Button>
        ) : null}
        {canvasSettingsUrl ? (
          <Button asChild variant="outline" size="sm">
            <a href={canvasSettingsUrl} target="_blank" rel="noreferrer">
              Open Canvas Settings
              <ExternalLink className="ml-2 h-4 w-4" />
            </a>
          </Button>
        ) : null}
      </div>

      <div className="rounded-md border border-border/60 bg-background/70 p-3 text-xs text-muted-foreground">
        <p>
          You do not need to type <span className="font-mono text-foreground">/api/v1</span>. We add that automatically.
        </p>
        {normalizedApiUrl ? (
          <p className="mt-1">
            We will verify the token against{" "}
            <span className="font-mono text-foreground">{normalizedApiUrl}</span>.
          </p>
        ) : (
          <p className="mt-1">Type your Canvas homepage first, then use the buttons above to jump straight to Canvas.</p>
        )}
      </div>
    </div>
  )
}
