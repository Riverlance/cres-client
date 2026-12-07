<script lang="ts">
import { cloneVNode, computed, defineComponent, Fragment, h, ref, useId, watch, type Component, type PropType, type Slots, type VNode, type VNodeChild } from 'vue'
import AngleDoubleLeftIcon from '@primevue/icons/angledoubleleft'
import AngleDoubleRightIcon from '@primevue/icons/angledoubleright'
import AngleLeftIcon from '@primevue/icons/angleleft'
import AngleRightIcon from '@primevue/icons/angleright'
import TimesIcon from '@primevue/icons/times'
import DataTable from 'primevue/datatable'
import Button from 'primevue/button'
import Column from 'primevue/column'
import InputText from 'primevue/inputtext'
import Select from 'primevue/select'
import type { DataTableFilterMetaData } from 'primevue/datatable'
import CresRangeFilter from './CresRangeFilter.vue'
import CresDataTableSelectFilter from './CresDataTableSelectFilter.vue'
import CresDataTableTextFilter from './CresDataTableTextFilter.vue'

interface FilterSlotScope {
  filterCallback: () => void
}

interface ColumnFilterSlotScope extends FilterSlotScope {
  filterModel: DataTableFilterMetaData
}

type ColumnFilterConfig =
  | { type: 'text'; columnName?: string; placeholder?: string }
  | { type: 'select'; options: string[]; columnName?: string; placeholder: string }
  | { type: 'range'; values: readonly unknown[]; minimumLabel: string; maximumLabel: string; step?: number; valueUnit?: string; description?: string }

