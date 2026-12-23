<script lang="ts">
  import type { Snippet } from 'svelte'
  import type { HTMLFieldsetAttributes } from 'svelte/elements'
  import { cn } from '../cn'
  import type { BlueniteProps } from '../types'
  import '../styles/FormSection.css'

  export type FormSectionProps = Omit<HTMLFieldsetAttributes, 'title' | 'children'> &
    BlueniteProps & {
      title?: string
      description?: string
      children?: Snippet
      gap?: number
    }

  let {
    title,
    description,
    children,
    gap = 1,
    class: _class,
    overrideClasses,
    style = '',
    ...rest
  }: FormSectionProps = $props()

  let className = $derived(cn(_class, 'form-section', { override: overrideClasses }))
</script>

<fieldset class={className} style="--form-section-gap: {gap}rem; {style}" {...rest}>
  {#if title}
    <legend class="form-section-title">{title}</legend>
  {/if}
  {#if description}
    <p class="form-section-description">{description}</p>
  {/if}
  <div class="form-section-body">
    {@render children?.()}
  </div>
</fieldset>
