<script lang="ts">
  import type { Snippet } from 'svelte'
  import type { HTMLAttributes } from 'svelte/elements'
  import type { Placement, VirtualElement } from '@floating-ui/dom'
  import { onDestroy, tick } from 'svelte'
  import { cn } from '../cn'
  import type { BlueniteProps, FloatingOptions } from '../types'
  import Dropdown from './Dropdown.svelte'
  import '../styles/ContextMenu.css'

  export type ContextMenuProps = Omit<HTMLAttributes<HTMLDivElement>, 'children'> &
    BlueniteProps & {
      open?: boolean
      trigger: Snippet
      children?: Snippet
      label?: string
      disabled?: boolean
      placement?: Placement
      floatingOptions?: FloatingOptions
      onOpenChange?: (open: boolean) => void
    }

  let {
    open = $bindable(false),
    trigger,
    children,
    label = 'Context menu',
    disabled = false,
    placement = 'bottom-start',
    floatingOptions = {},
    onOpenChange,
    id,
    class: _class,
    overrideClasses,
    ...rest
  }: ContextMenuProps = $props()

  let generatedId = $props.id()
  let contentId = $derived(id ?? `context-menu-${generatedId}`)
  let className = $derived(cn(_class, 'context-menu', { override: overrideClasses }))

  let triggerWrapper = $state<HTMLSpanElement | null>(null)
  let anchorNode = $state<HTMLElement | null>(null)
  let menuNode = $state<HTMLElement | null>(null)
  let point = $state({ x: 0, y: 0 })
  let previousFocus = $state<HTMLElement | null>(null)
  let activeIndex = $state(-1)

  let virtualAnchor: VirtualElement = $derived.by(() => {
    const { x, y } = point
    const rect = {
      x,
      y,
      left: x,
      top: y,
      right: x,
      bottom: y,
      width: 0,
      height: 0,
    }
    return {
      getBoundingClientRect: () => rect,
    }
  })

  let resolvedFloatingOptions = $derived({
    offsetDistance: 0,
    ...floatingOptions,
  })

  const managedAttributes = ['aria-haspopup', 'aria-expanded', 'aria-controls'] as const
  type ManagedAttribute = (typeof managedAttributes)[number]

  let originalAttributes: {
    node: HTMLElement
    values: Map<ManagedAttribute, string | null>
  } | null = null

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

  function getItems(node: HTMLElement | null = menuNode): HTMLElement[] {
    if (!node) return []
    return Array.from(
      node.querySelectorAll<HTMLElement>(
        '[role="menuitem"]:not([disabled]):not([aria-disabled="true"])',
      ),
    )
  }

  function focusItem(index: number, items = getItems()) {
    if (items.length === 0) return
    const nextIndex = ((index % items.length) + items.length) % items.length
    activeIndex = nextIndex
    items[nextIndex].focus()
  }

  function focusInitialItem() {
    const node = menuNode
    if (!node) return
    const items = getItems(node)
    if (items.length > 0) {
      focusItem(0, items)
    } else {
      activeIndex = -1
      node.focus()
    }
  }

  function openAt(x: number, y: number) {
    if (disabled) return
    point = { x, y }
    if (!open) {
      previousFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null
      open = true
      onOpenChange?.(true)
      return
    }
    tick().then(() => {
      if (open) focusInitialItem()
    })
  }

  function close(returnFocus = false) {
    if (!open) return
    const focusTarget = previousFocus
    open = false
    activeIndex = -1
    onOpenChange?.(false)
    if (returnFocus) {
      tick().then(() => {
        const candidate =
          focusTarget && focusTarget !== document.body && document.contains(focusTarget)
            ? focusTarget
            : anchorNode
        if (candidate && document.contains(candidate)) candidate.focus()
      })
    }
  }

  function handleDropdownClose() {
    activeIndex = -1
    onOpenChange?.(false)
  }

  function handleKeydown(event: KeyboardEvent) {
    if (!open) return
    if (event.key === 'Escape') {
      event.preventDefault()
      close(true)
      return
    }
    if (event.key === 'Tab') {
      close()
      return
    }

    const items = getItems()
    if (items.length === 0) return

    const focusedIndex = items.indexOf(document.activeElement as HTMLElement)
    const baseIndex = focusedIndex >= 0 ? focusedIndex : activeIndex

    switch (event.key) {
      case 'ArrowDown':
        event.preventDefault()
        focusItem(baseIndex >= 0 ? baseIndex + 1 : 0, items)
        break
      case 'ArrowUp':
        event.preventDefault()
        focusItem(baseIndex >= 0 ? baseIndex - 1 : items.length - 1, items)
        break
      case 'Home':
        event.preventDefault()
        focusItem(0, items)
        break
      case 'End':
        event.preventDefault()
        focusItem(items.length - 1, items)
        break
    }
  }

  function handleMenuClick(event: MouseEvent) {
    if (!open || !(event.target instanceof Element)) return
    const item = event.target.closest<HTMLElement>('[role="menuitem"]')
    if (!item || !menuNode?.contains(item)) return
    if (item.hasAttribute('disabled') || item.getAttribute('aria-disabled') === 'true') return
    close()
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

    setAttribute(anchor, 'aria-haspopup', 'menu')
    setAttribute(anchor, 'aria-expanded', String(open))
    setAttribute(anchor, 'aria-controls', open ? contentId : null)
  })

  $effect(() => {
    const wrapper = triggerWrapper
    if (!wrapper || disabled) return

    const handleContextMenu = (event: MouseEvent) => {
      event.preventDefault()
      openAt(event.clientX, event.clientY)
    }

    const handleTriggerKeydown = (event: KeyboardEvent) => {
      if (event.key !== 'ContextMenu' && !(event.shiftKey && event.key === 'F10')) return
      event.preventDefault()
      const target = event.target instanceof HTMLElement ? event.target : wrapper
      const rect = target.getBoundingClientRect()
      openAt(rect.left, rect.bottom)
    }

    wrapper.addEventListener('contextmenu', handleContextMenu)
    wrapper.addEventListener('keydown', handleTriggerKeydown)

    return () => {
      wrapper.removeEventListener('contextmenu', handleContextMenu)
      wrapper.removeEventListener('keydown', handleTriggerKeydown)
    }
  })

  $effect(() => {
    if (disabled) close()
  })

  $effect(() => {
    if (!open) {
      activeIndex = -1
      return
    }
    const node = menuNode
    if (!node) return

    let cancelled = false
    tick().then(() => {
      if (cancelled || !open || menuNode !== node) return
      focusInitialItem()
    })
    return () => {
      cancelled = true
    }
  })

  onDestroy(() => {
    restoreAttributes()
  })
</script>

<span class="context-menu-trigger" bind:this={triggerWrapper}>
  {@render trigger()}
</span>

<Dropdown
  bind:open
  bind:ref={menuNode}
  anchor={virtualAnchor}
  {placement}
  matchAnchorWidth={false}
  floatingOptions={resolvedFloatingOptions}
  class={className}
  id={contentId}
  role="menu"
  aria-label={label}
  tabindex={-1}
  onClose={handleDropdownClose}
  onkeydown={handleKeydown}
  onclick={handleMenuClick}
  {...rest}
>
  {@render children?.()}
</Dropdown>
