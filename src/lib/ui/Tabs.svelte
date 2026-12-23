<script lang="ts">
  import type { Snippet } from 'svelte'
  import type { HTMLAttributes } from 'svelte/elements'
  import { tick } from 'svelte'
  import { cn } from '../cn'
  import type { BlueniteProps } from '../types'
  import '../styles/Tabs.css'

  export type TabItem = {
    value: string
    label: string
    disabled?: boolean
  }

  export type TabsOrientation = 'horizontal' | 'vertical'

  export type TabsProps = Omit<HTMLAttributes<HTMLDivElement>, 'children'> &
    BlueniteProps & {
      items: TabItem[]
      value?: string
      label?: string
      orientation?: TabsOrientation
      children?: Snippet<[TabItem]>
      onValueChange?: (value: string) => void
      class?: string
      style?: string
    }

  let {
    items,
    value = $bindable(),
    label = 'Tabs',
    orientation = 'horizontal',
    children,
    onValueChange,
    class: _class,
    overrideClasses,
    style = '',
    ...rest
  }: TabsProps = $props()

  let validatedItems = $derived.by(() => {
    if (!Array.isArray(items) || items.length === 0) {
      throw new RangeError('Tabs: items must be a non-empty array')
    }

    const seen: string[] = []
    for (const item of items) {
      if (!item || typeof item.value !== 'string' || item.value.length === 0) {
        throw new RangeError('Tabs: each item must have a non-empty string value')
      }
      if (typeof item.label !== 'string' || item.label.length === 0) {
        throw new RangeError('Tabs: each item must have a non-empty string label')
      }
      if (seen.includes(item.value)) {
        throw new RangeError(`Tabs: duplicate item value "${item.value}"`)
      }
      seen.push(item.value)
    }

    return items
  })

  let generatedId = $props.id()
  let tablistNode = $state<HTMLDivElement | null>(null)

  let firstEnabled = $derived(validatedItems.find((item) => !item.disabled))
  let selectedValue = $derived.by(() => {
    const matching = validatedItems.find((item) => item.value === value && !item.disabled)
    return matching?.value ?? firstEnabled?.value
  })
  let activeItem = $derived(validatedItems.find((item) => item.value === selectedValue))
  let activeIndex = $derived(activeItem ? validatedItems.indexOf(activeItem) : -1)

  let className = $derived(
    cn(_class, 'tabs', orientation === 'vertical' ? 'tabs-vertical' : undefined, {
      override: overrideClasses,
    }),
  )

  $effect(() => {
    if (value !== selectedValue) value = selectedValue
  })

  function tabId(index: number) {
    return `tabs-tab-${generatedId}-${index}`
  }

  function panelId(index: number) {
    return `tabs-panel-${generatedId}-${index}`
  }

  function selectTab(item: TabItem) {
    if (item.disabled || item.value === selectedValue) return
    value = item.value
    onValueChange?.(item.value)
  }

  function findEnabledIndex(start: number, direction: 1 | -1) {
    for (let step = 1; step <= validatedItems.length; step++) {
      const index = (((start + direction * step) % validatedItems.length) + validatedItems.length) %
        validatedItems.length
      if (!validatedItems[index].disabled) return index
    }
    return -1
  }

  function firstEnabledIndex() {
    return validatedItems.findIndex((item) => !item.disabled)
  }

  function lastEnabledIndex() {
    for (let index = validatedItems.length - 1; index >= 0; index--) {
      if (!validatedItems[index].disabled) return index
    }
    return -1
  }

  async function focusTab(index: number) {
    const item = validatedItems[index]
    if (!item || item.disabled) return
    if (item.value !== selectedValue) {
      value = item.value
      onValueChange?.(item.value)
    }
    await tick()
    tablistNode?.querySelectorAll<HTMLButtonElement>('[role="tab"]')[index]?.focus()
  }

  function handleTabKeydown(event: KeyboardEvent, index: number) {
    const previousKey = orientation === 'vertical' ? 'ArrowUp' : 'ArrowLeft'
    const nextKey = orientation === 'vertical' ? 'ArrowDown' : 'ArrowRight'

    if (event.key === previousKey) {
      event.preventDefault()
      void focusTab(findEnabledIndex(index, -1))
    } else if (event.key === nextKey) {
      event.preventDefault()
      void focusTab(findEnabledIndex(index, 1))
    } else if (event.key === 'Home') {
      event.preventDefault()
      void focusTab(firstEnabledIndex())
    } else if (event.key === 'End') {
      event.preventDefault()
      void focusTab(lastEnabledIndex())
    }
  }
</script>

<div class={className} style={style || undefined} {...rest}>
  <div
    class="tabs-list"
    role="tablist"
    aria-label={label}
    aria-orientation={orientation}
    bind:this={tablistNode}
  >
    {#each validatedItems as item, index (item.value)}
      {@const selected = item.value === selectedValue}
      <button
        id={tabId(index)}
        type="button"
        class="tabs-tab"
        class:selected
        role="tab"
        aria-selected={selected}
        aria-controls={selected ? panelId(index) : undefined}
        tabindex={selected ? 0 : -1}
        disabled={item.disabled}
        onclick={() => selectTab(item)}
        onkeydown={(event) => handleTabKeydown(event, index)}
      >
        {item.label}
      </button>
    {/each}
  </div>

  {#if activeItem}
    <div
      id={panelId(activeIndex)}
      class="tabs-panel"
      role="tabpanel"
      aria-labelledby={tabId(activeIndex)}
      tabindex="0"
    >
      {@render children?.(activeItem)}
    </div>
  {/if}
</div>
