<script lang="ts">
  import type { Snippet } from 'svelte'
  import type { HTMLAttributes } from 'svelte/elements'
  import type { Placement } from '@floating-ui/dom'
  import { onDestroy, tick } from 'svelte'
  import { cn } from '../cn'
  import type { BlueniteProps, FloatingOptions } from '../types'
  import Dropdown from './Dropdown.svelte'
  import '../styles/Popover.css'

  export type PopoverInteraction = 'click' | 'hover'
  export type PopoverRole = 'dialog' | 'tooltip' | 'menu' | 'listbox'

  export type PopoverProps = Omit<HTMLAttributes<HTMLDivElement>, 'children' | 'role'> &
    BlueniteProps & {
      open?: boolean
      interaction?: PopoverInteraction
      role?: PopoverRole
      placement?: Placement
      label?: string
      disabled?: boolean
      floatingOptions?: FloatingOptions
      trigger: Snippet
      children?: Snippet
    }

  let {
    open = $bindable(false),
    interaction = 'click',
    role,
    placement,
    label,
    disabled = false,
    floatingOptions = {},
    trigger,
    children,
    id,
    class: _class,
    overrideClasses,
    ...rest
  }: PopoverProps = $props()

  let generatedId = $props.id()
  let contentId = $derived(id ?? `popover-content-${generatedId}`)
  let resolvedRole = $derived(role ?? (interaction === 'hover' ? 'tooltip' : 'dialog'))
  let resolvedPlacement = $derived(placement ?? (resolvedRole === 'tooltip' ? 'top' : 'bottom'))
  let className = $derived(
    cn(_class, 'popover', resolvedRole === 'tooltip' ? 'popover-tooltip' : undefined, {
      override: overrideClasses,
    }),
  )

  let triggerWrapper = $state<HTMLSpanElement | null>(null)
  let anchorNode = $state<HTMLElement | null>(null)
  let contentNode = $state<HTMLElement | null>(null)

  const managedAttributes = [
    'aria-expanded',
    'aria-controls',
    'aria-haspopup',
    'aria-describedby',
  ] as const
  type ManagedAttribute = (typeof managedAttributes)[number]

  let originalAttributes: {
    node: HTMLElement
    values: Map<ManagedAttribute, string | null>
  } | null = null

  const ariaHasPopup: Record<PopoverRole, string | undefined> = {
    dialog: 'dialog',
    menu: 'menu',
    listbox: 'listbox',
    tooltip: undefined,
  }

  function openPopover() {
    if (disabled || open) return
    open = true
  }

  function closePopover(returnFocus = false) {
    if (!open) return
    open = false
    if (returnFocus) {
      tick().then(() => anchorNode?.focus())
    }
  }

  function toggle() {
    if (disabled) return
    if (open) {
      closePopover()
    } else {
      openPopover()
    }
  }

  function setAttribute(node: HTMLElement, name: ManagedAttribute, value: string | null) {
    if (value === null) {
      node.removeAttribute(name)
    } else {
      node.setAttribute(name, value)
    }
  }

  function restoreAttributes() {
    if (!originalAttributes) return
    for (const [name, value] of originalAttributes.values) {
      setAttribute(originalAttributes.node, name, value)
    }
  }

  $effect(() => {
    const wrapper = triggerWrapper
    if (!wrapper) return
    anchorNode = wrapper.firstElementChild instanceof HTMLElement ? wrapper.firstElementChild : null
  })

  $effect(() => {
    const anchor = anchorNode
    if (!anchor) return

    if (!originalAttributes || originalAttributes.node !== anchor) {
      originalAttributes = {
        node: anchor,
        values: new Map(managedAttributes.map((name) => [name, anchor.getAttribute(name)])),
      }
    }

    if (disabled) {
      restoreAttributes()
      return
    }

    const isTooltip = resolvedRole === 'tooltip'
    setAttribute(anchor, 'aria-expanded', isTooltip ? null : String(open))
    setAttribute(anchor, 'aria-controls', !isTooltip && open ? contentId : null)
    setAttribute(anchor, 'aria-haspopup', isTooltip ? null : (ariaHasPopup[resolvedRole] ?? null))
    setAttribute(anchor, 'aria-describedby', isTooltip && open ? contentId : null)
  })

  $effect(() => {
    if (disabled) closePopover()
  })

  $effect(() => {
    const anchor = anchorNode
    if (!anchor || disabled) return

    const mode = interaction

    const handleClick = () => {
      if (mode === 'click') toggle()
    }

    const handleKeydown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && open) {
        event.preventDefault()
        closePopover(true)
        return
      }
      if (mode === 'click' && event.key === 'ArrowDown') {
        event.preventDefault()
        openPopover()
      }
    }

    const handleMouseEnter = () => {
      if (mode === 'hover') openPopover()
    }

    const handleMouseLeave = (event: MouseEvent) => {
      if (mode !== 'hover') return
      const related = event.relatedTarget
      if (related instanceof Node && contentNode?.contains(related)) return
      closePopover()
    }

    const handleFocusIn = () => {
      if (mode === 'hover') openPopover()
    }

    const handleFocusOut = (event: FocusEvent) => {
      if (mode !== 'hover') return
      const related = event.relatedTarget
      if (related instanceof Node && contentNode?.contains(related)) return
      closePopover()
    }

    anchor.addEventListener('click', handleClick)
    anchor.addEventListener('keydown', handleKeydown)
    if (mode === 'hover') {
      anchor.addEventListener('mouseenter', handleMouseEnter)
      anchor.addEventListener('mouseleave', handleMouseLeave)
      anchor.addEventListener('focusin', handleFocusIn)
      anchor.addEventListener('focusout', handleFocusOut)
    }

    return () => {
      anchor.removeEventListener('click', handleClick)
      anchor.removeEventListener('keydown', handleKeydown)
      anchor.removeEventListener('mouseenter', handleMouseEnter)
      anchor.removeEventListener('mouseleave', handleMouseLeave)
      anchor.removeEventListener('focusin', handleFocusIn)
      anchor.removeEventListener('focusout', handleFocusOut)
    }
  })

  $effect(() => {
    const node = contentNode
    if (!node) return

    const mode = interaction
    const role = resolvedRole

    const handleKeydown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && open) {
        event.preventDefault()
        closePopover(true)
      }
    }

    const handleMouseLeave = (event: MouseEvent) => {
      if (mode !== 'hover') return
      const related = event.relatedTarget
      if (related instanceof Node && anchorNode?.contains(related)) return
      closePopover()
    }

    const handleFocusOut = (event: FocusEvent) => {
      if (mode !== 'hover') return
      const related = event.relatedTarget
      if (related instanceof Node && anchorNode?.contains(related)) return
      closePopover()
    }

    if (mode === 'hover') {
      node.addEventListener('mouseleave', handleMouseLeave)
      node.addEventListener('focusout', handleFocusOut)
    }
    if (role !== 'tooltip') {
      node.addEventListener('keydown', handleKeydown)
    }

    return () => {
      node.removeEventListener('mouseleave', handleMouseLeave)
      node.removeEventListener('focusout', handleFocusOut)
      node.removeEventListener('keydown', handleKeydown)
    }
  })

  $effect(() => {
    if (!open) return
    if (interaction !== 'click' || resolvedRole !== 'dialog') return

    tick().then(() => {
      if (!open || !contentNode) return
      const focusable = contentNode.querySelector<HTMLElement>(
        'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])',
      )
      ;(focusable ?? contentNode).focus()
    })
  })

  onDestroy(() => {
    restoreAttributes()
  })
</script>

<span class="popover-trigger" bind:this={triggerWrapper}>
  {@render trigger()}
</span>

<Dropdown
  bind:open
  bind:ref={contentNode}
  anchor={anchorNode}
  placement={resolvedPlacement}
  {floatingOptions}
  class={className}
  id={contentId}
  role={resolvedRole}
  aria-label={label}
  tabindex={resolvedRole === 'dialog' ? -1 : undefined}
  {...rest}
>
  {#if resolvedRole === 'tooltip'}
    <span class="popover-arrow" aria-hidden="true"></span>
  {/if}
  {@render children?.()}
</Dropdown>
