<script lang="ts">
  import Collapsible from '../../lib/ui/Collapsible.svelte'

  let open = $state(false)
</script>

<button onclick={() => (open = !open)}>Toggle externally</button>

<Collapsible bind:open title="Controlled">
  <p>Controlled content</p>
</Collapsible>

<p data-testid="state">{open ? 'open' : 'closed'}</p>
