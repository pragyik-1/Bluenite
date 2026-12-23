<script lang="ts">
  import type { Snippet } from 'svelte'
  import type { HTMLAttributes } from 'svelte/elements'
  import { cn } from '../cn'
  import type { BlueniteProps } from '../types'
  import '../styles/FormRow.css'

  export type FormRowProps = Omit<HTMLAttributes<HTMLDivElement>, 'children'> &
    BlueniteProps & {
      columns?: number
      gap?: number
      children?: Snippet
    }

  let {
    columns = 2,
    gap = 1,
    children,
    class: _class,
    overrideClasses,
    style = '',
    ...rest
  }: FormRowProps = $props()

  let safeColumns = $derived.by(() => {
    if (!Number.isInteger(columns) || columns < 1) {
      throw new RangeError('FormRow: columns must be a positive integer')
    }
    return columns
  })

  let className = $derived(cn(_class, 'form-row', { override: overrideClasses }))
</script>

<div
  class={className}
  style="--form-row-columns: {safeColumns}; --form-row-gap: {gap}rem; {style}"
  {...rest}
>
  {@render children?.()}
</div>
