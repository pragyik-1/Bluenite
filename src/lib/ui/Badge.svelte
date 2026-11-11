<script lang="ts">
  import type { Snippet } from 'svelte'
  import type { HTMLAttributes } from 'svelte/elements'
  import { cn } from '../cn'
  import type { BlueniteProps } from '../types'
  import '../styles/Badge.css'

  export type BadgeVariant =
    | 'primary'
    | 'secondary'
    | 'success'
    | 'danger'
    | 'warn'
    | 'info'
    | 'neutral'

  export type BadgeProps = HTMLAttributes<HTMLSpanElement> &
    BlueniteProps & {
      variant?: BadgeVariant
      size?: 'sm' | 'md'
      dot?: boolean
      icon?: Snippet
      children?: Snippet
    }

  let {
    variant = 'primary',
    size = 'md',
    dot = false,
    icon,
    children,
    class: _class,
    overrideClasses,
    ...rest
  }: BadgeProps = $props()

  let className = $derived(
    cn(
      overrideClasses,
      _class,
      'badge',
      `badge-${variant}`,
      `badge-${size}`,
      dot ? 'badge-dot-mode' : undefined
    )
  )
</script>

<span class={className} {...rest}>
  {#if dot}
    <span class="badge-dot-indicator"></span>
  {:else if icon}
    <span class="badge-icon">{@render icon()}</span>
  {/if}
  {#if children}
    <span class="badge-label">{@render children()}</span>
  {/if}
</span>