interface PaginatorSlotProps {
  first: number
  last: number
  rows: number
  page: number
  pageCount: number
  totalRecords: number
  firstPageCallback: (event: Event) => void
  lastPageCallback: (event: Event) => void
  prevPageCallback: (event: Event) => void
  nextPageCallback: (event: Event) => void
  rowChangeCallback: (value: number) => void
  changePageCallback: (value: number) => void
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

export default defineComponent({
  name: 'CresDataTable',
  inheritAttrs: false,
  props: {
    containerClass: {
      type: String,
      default: 'overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm'
    },
    first: {
      type: Number,
      default: undefined
    },
    rows: {
      type: Number,
      default: undefined
    },
    rowsPerPageOptions: {
      type: Array as PropType<number[]>,
      default: () => [10, 25, 50]
    },
    recordLabel: {
      type: String,
      default: 'registro'
    },
    recordLabelPlural: {
      type: String,
      default: 'registros'
    },
    pageSizeLabel: {
      type: String,
      default: 'Registros por página'
    },
    pageJumpLabel: {
      type: String,
      default: 'Ir para a página'
    },
    filterConfigs: {
      type: Object as PropType<Record<string, ColumnFilterConfig>>,
      default: () => ({})
    }
  },
  emits: ['update:first', 'update:rows', 'update:filters'],
  setup(props, { attrs, emit, expose, slots }) {
    const pageSizeLabelId = useId()
    const initialFilters = isRecord(attrs.filters) ? { ...attrs.filters } : {}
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
    const isRangeFilterUpdating = ref(false)
    let rangeFilterUpdateId = 0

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

    function changeRows(value: number, pageCount: number, callback: (value: number) => void) {
      resetPageInput()

      if (pageCount === 0) {
        rowsModel.value = value
      }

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

    function applyRangeFilter(filterCallback: () => void) {
      const updateId = ++rangeFilterUpdateId
      isRangeFilterUpdating.value = true
      filterCallback()

      void nextTick(() => {
        if (updateId === rangeFilterUpdateId) {
          isRangeFilterUpdating.value = false
        }
      })
    }

    function mergeFilterMetadata(nextFilters: unknown) {
      const next = isRecord(nextFilters) ? nextFilters : {}
      const merged = { ...initialFilters }

      for (const [field, filter] of Object.entries(next)) {
        const initialFilter = initialFilters[field]

        if (isRecord(initialFilter)) {
          merged[field] = isRecord(filter) ? { ...initialFilter, ...filter } : initialFilter
        } else {
          merged[field] = filter
        }
      }

      return merged
    }

    expose({ resetPageInput })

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

    function createFilterCloseButton(scope: FilterSlotScope, columnHeader: string) {
      const closeButtonIcon = ({ class: iconClass }: { class?: string }) => h(TimesIcon, { class: iconClass, 'aria-hidden': true })
      return h(Button, {
        'aria-label': `Fechar filtro da coluna ${columnHeader}`,
        rounded: true,
        text: true,
        class: 'absolute right-2 top-2 z-10 min-h-11 min-w-11',
        onClick: () => scope.filterCallback()
      }, {
        icon: closeButtonIcon
      })
    }

    function renderColumnFilter(field: string, header: string, scope: ColumnFilterSlotScope): VNodeChild {
      const config = props.filterConfigs[field]

      if (!config || config.type === 'text') {
        const columnName = config?.columnName ?? header.toLocaleLowerCase()
        return h(CresDataTableTextFilter, {
          filterModel: scope.filterModel,
          filterCallback: scope.filterCallback,
          columnName,
          placeholder: config?.placeholder ?? `Filtrar ${columnName}`
        })
      }

      if (config.type === 'select') {
        return h(CresDataTableSelectFilter, {
          filterModel: scope.filterModel,
          filterCallback: scope.filterCallback,
          options: config.options,
          columnName: config.columnName ?? header.toLocaleLowerCase(),
          placeholder: config.placeholder
        })
      }

      return h(CresRangeFilter, {
        values: config.values,
        filterModel: scope.filterModel,
        filterCallback: () => applyRangeFilter(scope.filterCallback),
        minimumLabel: config.minimumLabel,
        maximumLabel: config.maximumLabel,
        step: config.step,
        valueUnit: config.valueUnit,
        description: config.description
      })
    }

    function transformColumnVNode(vnode: VNode): VNode {
      if (vnode.type === Fragment && Array.isArray(vnode.children)) {
        const transformedFragment = cloneVNode(vnode)
        transformedFragment.children = transformColumnVNodes(vnode.children as VNode[])
        return transformedFragment
      }

      const hasFilter = vnode.type === Column && vnode.props?.filter !== undefined && vnode.props.filter !== false

      if (!hasFilter) {
        return vnode
      }

      const columnSlots = (!Array.isArray(vnode.children) && typeof vnode.children === 'object' && vnode.children !== null)
        ? vnode.children as Slots
        : {}
      const customFilter = columnSlots.filter
      const customFilterHeader = columnSlots.filterheader
      const customFilterApply = columnSlots.filterapply
      const header = String(vnode.props?.header ?? '')
      const field = String(vnode.props?.filterField ?? vnode.props?.field ?? '')
      const transformedColumn = cloneVNode(vnode, { showClearButton: false, showApplyButton: true })

      transformedColumn.children = {
        ...columnSlots,
        filter: customFilter ?? ((scope: ColumnFilterSlotScope) => renderColumnFilter(field, header, scope)),
        filterheader: (scope: Record<string, unknown>) => h('div', {
          class: 'flex min-h-11 w-full min-w-0 items-center pr-12'
        }, customFilterHeader
          ? customFilterHeader(scope)
          : h('span', { class: 'min-w-0 truncate font-semibold text-slate-800' }, header)),
        filterapply: customFilterApply ?? ((scope: FilterSlotScope) => createFilterCloseButton(scope, header))
      }

      return transformedColumn
    }

    function transformColumnVNodes(vnodes: VNode[]) {
      return vnodes.map(transformColumnVNode)
    }

    function renderPageButton(label: string, disabled: boolean, Icon: Component, callback: (event: Event) => void) {
      return h(Button, {
        'aria-label': label,
        rounded: true,
        text: true,
        disabled,
        class: 'min-h-11 min-w-11',
        onClick: (event: Event) => navigatePage(callback, event)
      }, {
        icon: ({ class: iconClass }: { class?: string }) => h(Icon, { class: iconClass, 'aria-hidden': true })
      })
    }

    function renderPaginator(paginator: PaginatorSlotProps): VNodeChild {
      const customPaginator = slots.paginatorcontainer?.(paginator)

      if (customPaginator) {
        return customPaginator
      }

      const pageCount = paginator.pageCount ?? 0
      const summary = slots['paginator-summary']?.(paginator) ?? `Mostrando ${paginator.totalRecords === 0 ? 0 : paginator.first} a ${paginator.last} de ${paginator.totalRecords} ${paginator.totalRecords === 1 ? props.recordLabel : props.recordLabelPlural}`
      const pageInputKeyup = (event: KeyboardEvent) => {
        if (event.key === 'Enter') {
          jumpToPage(event, pageCount, paginator.changePageCallback)
        }
      }

      return h('div', { class: 'flex w-full flex-wrap items-center justify-between gap-3 px-3 py-3' }, [
        h('span', {
          class: 'text-sm text-slate-700',
          role: 'status',
          'aria-live': 'polite',
          'aria-atomic': 'true',
          'aria-busy': isRangeFilterUpdating.value || Boolean(attrs.loading)
        }, summary),
        h('div', { class: 'flex flex-wrap items-center gap-2' }, [
          h('div', { class: 'flex items-center gap-2' }, [
            h('span', { id: pageSizeLabelId, class: 'text-sm text-slate-700' }, props.pageSizeLabel),
            h(Select, {
              modelValue: paginator.rows,
              options: props.rowsPerPageOptions,
              'aria-labelledby': pageSizeLabelId,
              class: 'w-24',
              'onUpdate:modelValue': (value: number) => changeRows(value, paginator.pageCount, paginator.rowChangeCallback)
            })
          ]),
          renderPageButton('Primeira página', paginator.page <= 0, AngleDoubleLeftIcon, paginator.firstPageCallback),
          renderPageButton('Página anterior', paginator.page <= 0, AngleLeftIcon, paginator.prevPageCallback),
          h('span', { class: 'min-w-24 text-center text-sm text-slate-700' }, `Página ${paginator.page + 1} de ${displayPageCount(pageCount)}`),
          renderPageButton('Próxima página', paginator.page >= pageCount - 1, AngleRightIcon, paginator.nextPageCallback),
          renderPageButton('Última página', paginator.page >= pageCount - 1, AngleDoubleRightIcon, paginator.lastPageCallback),
          h(InputText, {
            modelValue: jumpToPageInput.value,
            type: 'number',
            inputmode: 'numeric',
            min: 1,
            max: displayPageCount(pageCount),
            placeholder: 'Página',
            'aria-label': props.pageJumpLabel,
            class: 'w-24',
            'onUpdate:modelValue': (value: string) => {
              jumpToPageInput.value = value
            },
            onKeyup: pageInputKeyup,
            onBlur: (event: FocusEvent) => jumpToPage(event, pageCount, paginator.changePageCallback)
          })
        ])
      ])
    }

    function createDataTableSlots() {
      const forwardedSlots = Object.fromEntries(
        Object.entries(slots).filter(([slotName]) => !['default', 'paginatorcontainer', 'paginator-summary'].includes(slotName))
      )

      return {
        ...forwardedSlots,
        default: () => transformColumnVNodes(slots.default?.() ?? []),
        paginatorcontainer: (paginator: PaginatorSlotProps) => renderPaginator(paginator)
      }
    }

    return () => h('div', {
      class: props.containerClass,
      onFocusin: keepFocusedCellVisible
    }, [h(DataTable, {
      ...attrs,
      first: firstModel.value,
      rows: rowsModel.value,
      rowsPerPageOptions: props.rowsPerPageOptions,
      'onUpdate:first': (value: number) => {
        firstModel.value = value
      },
      'onUpdate:rows': (value: number) => {
        rowsModel.value = value
      },
      'onUpdate:filters': (value: unknown) => {
        emit('update:filters', mergeFilterMetadata(value))
      }
    }, createDataTableSlots())])
  }
})
</script>
