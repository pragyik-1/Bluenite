<script lang="ts">
  import type { HTMLInputAttributes } from 'svelte/elements'
  import { cn } from '../cn'
  import type { BlueniteProps } from '../types'
  import '../styles/Slider.css'

  export type SliderColor = 'primary' | 'secondary' | 'success' | 'danger' | 'warn' | 'info'
  export type SliderSize = 'sm' | 'md' | 'lg' | number

  export type SliderProps = Omit<
    HTMLInputAttributes,
    'type' | 'value' | 'min' | 'max' | 'step' | 'children' | 'size' | 'class' | 'style'
  > &
    BlueniteProps & {
      value?: number
      min?: number
      max?: number
      step?: number
      label?: string
      showValue?: boolean
      color?: SliderColor
      size?: SliderSize
      class?: string
      style?: string
      ref?: HTMLInputElement | null
    }

  let {
    min = 0,
    max = 100,
    step = 1,
    value = $bindable(min),
    label,
    showValue = false,
    color = 'primary',
    size = 'md',
    disabled = false,
    ref = $bindable(null),
    id,
    class: _class,
    overrideClasses,
    style = '',
    ...rest
  }: SliderProps = $props()

  let range = $derived.by(() => {
    if (!Number.isFinite(min)) {
      throw new RangeError('Slider: min must be a finite number')
    }
    if (!Number.isFinite(max) || max <= min) {
      throw new RangeError('Slider: max must be a finite number greater than min')
    }
    if (!Number.isFinite(step) || step <= 0) {
      throw new RangeError('Slider: step must be a finite number greater than 0')
    }
    return { min, max, step }
  })

  let thumbPx = $derived(
    typeof size === 'number' ? size : size === 'sm' ? 16 : size === 'lg' ? 24 : 20,
  )
  let clampedValue = $derived(
    Math.min(range.max, Math.max(range.min, Number.isFinite(value) ? value : range.min)),
  )
  let fillPercent = $derived(
    Math.round(((clampedValue - range.min) / (range.max - range.min)) * 10000) / 100,
  )
  let className = $derived(
    cn(_class, 'slider', disabled ? 'disabled' : undefined, { override: overrideClasses }),
  )

  let generatedId = $props.id()
  let sliderId = $derived(id ?? `slider-${generatedId}`)

  $effect(() => {
    if (value !== clampedValue) value = clampedValue
  })
</script>

<div
  class={className}
  style="--slider-color: var(--{color}); --slider-s: {thumbPx}px; --slider-fill: {fillPercent}%; {style}"
>
  {#if label || showValue}
    <div class="slider-header">
      {#if label}
        <label class="slider-label" for={sliderId}>{label}</label>
      {/if}
      {#if showValue}
        <span class="slider-value">{clampedValue}</span>
      {/if}
    </div>
  {/if}

  <div class="slider-control">
    <input
      bind:this={ref}
      id={sliderId}
      type="range"
      class="slider-input"
      min={range.min}
      max={range.max}
      step={range.step}
      bind:value
      {disabled}
      {...rest}
    />
    <div class="slider-track" aria-hidden="true"></div>
  </div>
</div>
