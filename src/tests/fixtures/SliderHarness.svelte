<script lang="ts">
  import Slider from '../../lib/ui/Slider.svelte'

  let {
    value = $bindable(0),
    min = 0,
    max = 100,
    step = 1,
  }: { value?: number; min?: number; max?: number; step?: number } = $props()
</script>

<Slider bind:value label="Volume" showValue {min} {max} {step} />
<span data-testid="value">{value}</span>
