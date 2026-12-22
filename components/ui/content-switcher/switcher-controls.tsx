"use client"

import {
  useEffect,
  useEffectEvent,
  useId,
  useRef,
  useState,
  useSyncExternalStore,
  type KeyboardEvent,
  type ReactNode,
} from "react"
import { cn } from "@/lib/cn"
import { CSArrow } from "../icons"
import { CSButton } from "../primitives/button"
import styles from "./switcher.module.css"

export type SwitcherBehaviorProps = {
  defaultValue?: string
  value?: string
  onValueChange?: (value: string) => void
  direction?: "navigationStart" | "navigationEnd"
  ratio?: "5:6" | "1:1" | "6:5"
  /** Rotation is opt-in. Supply localized labels for the rotation control. */
  autoPlay?: {
    interval?: number
    playLabel: string
    pauseLabel: string
    showProgress?: boolean
  }
}

type SwitcherControlsProps = SwitcherBehaviorProps & {
  label: string
  items: readonly {
    value: string
    title: ReactNode
    details?: ReactNode
    panel: ReactNode
  }[]
}

const columnClasses = {
  navigationStart: {
    "5:6": "md:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]",
    "1:1": "md:grid-cols-2",
    "6:5": "md:grid-cols-[minmax(0,6fr)_minmax(0,5fr)]",
  },
  navigationEnd: {
    "5:6": "md:grid-cols-[minmax(0,6fr)_minmax(0,5fr)]",
    "1:1": "md:grid-cols-2",
    "6:5": "md:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]",
  },
}

// Match the layout's Tailwind md breakpoint. The initial markup uses the mobile orientation.
const desktopQuery = "(min-width: 48rem)"
const reducedMotionQuery = "(prefers-reduced-motion: reduce)"
const hasDesktopLayout = () => window.matchMedia(desktopQuery).matches
const hasReducedMotion = () => window.matchMedia(reducedMotionQuery).matches
const serverMobile = () => false
const serverReducedMotion = () => true

function subscribeToQuery(query: string, onChange: () => void) {
  const media = window.matchMedia(query)
  media.addEventListener("change", onChange)
  return () => media.removeEventListener("change", onChange)
}

const subscribeToLayout = (onChange: () => void) =>
  subscribeToQuery(desktopQuery, onChange)
const subscribeToMotion = (onChange: () => void) =>
  subscribeToQuery(reducedMotionQuery, onChange)

