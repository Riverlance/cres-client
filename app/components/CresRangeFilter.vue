<script setup lang="ts">
import { computed, nextTick, ref, watch } from 'vue'
import type { DataTableFilterMetaData } from 'primevue/datatable'
import Slider from 'primevue/slider'
import { getNumericRangeBounds, parseNumericRange, type NumericRange } from '../utils/rangeFilter'

type SliderHandleIndex = 0 | 1

interface HandleSwapState {
  sourceIndex: SliderHandleIndex
  fixedValue: number
  movingIndex: SliderHandleIndex
}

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
const sliderContainer = ref<HTMLElement | null>(null)
const focusedHandleIndex = ref<SliderHandleIndex | null>(null)
const pointerHandleIndex = ref<SliderHandleIndex | null>(null)
const handleSwapState = ref<HandleSwapState | null>(null)

watch(rangeBounds, () => {
  handleSwapState.value = null
})

watch(selectedRange, (range) => {
  const swap = handleSwapState.value

  if (!swap) {
    return
  }

  const currentFixedValue = swap.movingIndex === 0 ? range[1] : range[0]

  if (currentFixedValue !== swap.fixedValue) {
    handleSwapState.value = null
  }
}, { flush: 'sync' })

const sliderPassThrough = computed(() => ({
  startHandler: {
    'aria-label': props.minimumLabel,
    'aria-valuetext': formatValue(selectedRange.value[0]),
    'data-range-handle': 0,
    class: 'min-h-6 min-w-6'
  },
  endHandler: {
    'aria-label': props.maximumLabel,
    'aria-valuetext': formatValue(selectedRange.value[1]),
    'data-range-handle': 1,
    class: 'min-h-6 min-w-6'
  }
}))

function formatValue(value: number) {
  return props.valueUnit ? `${value} ${props.valueUnit}` : String(value)
}

function getSliderHandleIndex(target: EventTarget | null): SliderHandleIndex | null {
  if (!(target instanceof HTMLElement)) {
    return null
  }

  const handle = target.closest<HTMLElement>('[data-range-handle]')
  const index = Number(handle?.dataset.rangeHandle)

  return index === 0 || index === 1 ? index : null
}

function onSliderFocusIn(event: FocusEvent) {
  const index = getSliderHandleIndex(event.target)

  if (index !== null) {
    focusedHandleIndex.value = index
  }
}

function onSliderFocusOut(event: FocusEvent) {
  if (event.relatedTarget instanceof Node && sliderContainer.value?.contains(event.relatedTarget)) {
    return
  }

  if (pointerHandleIndex.value === null) {
    handleSwapState.value = null
  }
}

function onPointerStart(event: MouseEvent | TouchEvent) {
  pointerHandleIndex.value = getSliderHandleIndex(event.target)
  handleSwapState.value = null

  if (pointerHandleIndex.value !== null) {
    focusedHandleIndex.value = pointerHandleIndex.value
  }
}

function onPointerEnd() {
  pointerHandleIndex.value = null
  handleSwapState.value = null
}

function focusHandle(index: SliderHandleIndex) {
  focusedHandleIndex.value = index
  void nextTick(() => {
    sliderContainer.value?.querySelector<HTMLElement>(`[data-range-handle="${index}"]`)?.focus()
  })
}

function updateRangeFilter(value: number | number[]) {
  if (!props.filterModel || !Array.isArray(value) || value.length !== 2 || !value.every(Number.isFinite)) {
    return
  }

  const nextRange: NumericRange = [value[0], value[1]]
  const sourceIndex = pointerHandleIndex.value ?? focusedHandleIndex.value ?? 1
  const currentSwap = handleSwapState.value
  let nextFilterRange = nextRange
  let nextSwapState: HandleSwapState | null = null
  let nextFocusedIndex = sourceIndex

  if (currentSwap?.sourceIndex === sourceIndex) {
    const sourceValue = value[sourceIndex]
    let movingIndex = currentSwap.movingIndex

    if (movingIndex === 0 && sourceValue > currentSwap.fixedValue) {
      movingIndex = 1
    } else if (movingIndex === 1 && sourceValue < currentSwap.fixedValue) {
      movingIndex = 0
    }

    nextFilterRange = movingIndex === 0
      ? [sourceValue, currentSwap.fixedValue]
      : [currentSwap.fixedValue, sourceValue]
    nextSwapState = { ...currentSwap, movingIndex }
    nextFocusedIndex = movingIndex
  } else if (value[0] > value[1]) {
    if (sourceIndex === 0) {
      nextSwapState = { sourceIndex, fixedValue: value[1], movingIndex: 1 }
      nextFilterRange = [value[1], value[0]]
      nextFocusedIndex = 1
    } else {
      nextSwapState = { sourceIndex, fixedValue: value[0], movingIndex: 0 }
      nextFilterRange = [value[1], value[0]]
      nextFocusedIndex = 0
    }
  }

  handleSwapState.value = nextSwapState
  const [availableMinimum, availableMaximum] = rangeBounds.value
  props.filterModel.value = nextFilterRange[0] === availableMinimum && nextFilterRange[1] === availableMaximum
    ? null
    : nextFilterRange
  props.filterCallback()

  if (nextFocusedIndex !== focusedHandleIndex.value) {
    focusHandle(nextFocusedIndex)
  }
}
</script>

<template>
  <div
    ref="sliderContainer"
    class="flex flex-col gap-4"
    @focusin="onSliderFocusIn"
    @focusout="onSliderFocusOut"
    @mousedown.capture="onPointerStart"
    @touchstart.capture="onPointerStart"
  >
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
      @slideend="onPointerEnd"
    />
    <div class="grid grid-cols-2 gap-3 text-sm text-slate-700">
      <div>
        <span class="block text-xs text-slate-600">{{ props.minimumLabel }}</span>
        <output aria-live="off" class="font-semibold">{{ formatValue(selectedRange[0]) }}</output>
      </div>
      <div>
        <span class="block text-xs text-slate-600">{{ props.maximumLabel }}</span>
        <output aria-live="off" class="font-semibold">{{ formatValue(selectedRange[1]) }}</output>
      </div>
    </div>
    <p v-if="props.description" class="text-xs leading-5 text-slate-600">{{ props.description }}</p>
  </div>
</template>
