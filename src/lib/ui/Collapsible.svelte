<script lang="ts">
  import type { Snippet } from 'svelte'
  import type { HTMLAttributes } from 'svelte/elements'
  import { cn } from '../cn'
  import type { BlueniteProps } from '../types'
  import '../styles/Collapsible.css'

  export type CollapsibleProps = Omit<HTMLAttributes<HTMLDivElement>, 'title' | 'children'> &
    BlueniteProps & {
      open?: boolean
      title?: string
      description?: string
      trigger?: Snippet
      triggerLabel?: string
      children?: Snippet
      disabled?: boolean
      onOpenChange?: (open: boolean) => void
      class?: string
      style?: string
    }

  let {
    open = $bindable(false),
    title,
    description,
    trigger,
    triggerLabel,
    children,
    disabled = false,
    onOpenChange,
    class: _class,
    overrideClasses,
    style = '',
    ...rest
  }: CollapsibleProps = $props()

  let generatedId = $props.id()
  let triggerId = `collapsible-trigger-${generatedId}`
  let contentId = `collapsible-content-${generatedId}`

  let className = $derived(
    cn(_class, 'collapsible', open ? 'open' : undefined, disabled ? 'disabled' : undefined, {
      override: overrideClasses,
    }),
  )

  let accessibleTriggerLabel = $derived.by(() => {
    if (triggerLabel) return triggerLabel
    if (trigger || title || description) return undefined
    return 'Toggle section'
  })

  function toggle() {
    if (disabled) return
    const next = !open
    open = next
    onOpenChange?.(next)
  }
</script>

<div class={className} style={style || undefined} {...rest}>
  <button
    id={triggerId}
    type="button"
    class="collapsible-trigger"
    aria-expanded={open}
    aria-controls={contentId}
    aria-label={accessibleTriggerLabel}
    {disabled}
    onclick={toggle}
  >
    <span class="collapsible-trigger-content">
      {#if trigger}
        {@render trigger()}
      {:else}
        {#if title}
          <span class="collapsible-title">{title}</span>
        {/if}
        {#if description}
          <span class="collapsible-description">{description}</span>
        {/if}
      {/if}
    </span>

    <svg
      class="collapsible-chevron"
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      stroke-width="2"
      stroke-linecap="round"
      stroke-linejoin="round"
      aria-hidden="true"
    >
      <polyline points="6 9 12 15 18 9"></polyline>
    </svg>
  </button>

  {#if open}
    <div
      id={contentId}
      class="collapsible-content"
      role="region"
      aria-labelledby={triggerId}
    >
      <div class="collapsible-inner">
        {@render children?.()}
      </div>
    </div>
  {/if}
</div>
