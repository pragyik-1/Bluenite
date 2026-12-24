import type { ActionReturn } from 'svelte/action'
import { tick } from 'svelte'
import {
  computePosition,
  flip,
  shift,
  offset,
  autoUpdate,
  size,
  type Placement,
  type ReferenceElement,
} from '@floating-ui/dom'
import type { FloatingOptions } from './types'

const FOCUSABLE_SELECTOR =
  'a[href], button:not([disabled]), textarea:not([disabled]), input:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])'

export type DialogBehaviorOptions = {
  onClose: () => void
  closeOnBackdropClick?: boolean
  closeOnInsideClick?: boolean
}

export function dialogBehavior(
  node: HTMLDialogElement,
  options: DialogBehaviorOptions,
): ActionReturn<DialogBehaviorOptions> {
  let current = options
  let previousFocus: HTMLElement | null = null
  let previousOverflow = ''
  let destroyed = false

  function getFocusable(): HTMLElement[] {
    return Array.from(node.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR))
  }

  function focusFirst() {
    const focusable = getFocusable()
    if (focusable.length > 0) {
      focusable[0].focus()
    } else {
      node.focus()
    }
  }

  function handleKeydown(event: KeyboardEvent) {
    if (event.key === 'Escape') {
      event.preventDefault()
      current.onClose()
      return
    }
    if (event.key !== 'Tab') return

    const focusable = getFocusable()
    if (focusable.length === 0) {
      event.preventDefault()
      return
    }

    const first = focusable[0]
    const last = focusable[focusable.length - 1]
    const active = document.activeElement

    if (event.shiftKey) {
      if (active === first || !node.contains(active)) {
        event.preventDefault()
        last.focus()
      }
    } else if (active === last || !node.contains(active)) {
      event.preventDefault()
      first.focus()
    }
  }

  function handleClick(event: MouseEvent) {
    if (current.closeOnInsideClick || (event.target === node && current.closeOnBackdropClick)) {
      current.onClose()
    }
  }

  function handleBackdropClick(event: MouseEvent) {
    if (event.target === backdrop && current.closeOnBackdropClick) {
      current.onClose()
    }
  }

  const backdrop = node.parentElement
  previousFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null
  previousOverflow = document.body.style.overflow
  document.body.style.overflow = 'hidden'

  node.addEventListener('keydown', handleKeydown)
  node.addEventListener('click', handleClick)
  backdrop?.addEventListener('click', handleBackdropClick)

  if (node.isConnected && !node.open) {
    if (typeof node.showModal === 'function') {
      node.showModal()
    } else {
      node.setAttribute('open', '')
    }
  }
  tick().then(() => {
    if (!destroyed) focusFirst()
  })

  return {
    update(next) {
      current = next
    },
    destroy() {
      destroyed = true
      node.removeEventListener('keydown', handleKeydown)
      node.removeEventListener('click', handleClick)
      backdrop?.removeEventListener('click', handleBackdropClick)
      if (node.open) {
        if (typeof node.close === 'function') {
          node.close()
        } else {
          node.removeAttribute('open')
        }
      }
      document.body.style.overflow = previousOverflow
      if (previousFocus && document.contains(previousFocus)) {
        previousFocus.focus()
      }
    },
  }
}

export function clickOutside(node: HTMLElement, handler: (e?: Event) => void): ActionReturn {
  const handleClick = (event: MouseEvent): void => {
    if (node && !node.contains(event.target as Node)) {
      handler()
    }
  }

  document.addEventListener('click', handleClick, true)

  return {
    destroy() {
      document.removeEventListener('click', handleClick, true)
    },
  }
}

export type AnchorOptions = FloatingOptions & {
  anchorElement: ReferenceElement | null
  placement?: Placement
  matchAnchorWidth?: boolean
}

export function floatingAnchor(
  node: HTMLElement,
  options: AnchorOptions,
): ActionReturn<AnchorOptions> {
  let cleanup: (() => void) | null = null

  function buildMiddleware() {
    const middleware = [
      offset(options.offsetDistance ?? 8),
      flip({
        padding: options.flipPadding ?? 0,
        fallbackPlacements: options.flipFallbackPlacements,
      }),
      shift({
        padding: options.shiftPadding ?? 8,
        crossAxis: options.shiftCrossAxis ?? true,
      }),
    ]

    if (options.matchAnchorWidth !== false) {
      middleware.push(
        size({
          padding: options.sizePadding ?? 0,
          apply({ rects, availableWidth }) {
            Object.assign(node.style, {
              width: `${Math.min(rects.reference.width, availableWidth)}px`,
              boxSizing: 'border-box',
            })
          },
        }),
      )
    }

    return middleware
  }

  function updatePosition() {
    if (!options.anchorElement || !node) return

    computePosition(options.anchorElement, node, {
      placement: options.placement ?? 'bottom-start',
      strategy: options.strategy ?? 'absolute',
      middleware: buildMiddleware(),
    }).then(({ x, y, strategy, placement }) => {
      Object.assign(node.style, {
        left: `${x}px`,
        top: `${y}px`,
        position: strategy,
      })
      node.dataset.placement = placement
    })
  }

  function setup() {
    if (cleanup) cleanup()
    if (options.anchorElement) {
      cleanup = autoUpdate(options.anchorElement, node, updatePosition)
    }
  }

  setup()

  return {
    update(newOptions) {
      options = newOptions
      setup()
    },
    destroy() {
      if (cleanup) cleanup()
    },
  }
}
