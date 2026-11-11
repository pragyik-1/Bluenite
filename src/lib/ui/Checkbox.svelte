<script lang="ts">
  import type { Snippet } from 'svelte'
  import type { HTMLInputAttributes } from 'svelte/elements'
  import { cn } from '../cn'
  import type { BlueniteProps } from '../types'
  import '../styles/Checkbox.css'

  export type CheckboxProps = Omit<HTMLInputAttributes, 'type' | 'checked' | 'children' | 'size'> &
    BlueniteProps & {
      checked?: boolean
      indeterminate?: boolean
      label?: string
      size?: 'sm' | 'md' | 'lg' | number
      children?: Snippet
    }

  let {
    checked = $bindable(false),
    indeterminate = false,
    label,
    size = 'md',
    id,
    class: _class,
    overrideClasses,
    style = '',
    disabled = false,
    children,
    ...rest
  }: CheckboxProps = $props()

  let boxPx = $derived(
    typeof size === 'number' ? size : size === 'sm' ? 16 : size === 'lg' ? 24 : 20
  )

  let className = $derived(
    cn(overrideClasses, _class, 'checkbox-container', disabled ? 'disabled' : undefined)
  )

  let generatedId = $props.id()
  let checkboxId = $derived(id ?? `checkbox-${generatedId}`)

  let inputNode = $state<HTMLInputElement | null>(null)
  $effect(() => {
    if (inputNode) inputNode.indeterminate = indeterminate
  })
</script>

<label class={className} style="--checkbox-s: {boxPx}px; {style}" for={checkboxId}>
  <input
    id={checkboxId}
    type="checkbox"
    class="checkbox-input"
    bind:this={inputNode}
    {disabled}
    bind:checked
    {...rest}
  />

  <span class="checkbox-box" aria-hidden="true">
    <svg class="checkbox-mark" viewBox="0 0 16 16" fill="none">
      <path
        d="M3.5 8.5L6.5 11.5L12.5 5"
        stroke="currentColor"
        stroke-width="2"
        stroke-linecap="round"
        stroke-linejoin="round"
      />
    </svg>
    <span class="checkbox-dash"></span>
  </span>

  {#if children || label}
    <span class="checkbox-label">
      {#if children}{@render children()}{:else}{label}{/if}
    </span>
  {/if}
</label>