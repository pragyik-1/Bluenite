<script lang="ts">
  import type { Snippet } from 'svelte'
  import type { HTMLAttributes } from 'svelte/elements'
  import type { Placement, ReferenceElement } from '@floating-ui/dom'
  import { floatingAnchor } from '../utils.svelte'
  import { cn } from '../cn'
  import type { BlueniteProps, FloatingOptions } from '../types'
  import '../styles/Dropdown.css'
  import { fade } from 'svelte/transition'

  export type DropdownProps = HTMLAttributes<HTMLDivElement> &
    BlueniteProps & {
      open?: boolean
      anchor: ReferenceElement | null
      ref?: HTMLElement | null
      children?: Snippet
      placement?: Placement
      onClose?: () => void
      matchAnchorWidth?: boolean
      floatingOptions?: FloatingOptions
    }

  let {
    anchor,
    open = $bindable(false),
    ref = $bindable(null),
    children,
    placement = 'bottom',
    onClose = () => {},
    matchAnchorWidth = false,
    class: _class,
    floatingOptions = {},
    overrideClasses,
    ...rest
  }: DropdownProps = $props()

  let className = $derived(cn(_class, 'dropdown', { override: overrideClasses }))

  function close() {
    open = false
    onClose?.()
  }

  $effect(() => {
    if (!open) return

    const handlePointerDown = (event: PointerEvent) => {
      const path = event.composedPath()
      const clickedInsideDropdown = ref && path.includes(ref)
      const clickedInsideAnchor = anchor instanceof Node && path.includes(anchor)
      if (!clickedInsideDropdown && !clickedInsideAnchor) {
        close()
      }
    }
    document.addEventListener('pointerdown', handlePointerDown)
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown)
    }
  })
</script>

{#if open}
  <div
    class={className}
    bind:this={ref}
    use:floatingAnchor={{ anchorElement: anchor, placement, matchAnchorWidth, ...floatingOptions }}
    transition:fade={{ duration: 100 }}
    {...rest}
  >
    {@render children?.()}
  </div>
{/if}
