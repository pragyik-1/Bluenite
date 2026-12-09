<script lang="ts">
  import Card, { type CardProps } from './Card.svelte'
  import { cn } from '../cn'
  import { dialogBehavior } from '../utils.svelte'
  import '../styles/Drawer.css'
  import { fade, fly } from 'svelte/transition'
  import { cubicIn, cubicOut } from 'svelte/easing'

  export type DrawerSide = 'left' | 'right' | 'top' | 'bottom'
  export type DrawerSize = 'sm' | 'md' | 'lg'

  export type DrawerProps = CardProps & {
    open?: boolean
    onClose?: () => void
    side?: DrawerSide
    size?: DrawerSize
    label?: string
    closeOnInsideClick?: boolean
    closeOnBackdropClick?: boolean
  }

  let {
    open = $bindable(false),
    onClose = () => (open = false),
    side = 'right',
    size = 'md',
    label,
    title,
    closeOnInsideClick = false,
    closeOnBackdropClick = true,
    ...cardProps
  }: DrawerProps = $props()

  let dialogClassName = $derived(cn('drawer', `drawer-${side}`, `drawer-${size}`))

  const offsets = {
    left: { x: '-100%', y: 0 },
    right: { x: '100%', y: 0 },
    top: { x: 0, y: '-100%' },
    bottom: { x: 0, y: '100%' },
  }

  let enterFly = $derived({
    ...offsets[side],
    duration: 280,
    easing: cubicOut,
    opacity: 1,
  })

  let exitFly = $derived({
    ...offsets[side],
    duration: 200,
    easing: cubicIn,
    opacity: 1,
  })
</script>

{#if open}
  <div
    class="drawer-backdrop"
    in:fade={{ duration: 200, easing: cubicOut }}
    out:fade={{ duration: 160, delay: 40, easing: cubicIn }}
    role="presentation"
  >
    <dialog
      class={dialogClassName}
      use:dialogBehavior={{ onClose, closeOnBackdropClick, closeOnInsideClick }}
      aria-modal="true"
      aria-label={label ?? title}
      in:fly={enterFly}
      out:fly={exitFly}
    >
      <Card {title} {...cardProps} />
    </dialog>
  </div>
{/if}