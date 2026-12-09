<script lang="ts">
  import Drawer from '../../lib/ui/Drawer.svelte'
  import Modal from '../../lib/ui/Modal.svelte'

  let { type = 'drawer' }: { type?: 'drawer' | 'modal' } = $props()
  let open = $state(false)
</script>

{#snippet body()}
  <button onclick={() => (open = false)}>Close</button>
{/snippet}

<button onclick={() => (open = true)}>Open</button>

{#if type === 'drawer'}
  <Drawer bind:open title="Test">{@render body()}</Drawer>
{:else}
  <Modal bind:open title="Test">{@render body()}</Modal>
{/if}

<p data-testid="state">{open ? 'open' : 'closed'}</p>
