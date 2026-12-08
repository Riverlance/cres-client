<script setup lang="ts">
import { computed, nextTick, ref, watch } from 'vue'
import FilterSlashIcon from '@primevue/icons/filterslash'
import SearchIcon from '@primevue/icons/search'
import TimesIcon from '@primevue/icons/times'
import Button from 'primevue/button'
import Column from 'primevue/column'
import type { DataTableSortMeta } from 'primevue/datatable'
import IconField from 'primevue/iconfield'
import InputIcon from 'primevue/inputicon'
import InputText from 'primevue/inputtext'
import Skeleton from 'primevue/skeleton'
import Tag from 'primevue/tag'
import { RANGE_WITHIN_FILTER_MODE, type NumericRange } from '../utils/rangeFilter'
import { createResourceFilters, type ResourceFilters, type ResourceRow } from '../composables/useCresResourcesDataApi'

const props = defineProps<{
  resources: ResourceRow[]
  totalRecords: number
  loading: boolean
  resourceListError: boolean
  themes: string[]
  mediaTypes: string[]
  licenses: string[]
  ageRangeValues: NumericRange[]
  resourceDetailsDialogId: string
  resourceDetailsVisible: boolean
  selectedResourceId: number | null
}>()

const emit = defineEmits<{
  selectResource: [resource: ResourceRow]
}>()

const filters = defineModel<ResourceFilters>('filters', { required: true })
const firstRecord = defineModel<number>('first', { required: true })
const pageSize = defineModel<number>('rows', { required: true })
const multiSortMeta = defineModel<DataTableSortMeta[]>('multiSortMeta', { required: true })
const table = ref<{ resetPageInput: () => void } | null>(null)
const searchQuery = ref('')
const hasSearchText = computed(() => searchQuery.value.trim().length > 0)
const globalFilterFields: (keyof ResourceRow)[] = ['title', 'description', 'theme', 'mediaType', 'ageRangeLabel', 'license']
const hasActiveFilters = computed(() => Boolean(filters.value.global.value || filters.value.title.value || filters.value.theme.value || filters.value.mediaType.value || filters.value.ageRange?.value || filters.value.license.value))
const resourceFilterConfigs = computed(() => ({
  title: { type: 'text' as const, columnName: 'título', placeholder: 'Filtrar título' },
  theme: { type: 'select' as const, options: props.themes, columnName: 'tema', placeholder: 'Todos os temas' },
  mediaType: { type: 'select' as const, options: props.mediaTypes, columnName: 'formato', placeholder: 'Todos os formatos' },
  ageRange: {
    type: 'range' as const,
    values: props.ageRangeValues,
    minimumLabel: 'Idade mínima',
    maximumLabel: 'Idade máxima',
    valueUnit: 'anos'
  },
  license: { type: 'select' as const, options: props.licenses, columnName: 'licença', placeholder: 'Todas as licenças' }
}))

watch(() => filters.value.global.value, (value) => {
  searchQuery.value = typeof value === 'string' ? value : ''
}, { immediate: true })

watch(searchQuery, (value) => {
  if (value.trim() === '' && filters.value.global.value !== null) {
    filters.value.global.value = null
    resetPage()
  }
})

watch(filters, () => {
  if (firstRecord.value !== 0) resetPage()
}, { deep: true, flush: 'sync' })

function resetPage() {
  firstRecord.value = 0
  table.value?.resetPageInput()
}

function resetFilters() {
  filters.value = createResourceFilters()
  resetPage()
}

function applySearch() {
  const query = searchQuery.value.trim()
  searchQuery.value = query
  const nextValue = query || null

  if (filters.value.global.value !== nextValue) {
    filters.value.global.value = nextValue
    resetPage()
  }
}

async function clearSearch() {
  searchQuery.value = ''

  if (filters.value.global.value !== null) {
    filters.value.global.value = null
    resetPage()
  }

  await nextTick()
  document.getElementById('resource-search')?.focus()
}
</script>

