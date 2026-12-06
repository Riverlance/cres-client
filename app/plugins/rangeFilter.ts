import { FilterService } from '@primevue/core/api'
import { isNumericRangeWithinSelection, RANGE_WITHIN_FILTER_MODE } from '../utils/rangeFilter'

export default defineNuxtPlugin(() => {
  FilterService.register(RANGE_WITHIN_FILTER_MODE, isNumericRangeWithinSelection)
})
