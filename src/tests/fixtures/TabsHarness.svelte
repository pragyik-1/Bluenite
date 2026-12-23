<script lang="ts">
  import Tabs from '../../lib/ui/Tabs.svelte'
  import type { TabItem } from '../../lib/ui/Tabs.svelte'

  const items: TabItem[] = [
    { value: 'first', label: 'First' },
    { value: 'second', label: 'Second' },
  ]

  let value = $state('first')
</script>

<Tabs label="Harness tabs" {items} bind:value>
  {#snippet children(item)}
    <p data-testid="panel">{item.label} panel</p>
  {/snippet}
</Tabs>

<button onclick={() => (value = 'second')}>Select second</button>
<p data-testid="value">{value}</p>