export function SwitcherControls({
  items,
  label,
  defaultValue,
  value,
  onValueChange,
  direction = "navigationStart",
  ratio = "5:6",
  autoPlay,
}: SwitcherControlsProps) {
  const id = useId()
  const tablist = useRef<HTMLDivElement>(null)
  const [selection, setSelection] = useState(defaultValue)
  const [focusedValue, setFocusedValue] = useState<string>()
  const [paused, setPaused] = useState(false)
  const [hovered, setHovered] = useState(false)
  const desktop = useSyncExternalStore(
    subscribeToLayout,
    hasDesktopLayout,
    serverMobile
  )
  const reducedMotion = useSyncExternalStore(
    subscribeToMotion,
    hasReducedMotion,
    serverReducedMotion
  )
  const activeIndex = Math.max(
    0,
    items.findIndex((item) => item.value === (value ?? selection))
  )
  const activeValue = items[activeIndex].value
  const focusValue = items.some((item) => item.value === focusedValue)
    ? focusedValue
    : activeValue
  const canRotate = Boolean(autoPlay) && items.length > 1
  const rotating = canRotate && !paused && !hovered && !reducedMotion
  const configuredInterval = autoPlay?.interval ?? 6000
  const interval =
    Number.isFinite(configuredInterval) && configuredInterval > 0
      ? configuredInterval
      : 6000
  const pauseOnFocus = canRotate ? () => setPaused(true) : undefined

  function select(nextValue: string) {
    if (nextValue === activeValue) return
    if (value === undefined) setSelection(nextValue)
    onValueChange?.(nextValue)
  }

  const advance = useEffectEvent(() => {
    if (!document.hidden) select(items[(activeIndex + 1) % items.length].value)
  })

  useEffect(() => {
    if (!rotating) return
    const timer = window.setInterval(advance, interval)
    return () => window.clearInterval(timer)
  }, [activeValue, interval, rotating])

  useEffect(() => {
    const list = tablist.current
    const active = list?.querySelector('[aria-selected="true"]')
    if (desktop || !list || !active) return

    const viewport = list.getBoundingClientRect()
    const card = active.getBoundingClientRect()
    if (card.left < viewport.left || card.right > viewport.right) {
      // Center in the rail using measured coordinates so this also works in RTL.
      list.scrollBy({
        left: (card.left + card.right - viewport.left - viewport.right) / 2,
      })
    }
  }, [activeValue, desktop])

  function moveFocus(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    const rtl = getComputedStyle(event.currentTarget).direction === "rtl"
    const previousKey = desktop ? "ArrowUp" : rtl ? "ArrowRight" : "ArrowLeft"
    const nextKey = desktop ? "ArrowDown" : rtl ? "ArrowLeft" : "ArrowRight"
    let next: number
    switch (event.key) {
      case previousKey:
        next = (index - 1 + items.length) % items.length
        break
      case nextKey:
        next = (index + 1) % items.length
        break
      case "Home":
        next = 0
        break
      case "End":
        next = items.length - 1
        break
      default:
        return
    }
    event.preventDefault()
    tablist.current
      ?.querySelectorAll<HTMLButtonElement>('[role="tab"]')
      [next]?.focus()
  }

  return (
    <div
      className={cn(
        "grid gap-4 md:gap-6 lg:gap-10",
        columnClasses[direction][ratio]
      )}
      onPointerEnter={
        canRotate
          ? (event) => {
              if (event.pointerType === "mouse") setHovered(true)
            }
          : undefined
      }
      onPointerLeave={canRotate ? () => setHovered(false) : undefined}
    >
      <div
        className={cn(
          "min-w-0",
          direction === "navigationEnd" && "md:col-start-2 md:row-start-1"
        )}
      >
        {canRotate && autoPlay && (
          <CSButton
            variant="outlined"
            size="sm"
            className="mb-2 border-line-strong! motion-reduce:hidden!"
            onClick={() => setPaused(!paused)}
          >
            {paused ? autoPlay.playLabel : autoPlay.pauseLabel}
          </CSButton>
        )}
        <div
          ref={tablist}
          role="tablist"
          aria-label={label}
          aria-orientation={desktop ? "vertical" : "horizontal"}
          className="-m-2 flex snap-x snap-proximity gap-2 overflow-x-auto p-2 md:flex-col md:overflow-visible"
          onFocusCapture={pauseOnFocus}
          onBlur={(event) => {
            if (!event.currentTarget.contains(event.relatedTarget))
              setFocusedValue(undefined)
          }}
        >
          {items.map((item, index) => {
            const selected = index === activeIndex
            return (
              <button
                key={item.value}
                type="button"
                role="tab"
                id={`${id}-tab-${index}`}
                aria-controls={`${id}-panel-${index}`}
                aria-selected={selected}
                tabIndex={item.value === focusValue ? 0 : -1}
                onFocus={() => setFocusedValue(item.value)}
                onKeyDown={(event) => moveFocus(event, index)}
                onClick={() => {
                  if (canRotate) setPaused(true)
                  select(item.value)
                }}
                className={cn(
                  "relative flex w-4/5 min-w-0 shrink-0 snap-center flex-col gap-2 rounded-md border px-4 py-3 text-start motion-safe:transition-colors motion-safe:ease-cs-out sm:w-1/2 md:w-full md:py-4",
                  selected
                    ? "border-brand bg-brand text-on-brand"
                    : "border-line bg-canvas text-fg hover:border-line-strong hover:bg-surface"
                )}
              >
                <span className="flex w-full items-start justify-between gap-2">
                  <span className="flex min-w-0 items-start gap-2 text-label-lg wrap-anywhere">
                    {item.title}
                  </span>
                  <span
                    aria-hidden="true"
                    className={cn(
                      "grid size-6 shrink-0 place-items-center rounded-full border",
                      selected
                        ? "border-canvas bg-canvas text-fg"
                        : "border-line-strong bg-surface text-fg"
                    )}
                  >
                    <span className="-rotate-45 rtl:rotate-45">
                      <CSArrow size={14} />
                    </span>
                  </span>
                </span>
                {item.details && (
                  <span className="grid gap-2 wrap-anywhere">
                    {item.details}
                  </span>
                )}
                {selected && rotating && autoPlay?.showProgress && (
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-4 bottom-0 h-0.5 overflow-hidden rounded-full bg-on-brand/30"
                  >
                    <span
                      className={cn(
                        "block h-full bg-on-brand",
                        styles.progress
                      )}
                      style={{ animationDuration: `${interval}ms` }}
                    />
                  </span>
                )}
              </button>
            )
          })}
        </div>
      </div>
      <div
        className={cn(
          "min-w-0",
          direction === "navigationEnd" && "md:col-start-1 md:row-start-1"
        )}
        onFocusCapture={pauseOnFocus}
      >
        {items.map((item, index) => (
          <div
            key={item.value}
            id={`${id}-panel-${index}`}
            role="tabpanel"
            aria-labelledby={`${id}-tab-${index}`}
            hidden={index !== activeIndex}
            tabIndex={0}
            className={cn("h-full rounded-card", styles.panel)}
          >
            {item.panel}
          </div>
        ))}
      </div>
    </div>
  )
}
