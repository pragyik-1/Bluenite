<script lang="ts">
  import type { Snippet } from 'svelte'
  import type { HTMLFormAttributes } from 'svelte/elements'
  import { cn } from '../cn'
  import type { BlueniteProps } from '../types'
  import '../styles/Form.css'

  type FormSubmitEvent = SubmitEvent & { currentTarget: EventTarget & HTMLFormElement }

  export type FormProps = HTMLFormAttributes &
    BlueniteProps & {
      children?: Snippet
      gap?: number
      preventDefault?: boolean
      onSubmit?: (event: FormSubmitEvent) => void
    }

  let {
    children,
    gap = 1,
    preventDefault = true,
    onSubmit,
    onsubmit,
    class: _class,
    overrideClasses,
    style = '',
    ...rest
  }: FormProps = $props()

  let className = $derived(cn(_class, 'form', { override: overrideClasses }))

  function handleSubmit(event: FormSubmitEvent) {
    if (preventDefault) event.preventDefault()
    onsubmit?.(event)
    onSubmit?.(event)
  }
</script>

<form class={className} style="--form-gap: {gap}rem; {style}" onsubmit={handleSubmit} {...rest}>
  {@render children?.()}
</form>
