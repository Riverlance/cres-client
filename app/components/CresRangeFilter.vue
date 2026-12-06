<script setup lang="ts">
import { computed } from 'vue'
import type { DataTableFilterMetaData } from 'primevue/datatable'
import Slider from 'primevue/slider'
import { getNumericRangeBounds, parseNumericRange, type NumericRange } from '../utils/rangeFilter'

const props = withDefaults(defineProps<{
  values: readonly unknown[]
  filterModel?: DataTableFilterMetaData
  filterCallback: () => void
  minimumLabel: string
  maximumLabel: string
  step?: number
  valueUnit?: string
  description?: string
}>(), {
  step: 1
})

const rangeBounds = computed(() => getNumericRangeBounds(props.values))
const selectedRange = computed<NumericRange>(() => parseNumericRange(props.filterModel?.value) ?? [...rangeBounds.value])

const sliderPassThrough = computed(() => ({
  startHandler: {
    'aria-label': props.minimumLabel,
    'aria-valuetext': formatValue(selectedRange.value[0]),
    class: 'min-h-6 min-w-6'
  },
  endHandler: {
    'aria-label': props.maximumLabel,
    'aria-valuetext': formatValue(selectedRange.value[1]),
    class: 'min-h-6 min-w-6'
  }
}))

function formatValue(value: number) {
  return props.valueUnit ? `${value} ${props.valueUnit}` : String(value)
}

function updateRangeFilter(value: number | number[]) {
  const nextRange = parseNumericRange(value)

  if (!props.filterModel || !nextRange) {
    return
  }

  const [availableMinimum, availableMaximum] = rangeBounds.value
  props.filterModel.value = nextRange[0] === availableMinimum && nextRange[1] === availableMaximum
    ? null
    : nextRange
  props.filterCallback()
}
</script>

<template>
  <div class="flex flex-col gap-4">
    <Slider
      :model-value="selectedRange"
      :min="rangeBounds[0]"
      :max="rangeBounds[1]"
      :step="props.step"
      :disabled="rangeBounds[0] === rangeBounds[1]"
      range
      class="w-full"
      :pt="sliderPassThrough"
      @update:model-value="updateRangeFilter"
    />
    <div class="grid grid-cols-2 gap-3 text-sm text-slate-700">
      <div>
        <span class="block text-xs text-slate-600">{{ props.minimumLabel }}</span>
        <output class="font-semibold">{{ formatValue(selectedRange[0]) }}</output>
      </div>
      <div>
        <span class="block text-xs text-slate-600">{{ props.maximumLabel }}</span>
        <output class="font-semibold">{{ formatValue(selectedRange[1]) }}</output>
      </div>
    </div>
    <p v-if="props.description" class="text-xs leading-5 text-slate-600">{{ props.description }}</p>
  </div>
</template>
