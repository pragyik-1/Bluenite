<script lang="ts">
  import ContextMenu from '../../lib/ui/ContextMenu.svelte'
  import DropdownMenuItem from '../../lib/ui/DropdownMenuButton.svelte'

  let open = $state(false)
  let selected = $state('none')
</script>

<button type="button" onclick={() => (open = !open)}>Toggle externally</button>

<ContextMenu bind:open label="Controlled actions">
  {#snippet trigger()}
    <button type="button">Target area</button>
  {/snippet}
  <DropdownMenuItem onclick={() => (selected = 'copy')}>Copy</DropdownMenuItem>
  <DropdownMenuItem onclick={() => (selected = 'delete')}>Delete</DropdownMenuItem>
</ContextMenu>

<p data-testid="state">{open ? 'open' : 'closed'}</p>
<p data-testid="selected">{selected}</p>
