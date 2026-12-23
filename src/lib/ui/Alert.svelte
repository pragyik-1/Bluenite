<script lang="ts">
  import type { Snippet } from 'svelte'
  import type { HTMLAttributes } from 'svelte/elements'
  import { cn } from '../cn'
  import type { BlueniteProps } from '../types'
  import '../styles/Alert.css'

  export type AlertVariant = 'primary' | 'secondary' | 'success' | 'danger' | 'warn' | 'info'

  export type AlertProps = Omit<HTMLAttributes<HTMLDivElement>, 'title' | 'children'> &
    BlueniteProps & {
      variant?: AlertVariant
      title?: string
      description?: string
      icon?: Snippet
      actions?: Snippet
      children?: Snippet
      dismissible?: boolean
      dismissLabel?: string
      onDismiss?: () => void
      class?: string
      style?: string
      role?: string
    }

  let {
    variant = 'info',
    title,
    description,
    icon,
    actions,
    children,
    dismissible = false,
    dismissLabel = 'Dismiss alert',
    onDismiss,
    class: _class,
    overrideClasses,
    style = '',
    role,
    ...rest
  }: AlertProps = $props()

  let dismissed = $state(false)
  let resolvedRole = $derived(
    role ?? (variant === 'danger' || variant === 'warn' ? 'alert' : 'status'),
  )
  let className = $derived(cn(_class, 'alert', `alert-${variant}`, { override: overrideClasses }))

  function dismiss() {
    dismissed = true
    onDismiss?.()
  }
</script>

{#if !dismissed}
  <div
    class={className}
    role={resolvedRole}
    aria-atomic="true"
    style={style || undefined}
    {...rest}
  >
    {#if icon}
      <div class="alert-icon-wrapper">
        {@render icon()}
      </div>
    {/if}

    <div class="alert-body">
      {#if title || description || children}
        <div class="alert-content">
          {#if title}
            <p class="alert-title">{title}</p>
          {/if}
          {#if description}
            <p class="alert-description">{description}</p>
          {/if}
          {#if children}
            <div class="alert-children">{@render children()}</div>
          {/if}
        </div>
      {/if}
      {#if actions}
        <div class="alert-actions">{@render actions()}</div>
      {/if}
    </div>

    {#if dismissible}
      <button type="button" class="alert-close" aria-label={dismissLabel} onclick={dismiss}>
        <svg
          width="16"
          height="16"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="2"
          aria-hidden="true"
        >
          <line x1="18" y1="6" x2="6" y2="18"></line>
          <line x1="6" y1="6" x2="18" y2="18"></line>
        </svg>
      </button>
    {/if}
  </div>
{/if}
