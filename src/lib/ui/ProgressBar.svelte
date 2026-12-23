<script lang="ts">
  import type { HTMLAttributes } from 'svelte/elements'
  import { cn } from '../cn'
  import type { BlueniteProps } from '../types'
  import '../styles/ProgressBar.css'

  export type ProgressBarColor = 'primary' | 'secondary' | 'success' | 'danger' | 'warn' | 'info'
  export type ProgressBarSize = 'sm' | 'md' | 'lg' | number

  export type ProgressBarProps = Omit<HTMLAttributes<HTMLDivElement>, 'children' | 'role'> &
    BlueniteProps & {
      value?: number | null
      max?: number
      label?: string
      showValue?: boolean
      color?: ProgressBarColor
      size?: ProgressBarSize
    }

  let {
    value = $bindable(null),
    max = 100,
    label,
    showValue = false,
    color = 'primary',
    size = 'md',
    class: _class,
    overrideClasses,
    style = '',
    ...rest
  }: ProgressBarProps = $props()

  let safeMax = $derived.by(() => {
    if (!Number.isFinite(max) || max <= 0) {
      throw new RangeError('ProgressBar: max must be a finite number greater than 0')
    }
    return max
  })

  let thicknessPx = $derived(
    typeof size === 'number' ? size : size === 'sm' ? 6 : size === 'lg' ? 14 : 10,
  )
  let clampedValue = $derived(
    typeof value === 'number' && Number.isFinite(value)
      ? Math.min(safeMax, Math.max(0, value))
      : null,
  )
  let isIndeterminate = $derived(clampedValue === null)
  let percent = $derived(clampedValue === null ? 0 : Math.round((clampedValue / safeMax) * 100))
  let className = $derived(
    cn(_class, 'progress', isIndeterminate ? 'indeterminate' : undefined, {
      override: overrideClasses,
    }),
  )
</script>

<div
  role="progressbar"
  class={className}
  style="--progress-color: var(--{color}); --progress-h: {thicknessPx}px; --progress-value: {percent}%; {style}"
  aria-label={label || 'Progress'}
  aria-valuemin="0"
  aria-valuemax={safeMax}
  aria-valuenow={clampedValue ?? undefined}
  {...rest}
>
  {#if label || (showValue && !isIndeterminate)}
    <div class="progress-header">
      {#if label}
        <span class="progress-label">{label}</span>
      {/if}
      {#if showValue && !isIndeterminate}
        <span class="progress-value">{percent}%</span>
      {/if}
    </div>
  {/if}

  <div class="progress-track" aria-hidden="true">
    <div class="progress-indicator"></div>
  </div>
</div>
