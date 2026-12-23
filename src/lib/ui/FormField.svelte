<script lang="ts">
  import type { Snippet } from 'svelte'
  import type { HTMLAttributes } from 'svelte/elements'
  import { cn } from '../cn'
  import type { BlueniteProps } from '../types'
  import '../styles/Input.css'
  import '../styles/FormField.css'

  export type FormFieldProps = Omit<HTMLAttributes<HTMLDivElement>, 'children'> &
    BlueniteProps & {
      label?: string
      htmlFor?: string
      for?: string
      required?: boolean
      optional?: boolean
      helperText?: string
      error?: string
      children?: Snippet
    }

  let {
    label,
    htmlFor,
    for: forAttribute,
    required = false,
    optional = false,
    helperText,
    error,
    children,
    class: _class,
    overrideClasses,
    ...rest
  }: FormFieldProps = $props()

  let resolvedFor = $derived(htmlFor ?? forAttribute)
  let generatedId = $props.id()
  let fieldId = $derived(resolvedFor ?? `form-field-${generatedId}`)
  let errorId = $derived(`${fieldId}-error`)
  let helperId = $derived(`${fieldId}-helper`)
  let className = $derived(cn(_class, 'form-field', { override: overrideClasses }))
  let showOptional = $derived(optional && !required)
</script>

<div class={className} {...rest}>
  {#if label}
    <label class="input-label form-field-label" for={resolvedFor}>
      {label}
      {#if required}
        <span class="form-field-required" aria-hidden="true">*</span>
      {:else if showOptional}
        <span class="form-field-optional">Optional</span>
      {/if}
    </label>
  {/if}

  {@render children?.()}

  {#if error}
    <span class="input-error form-field-error" id={errorId}>{error}</span>
  {:else if helperText}
    <span class="input-helper form-field-helper" id={helperId}>{helperText}</span>
  {/if}
</div>
