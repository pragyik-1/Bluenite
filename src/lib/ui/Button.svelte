<script lang="ts">
  import type { Snippet } from 'svelte'
  import type { HTMLButtonAttributes } from 'svelte/elements'
  import { cn } from '../cn'
  import type { BlueniteProps } from '../types'
  import '../styles/Button.css'

  export type ButtonProps = Omit<HTMLButtonAttributes, 'children'> &
    BlueniteProps & {
      variant?: 'fill' | 'outline' | 'ghost'
      children?: Snippet
      color?: 'primary' | 'secondary' | 'success' | 'danger' | 'warn' | 'info'
      size?: 'sm' | 'md' | 'lg'
      loading?: boolean
      icon?: Snippet
      ref?: HTMLButtonElement | null
    }

  let {
    variant = 'fill',
    color = 'primary',
    size = 'md',
    loading = false,
    icon,
    ref = $bindable(null),
    children,
    disabled,
    class: _class,
    overrideClasses,
    type = 'button',
    ...rest
  }: ButtonProps = $props()

  let className = $derived(
    cn(_class, 'button', variant, size, color, { override: overrideClasses }),
  )
  let buttonTextColor = $derived(
    variant === 'ghost'
      ? 'var(--btn-color)'
      : variant === 'outline'
        ? 'var(--primary-text)'
        : `var(--on-${color})`,
  )
</script>

<button
  style="
    --btn-color: var(--{color});
    --btn-hover: var(--{color}-hover);
    --btn-text: {buttonTextColor};
  "
  class={className}
  bind:this={ref}
  disabled={disabled || loading}
  aria-busy={loading}
  aria-disabled={disabled || loading ? 'true' : undefined}
  {type}
  {...rest}
>
  {#if loading}
    <span class="button-spinner" aria-hidden="true"></span>
  {:else if icon}
    <span class="button-icon">{@render icon()}</span>
  {/if}
  {@render children?.()}
</button>
