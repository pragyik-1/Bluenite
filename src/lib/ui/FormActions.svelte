<script lang="ts">
  import type { Snippet } from 'svelte'
  import type { HTMLAttributes } from 'svelte/elements'
  import { cn } from '../cn'
  import type { BlueniteProps } from '../types'
  import '../styles/FormActions.css'

  export type FormActionsAlign = 'start' | 'center' | 'end' | 'between'

  export type FormActionsProps = Omit<HTMLAttributes<HTMLDivElement>, 'children'> &
    BlueniteProps & {
      align?: FormActionsAlign
      divider?: boolean
      children?: Snippet
    }

  let {
    align = 'end',
    divider = true,
    children,
    class: _class,
    overrideClasses,
    ...rest
  }: FormActionsProps = $props()

  let className = $derived(
    cn(
      _class,
      'form-actions',
      `form-actions-${align}`,
      divider ? 'form-actions-divider' : undefined,
      { override: overrideClasses },
    ),
  )
</script>

<div class={className} {...rest}>
  {@render children?.()}
</div>
