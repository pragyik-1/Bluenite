<script lang="ts">
  import type { Snippet } from 'svelte'
  import type { HTMLAttributes } from 'svelte/elements'
  import { cn } from '../cn'
  import type { BlueniteProps } from '../types'
  import '../styles/Sidebar.css'

  export type SidebarSide = 'left' | 'right'

  export type SidebarProps = Omit<HTMLAttributes<HTMLElement>, 'children'> &
    BlueniteProps & {
      label: string
      side?: SidebarSide
      header?: Snippet
      children?: Snippet
      footer?: Snippet
    }

  let {
    label,
    side = 'left',
    header,
    children,
    footer,
    class: _class,
    overrideClasses,
    ...rest
  }: SidebarProps = $props()

  let className = $derived(cn(_class, 'sidebar', `sidebar-${side}`, { override: overrideClasses }))
</script>

<aside class={className} aria-label={label} {...rest}>
  {#if header}
    <div class="sidebar-header">
      {@render header()}
    </div>
  {/if}

  {#if children}
    <div class="sidebar-content">
      {@render children()}
    </div>
  {/if}

  {#if footer}
    <div class="sidebar-footer">
      {@render footer()}
    </div>
  {/if}
</aside>
