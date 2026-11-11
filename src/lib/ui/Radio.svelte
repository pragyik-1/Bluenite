<script lang="ts">
  import type { Snippet } from 'svelte'
  import type { HTMLInputAttributes } from 'svelte/elements'
  import { cn } from '../cn'
  import type { BlueniteProps } from '../types'
  import '../styles/Radio.css'

  export type RadioProps = Omit<
    HTMLInputAttributes,
    'type' | 'checked' | 'children' | 'size' | 'value'
  > &
    BlueniteProps & {
      group?: unknown
      value: unknown
      label?: string
      size?: 'sm' | 'md' | 'lg' | number
      children?: Snippet
    }

  let {
    group = $bindable(),
    value,
    label,
    size = 'md',
    id,
    class: _class,
    overrideClasses,
    style = '',
    disabled = false,
    children,
    ...rest
  }: RadioProps = $props()

  let circlePx = $derived(
    typeof size === 'number' ? size : size === 'sm' ? 16 : size === 'lg' ? 24 : 20,
  )

  let className = $derived(
    cn(overrideClasses, _class, 'radio-container', disabled ? 'disabled' : undefined),
  )

  let generatedId = $props.id()
  let radioId = $derived(id ?? `radio-${generatedId}`)
</script>

<label class={className} style="--radio-s: {circlePx}px; {style}" for={radioId}>
  <input id={radioId} type="radio" class="radio-input" {disabled} {value} bind:group {...rest} />

  <span class="radio-circle" aria-hidden="true">
    <span class="radio-dot"></span>
  </span>

  {#if children || label}
    <span class="radio-label">
      {#if children}{@render children()}{:else}{label}{/if}
    </span>
  {/if}
</label>