<template>
  <CresDataTable
    ref="table"
    v-model:filters="filters"
    v-model:multi-sort-meta="multiSortMeta"
    :value="resources"
    :total-records="totalRecords"
    lazy
    :rows-per-page-options="[1, 2, 3, 5, 10, 20, 50, 100, 200, 500]"
    page-size-label="Recursos por página"
    record-label="recurso"
    record-label-plural="recursos"
    data-key="id"
    :filter-configs="resourceFilterConfigs"
    sort-mode="multiple"
    removable-sort
    paginator
    v-model:first="firstRecord"
    v-model:rows="pageSize"
    filter-display="menu"
    :global-filter-fields="globalFilterFields"
    :loading="loading"
    filter-locale="pt-BR"
    striped-rows
    scrollable
    state-storage="session"
    state-key="cres-resources-table-state-v7"
    table-class="min-w-[76rem]"
    :table-props="{ 'aria-label': 'Lista de recursos educacionais' }"
    class="resources-table"
  >
    <template #header>
      <div class="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div class="flex flex-wrap items-center gap-2">
          <Button
            label="Limpar filtros"
            severity="secondary"
            variant="outlined"
            :disabled="!hasActiveFilters"
            @click="resetFilters"
          >
            <template #icon>
              <FilterSlashIcon aria-hidden="true" />
            </template>
          </Button>
        </div>

        <form role="search" aria-label="Busca de recursos" class="w-full min-w-0 lg:w-96 lg:flex-none" @submit.prevent="applySearch">
          <div class="relative w-full">
            <IconField class="w-full min-w-0">
              <InputIcon>
                <SearchIcon aria-hidden="true" />
              </InputIcon>
              <InputText
                id="resource-search"
                v-model="searchQuery"
                type="text"
                inputmode="search"
                enterkeyhint="search"
                placeholder="Buscar nos recursos"
                aria-label="Buscar nos recursos por título, descrição, tema, formato, faixa etária ou licença"
                class="w-full pr-24"
              />
            </IconField>
            <div v-if="hasSearchText" class="absolute inset-y-0 right-1 z-10 flex items-center gap-1">
              <Button
                type="button"
                aria-label="Limpar busca"
                severity="secondary"
                text
                rounded
                class="min-h-10 min-w-10"
                @click="clearSearch"
              >
                <template #icon>
                  <TimesIcon aria-hidden="true" />
                </template>
              </Button>
              <Button
                type="submit"
                aria-label="Buscar recursos"
                text
                rounded
                class="min-h-10 min-w-10"
              >
                <template #icon>
                  <span class="font-material text-xl" aria-hidden="true">send</span>
                </template>
              </Button>
            </div>
          </div>
        </form>
      </div>
    </template>

    <template #empty>
      <div class="py-8 text-center text-slate-700">
        <template v-if="resourceListError">
          Não foi possível carregar os recursos.
        </template>
        <template v-else-if="hasActiveFilters">
          Nenhum recurso corresponde à busca ou aos filtros.
        </template>
        <template v-else>
          Não há recursos disponíveis no momento.
        </template>
      </div>
    </template>

    <Column header="Recurso" field="title" sortable filter :show-filter-match-modes="false" class="min-w-80">
      <template #body="{ data }">
        <div class="flex flex-col gap-1 py-1">
          <Button
            type="button"
            link
            :aria-label="`Ver detalhes de ${data.title}`"
            aria-haspopup="dialog"
            :aria-controls="resourceDetailsVisible && selectedResourceId === data.id ? resourceDetailsDialogId : undefined"
            :aria-expanded="resourceDetailsVisible && selectedResourceId === data.id"
            class="min-h-11 max-w-full justify-start whitespace-normal break-words px-0 text-left font-semibold text-blue-900 hover:text-blue-950 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700"
            @click="emit('selectResource', data)"
          >
            <span class="underline decoration-blue-900 underline-offset-4">{{ data.title }}</span>
          </Button>
          <span class="min-w-0 whitespace-normal break-words text-sm leading-6 text-slate-700">{{ data.description }}</span>
        </div>
      </template>

      <template #loading>
        <div class="flex flex-col gap-2" aria-hidden="true">
          <Skeleton width="72%" height="1rem" />
          <Skeleton width="94%" height="0.9rem" />
          <Skeleton width="64%" height="0.9rem" />
        </div>
      </template>
    </Column>

    <Column header="Tema" field="theme" sortable filter :show-filter-match-modes="false" class="min-w-56">
      <template #body="{ data }">
        <span class="text-slate-800">{{ data.theme }}</span>
      </template>

      <template #loading>
        <Skeleton width="82%" height="0.9rem" aria-hidden="true" />
      </template>
    </Column>

    <Column header="Formato" field="mediaType" sortable filter :show-filter-match-modes="false" class="min-w-44">
      <template #body="{ data }">
        <Tag :value="data.mediaType" severity="info" />
      </template>

      <template #loading>
        <Skeleton width="5.5rem" height="1.6rem" aria-hidden="true" />
      </template>
    </Column>

    <Column header="Faixa etária" field="ageRange" sort-field="ageRangeLabel" sortable filter :filter-match-mode="RANGE_WITHIN_FILTER_MODE" :show-filter-match-modes="false" class="min-w-52">
      <template #body="{ data }">
        <span class="text-slate-800">{{ data.ageRangeLabel }}</span>
      </template>

      <template #loading>
        <Skeleton width="6.5rem" height="0.9rem" aria-hidden="true" />
      </template>
    </Column>

    <Column header="Licença" field="license" sortable filter :show-filter-match-modes="false" class="min-w-44">
      <template #body="{ data }">
        <span class="text-sm text-slate-800">{{ data.license }}</span>
      </template>

      <template #loading>
        <Skeleton width="6.5rem" height="0.9rem" aria-hidden="true" />
      </template>
    </Column>

    <Column header="Link" class="min-w-40">
      <template #body="{ data }">
        <a
          :href="data.link"
          target="_blank"
          rel="noopener noreferrer"
          :aria-label="`Abrir ${data.title}, link demonstrativo, em nova aba`"
          class="inline-flex min-h-11 items-center gap-2 rounded-sm font-medium text-blue-800 hover:text-blue-950 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700"
        >
          <span class="underline underline-offset-4">Acessar recurso</span>
          <span class="font-material text-sm" aria-hidden="true">open_in_new</span>
        </a>
      </template>

      <template #loading>
        <Skeleton width="7.5rem" height="0.9rem" aria-hidden="true" />
      </template>
    </Column>
  </CresDataTable>
</template>
