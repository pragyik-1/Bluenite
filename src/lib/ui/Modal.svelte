<script lang="ts">
  import Card from './Card.svelte'
  import type { CardProps } from './Card.svelte'
  import { cn } from '../cn'
  import { dialogBehavior } from '../utils.svelte'
  import '../styles/Modal.css'
  import { fade } from 'svelte/transition'

  export type ModalProps = CardProps & {
    open?: boolean
    onClose?: () => void
    title?: string
    size?: 'sm' | 'md' | 'lg'
    closeOnInsideClick?: boolean
    closeOnBackdropClick?: boolean
  }

  let {
    open = $bindable(false),
    onClose = () => (open = false),
    children,
    title,
    size = 'md',
    closeOnInsideClick = false,
    closeOnBackdropClick = true,
    class: _class,
    overrideClasses,
    ...rest
  }: ModalProps = $props()

  let modalClassName = $derived(
    cn(_class, 'card-container-modal', `modal-${size}`, { override: overrideClasses }),
  )
</script>

{#if open}
  <div transition:fade={{ duration: 120 }} class="modal-backdrop" role="presentation">
    <dialog
      use:dialogBehavior={{ onClose, closeOnBackdropClick, closeOnInsideClick }}
      aria-modal="true"
      aria-label={title}
      class="modal-focus-trap"
    >
      <Card class={modalClassName} {title} {...rest}>
        {@render children?.()}
      </Card>
    </dialog>
  </div>
{/if}
