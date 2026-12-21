<script lang="ts">
  import DatePicker from '../../lib/ui/DatePicker.svelte'

  let value = $state<Date | null>(new Date(2024, 0, 15))
</script>

<DatePicker bind:value label="Start date" locale="en-US" />

<p data-testid="value">{value ? value.toDateString() : 'none'}</p>
