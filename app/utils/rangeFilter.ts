export type NumericRange = [number, number]

export const RANGE_WITHIN_FILTER_MODE = 'rangeWithin'

function createNumericRange(minimum: unknown, maximum: unknown): NumericRange | null {
  if (typeof minimum !== 'number' || typeof maximum !== 'number' || !Number.isFinite(minimum) || !Number.isFinite(maximum) || minimum > maximum) {
    return null
  }

  return [minimum, maximum]
}

export function parseNumericRange(value: unknown): NumericRange | null {
  if (Array.isArray(value) && value.length === 2) {
    return createNumericRange(value[0], value[1])
  }

  if (typeof value === 'string') {
    const numericValues = value.match(/-?\d+(?:[.,]\d+)?/g)?.slice(0, 2).map((part) => Number(part.replace(',', '.')))

    if (numericValues?.length === 2) {
      return createNumericRange(numericValues[0], numericValues[1])
    }
  }

  if (typeof value === 'object' && value !== null) {
    const range = value as Record<string, unknown>

    return createNumericRange(range.min, range.max)
  }

  return null
}

export function getNumericRangeBounds(values: readonly unknown[]): NumericRange {
  let minimum = Number.POSITIVE_INFINITY
  let maximum = Number.NEGATIVE_INFINITY

  for (const value of values) {
    const range = parseNumericRange(value)

    if (range) {
      minimum = Math.min(minimum, range[0])
      maximum = Math.max(maximum, range[1])
    }
  }

  return Number.isFinite(minimum) && Number.isFinite(maximum)
    ? [minimum, maximum]
    : [0, 0]
}

export function isNumericRangeWithinSelection(value: unknown, selectedRange: unknown): boolean {
  const selected = parseNumericRange(selectedRange)

  if (!selected) {
    return true
  }

  const range = parseNumericRange(value)

  if (!range) {
    return false
  }

  return range[0] >= selected[0] && range[1] <= selected[1]
}
