<script setup lang="ts">
import { computed, ref, useSlots, watch } from 'vue'
import AngleDoubleLeftIcon from '@primevue/icons/angledoubleleft'
import AngleDoubleRightIcon from '@primevue/icons/angledoubleright'
import AngleLeftIcon from '@primevue/icons/angleleft'
import AngleRightIcon from '@primevue/icons/angleright'
import DataTable from 'primevue/datatable'
import Button from 'primevue/button'
import InputText from 'primevue/inputtext'
import Select from 'primevue/select'

defineOptions({ inheritAttrs: false })

const props = withDefaults(defineProps<{
  containerClass?: string
  first?: number
  rows?: number
  rowsPerPageOptions?: number[]
  recordLabel?: string
  recordLabelPlural?: string
  pageSizeLabel?: string
  pageJumpLabel?: string
}>(), {
  containerClass: 'overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm',
  rowsPerPageOptions: () => [10, 25, 50],
  recordLabel: 'registro',
  recordLabelPlural: 'registros',
  pageSizeLabel: 'Registros por página',
  pageJumpLabel: 'Ir para a página'
})

const slots = useSlots()
const forwardedSlots = computed(() => Object.fromEntries(
  Object.entries(slots).filter(([slotName]) => slotName !== 'paginatorcontainer' && slotName !== 'paginator-summary')
))

const emit = defineEmits<{
  'update:first': [value: number]
  'update:rows': [value: number]
}>()

const internalFirst = ref(0)
const internalRows = ref(10)
const firstModel = computed({
  get: () => props.first ?? internalFirst.value,
  set: (value: number) => {
    internalFirst.value = value
    emit('update:first', value)
  }
})
const rowsModel = computed({
  get: () => props.rows ?? internalRows.value,
  set: (value: number) => {
    internalRows.value = value
    emit('update:rows', value)
  }
})
const jumpToPageInput = ref('')

watch(firstModel, () => {
  jumpToPageInput.value = ''
})

function resetPageInput() {
  jumpToPageInput.value = ''
}

function navigatePage(callback: (event: Event) => void, event: Event) {
  resetPageInput()
  callback(event)
}

function changeRows(value: number, callback: (value: number) => void) {
  resetPageInput()
  callback(value)
}

function jumpToPage(event: Event, pageCount: number, callback: (value: number) => void) {
  const target = event.target as HTMLInputElement
  const requestedPage = Number.parseInt(target.value, 10)

  if (!Number.isFinite(requestedPage)) {
    return
  }

  const safePageCount = Math.max(pageCount, 1)
  const nextPage = Math.max(1, Math.min(safePageCount, requestedPage))
  callback(nextPage - 1)
  resetPageInput()
}

function displayPageCount(pageCount: number) {
  return Math.max(pageCount, 1)
}

defineExpose({ resetPageInput })

function keepFocusedCellVisible(event: FocusEvent) {
  const target = event.target

  if (!(target instanceof HTMLElement) || !target.closest('th, td')) {
    return
  }

  const scrollArea = target.closest<HTMLElement>('.p-datatable-table-container')

  if (!scrollArea) {
    return
  }

  const targetBounds = target.getBoundingClientRect()
  const scrollBounds = scrollArea.getBoundingClientRect()
  const scrollStart = scrollBounds.left + scrollArea.clientLeft
  const scrollEnd = scrollStart + scrollArea.clientWidth

  if (targetBounds.left < scrollStart) {
    scrollArea.scrollLeft += targetBounds.left - scrollStart
  } else if (targetBounds.right > scrollEnd && !(targetBounds.width > scrollArea.clientWidth && targetBounds.left <= scrollStart)) {
    scrollArea.scrollLeft += targetBounds.right - scrollEnd
  }
}
</script>

<template>
  <div :class="props.containerClass" @focusin="keepFocusedCellVisible">
    <DataTable v-bind="$attrs" v-model:first="firstModel" v-model:rows="rowsModel" :rows-per-page-options="props.rowsPerPageOptions">
      <template #paginatorcontainer="paginator">
        <slot name="paginatorcontainer" v-bind="paginator">
          <div class="flex w-full flex-wrap items-center justify-between gap-3 px-3 py-3">
            <span class="text-sm text-slate-700" role="status" aria-live="polite" aria-atomic="true">
              <slot name="paginator-summary" v-bind="paginator">
                Mostrando {{ (paginator.totalRecords ?? 0) === 0 ? 0 : paginator.first }} a {{ paginator.last }} de {{ paginator.totalRecords ?? 0 }} {{ (paginator.totalRecords ?? 0) === 1 ? props.recordLabel : props.recordLabelPlural }}
              </slot>
            </span>

            <div class="flex flex-wrap items-center gap-2">
              <Select
                :model-value="paginator.rows"
                :options="props.rowsPerPageOptions"
                :aria-label="props.pageSizeLabel"
                class="w-24"
                @update:model-value="changeRows($event, paginator.rowChangeCallback)"
              />
              <Button aria-label="Primeira página" rounded text :disabled="paginator.page <= 0" class="min-h-11 min-w-11" @click="navigatePage(paginator.firstPageCallback, $event)">
                <template #icon="iconProps">
                  <AngleDoubleLeftIcon :class="iconProps.class" aria-hidden="true" />
                </template>
              </Button>
              <Button aria-label="Página anterior" rounded text :disabled="paginator.page <= 0" class="min-h-11 min-w-11" @click="navigatePage(paginator.prevPageCallback, $event)">
                <template #icon="iconProps">
                  <AngleLeftIcon :class="iconProps.class" aria-hidden="true" />
                </template>
              </Button>
              <span class="min-w-24 text-center text-sm text-slate-700">Página {{ paginator.page + 1 }} de {{ displayPageCount(paginator.pageCount ?? 0) }}</span>
              <Button aria-label="Próxima página" rounded text :disabled="paginator.page >= (paginator.pageCount ?? 0) - 1" class="min-h-11 min-w-11" @click="navigatePage(paginator.nextPageCallback, $event)">
                <template #icon="iconProps">
                  <AngleRightIcon :class="iconProps.class" aria-hidden="true" />
                </template>
              </Button>
              <Button aria-label="Última página" rounded text :disabled="paginator.page >= (paginator.pageCount ?? 0) - 1" class="min-h-11 min-w-11" @click="navigatePage(paginator.lastPageCallback, $event)">
                <template #icon="iconProps">
                  <AngleDoubleRightIcon :class="iconProps.class" aria-hidden="true" />
                </template>
              </Button>
              <InputText
                v-model="jumpToPageInput"
                type="number"
                inputmode="numeric"
                :min="1"
                :max="displayPageCount(paginator.pageCount ?? 0)"
                placeholder="Página"
                :aria-label="props.pageJumpLabel"
                class="w-24"
                @keyup.enter="jumpToPage($event, paginator.pageCount ?? 0, paginator.changePageCallback)"
                @blur="jumpToPage($event, paginator.pageCount ?? 0, paginator.changePageCallback)"
              />
            </div>
          </div>
        </slot>
      </template>
      <template v-for="(_, slotName) in forwardedSlots" #[slotName]="slotProps">
        <slot :name="slotName" v-bind="slotProps ?? {}" />
      </template>
    </DataTable>
  </div>
</template>
