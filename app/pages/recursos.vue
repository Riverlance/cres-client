<script setup lang="ts">
import { computed, nextTick, onScopeDispose, ref, watch } from 'vue'
import { FilterMatchMode } from '@primevue/core/api'
import FilterSlashIcon from '@primevue/icons/filterslash'
import SearchIcon from '@primevue/icons/search'
import TimesIcon from '@primevue/icons/times'
import Button from 'primevue/button'
import Column from 'primevue/column'
import type { DataTableFilterMeta, DataTableFilterMetaData, DataTableSortMeta } from 'primevue/datatable'
import Dialog from 'primevue/dialog'
import IconField from 'primevue/iconfield'
import InputIcon from 'primevue/inputicon'
import InputText from 'primevue/inputtext'
import Skeleton from 'primevue/skeleton'
import Tag from 'primevue/tag'
import { RANGE_WITHIN_FILTER_MODE, parseNumericRange, type NumericRange } from '../utils/rangeFilter'
import { useCresResourcesApi, type ResourceApiRecord, type ResourceListQuery } from '../composables/useCresResourcesApi'

useSeoMeta({
  title: 'Recursos | CRES',
  description: 'Explore recursos educacionais sobre sustentabilidade para o público juvenil.'
})

interface Resource {
  id: number
  title: string
  description: string
  theme: string
  mediaType: string
  ageRange: NumericRange
  link: string
  license: string
}

interface ResourceRow extends Resource {
  ageRangeLabel: string
}

interface ResourceFilters extends DataTableFilterMeta {
  global: DataTableFilterMetaData
  title: DataTableFilterMetaData
  theme: DataTableFilterMetaData
  mediaType: DataTableFilterMetaData
  ageRange: DataTableFilterMetaData
  license: DataTableFilterMetaData
}

const resourceApi = useCresResourcesApi()
const pageSize = ref(10)
const firstRecord = ref(0)
const multiSortMeta = ref<DataTableSortMeta[]>([])
const resourceTable = ref<{ resetPageInput: () => void } | null>(null)
const selectedResource = ref<Resource | null>(null)
const resourceDetailsVisible = ref(false)
const resourceDetailsError = ref(false)
const resourceDetailsDialogId = 'cres-resource-detail-dialog'
let resourceDetailsRequestId = 0

const createFilters = (): ResourceFilters => ({
  global: { value: null, matchMode: FilterMatchMode.CONTAINS },
  title: { value: null, matchMode: FilterMatchMode.CONTAINS },
  theme: { value: null, matchMode: FilterMatchMode.EQUALS },
  mediaType: { value: null, matchMode: FilterMatchMode.EQUALS },
  ageRange: { value: null, matchMode: RANGE_WITHIN_FILTER_MODE },
  license: { value: null, matchMode: FilterMatchMode.EQUALS }
})

const filters = ref<ResourceFilters>(createFilters())
const searchQuery = ref('')
const hasSearchText = computed(() => searchQuery.value.trim().length > 0)
const globalFilterFields: (keyof ResourceRow)[] = ['title', 'description', 'theme', 'mediaType', 'ageRangeLabel', 'license']
const hasActiveFilters = computed(() => Boolean(filters.value.global.value || filters.value.title.value || filters.value.theme.value || filters.value.mediaType.value || filters.value.ageRange?.value || filters.value.license.value))
const sortFieldMap: Record<string, string> = {
  title: 'title',
  theme: 'theme',
  mediaType: 'media_type',
  ageRangeLabel: 'age_range',
  license: 'license'
}

function getTextFilterValue(field: 'global' | 'title' | 'theme' | 'mediaType' | 'license') {
  const value = filters.value[field].value
  return typeof value === 'string' && value.trim() ? value.trim() : undefined
}

const requestParams = computed<ResourceListQuery>(() => {
  const query: ResourceListQuery = {
    page: Math.floor(firstRecord.value / pageSize.value) + 1,
    page_size: pageSize.value
  }
  const search = getTextFilterValue('global')
  const title = getTextFilterValue('title')
  const theme = getTextFilterValue('theme')
  const mediaType = getTextFilterValue('mediaType')
  const license = getTextFilterValue('license')
  const ageRange = parseNumericRange(filters.value.ageRange.value)
  const sort = multiSortMeta.value.flatMap(({ field, order }) => {
    const apiField = typeof field === 'string' ? sortFieldMap[field] : undefined

    if (!apiField || (order !== 1 && order !== -1)) {
      return []
    }

    return [`${apiField}:${order === 1 ? 'asc' : 'desc'}`]
  })

  if (search) query.search = search
  if (title) query.title = title
  if (theme) query.theme = theme
  if (mediaType) query.media_type = mediaType
  if (license) query.license = license
  if (ageRange) {
    query.age_min = ageRange[0]
    query.age_max = ageRange[1]
  }
  if (sort.length > 0) query.sort = sort

  return query
})
const requestParamsForFetch = ref<ResourceListQuery>({ ...requestParams.value })
const isRequestDebouncing = ref(false)
let requestParamsTimer: ReturnType<typeof setTimeout> | undefined

watch(requestParams, (query) => {
  if (requestParamsTimer) clearTimeout(requestParamsTimer)
  isRequestDebouncing.value = true

  requestParamsTimer = setTimeout(async () => {
    requestParamsForFetch.value = query
    await nextTick()
    isRequestDebouncing.value = false
  }, 250)
})

onScopeDispose(() => {
  if (requestParamsTimer) clearTimeout(requestParamsTimer)
})

const resourceListRequest = useAsyncData(
  'cres-resources-list',
  (_nuxtApp, { signal }) => resourceApi.listResources(requestParamsForFetch.value, signal),
  {
    watch: [requestParamsForFetch],
    default: () => ({ items: [], total: 0, page: 1, page_size: 10, total_pages: 0 })
  }
)
const filterOptionsRequest = useAsyncData(
  'cres-resource-filter-options',
  () => resourceApi.getFilterOptions(),
  {
    default: () => ({
      themes: [],
      media_types: [],
      licenses: [],
      age_range: { min: null, max: null }
    })
  }
)
const [resourceListAsyncData, filterOptionsAsyncData] = await Promise.all([resourceListRequest, filterOptionsRequest])
const resourceList = resourceListAsyncData.data
const resourceListError = resourceListAsyncData.error
const resourceListPending = resourceListAsyncData.pending
const filterOptions = filterOptionsAsyncData.data
const filterOptionsError = filterOptionsAsyncData.error
const filterOptionsPending = filterOptionsAsyncData.pending
const resources = computed<Resource[]>(() => {
  if (resourceListError.value) return []

  return (resourceList.value?.items ?? []).map(mapResource)
})
const resourceRows = computed<ResourceRow[]>(() => resources.value.map((resource) => ({
  ...resource,
  ageRangeLabel: formatAgeRange(resource.ageRange)
})))
const totalRecords = computed(() => resourceListError.value ? 0 : resourceList.value?.total ?? 0)
const themes = computed(() => filterOptions.value?.themes ?? [])
const mediaTypes = computed(() => filterOptions.value?.media_types ?? [])
const licenses = computed(() => filterOptions.value?.licenses ?? [])
const ageRangeValues = computed<NumericRange[]>(() => {
  const minimum = filterOptions.value?.age_range.min
  const maximum = filterOptions.value?.age_range.max

  return minimum !== null && maximum !== null ? [[minimum, maximum]] : []
})
const resourceFilterConfigs = computed(() => ({
  title: { type: 'text' as const, columnName: 'título', placeholder: 'Filtrar título' },
  theme: { type: 'select' as const, options: themes.value, columnName: 'tema', placeholder: 'Todos os temas' },
  mediaType: { type: 'select' as const, options: mediaTypes.value, columnName: 'formato', placeholder: 'Todos os formatos' },
  ageRange: {
    type: 'range' as const,
    values: ageRangeValues.value,
    minimumLabel: 'Idade mínima',
    maximumLabel: 'Idade máxima',
    valueUnit: 'anos'
  },
  license: { type: 'select' as const, options: licenses.value, columnName: 'licença', placeholder: 'Todas as licenças' }
}))
const isLoading = computed(() => isRequestDebouncing.value || resourceListPending.value || filterOptionsPending.value)
const hasLoadError = computed(() => Boolean(resourceListError.value || filterOptionsError.value))

function formatAgeRange([minimum, maximum]: NumericRange) {
  return `${minimum} a ${maximum} anos`
}

function mapResource(resource: ResourceApiRecord): Resource {
  return {
    id: resource.id,
    title: resource.title,
    description: resource.description,
    theme: resource.theme,
    mediaType: resource.media_type,
    ageRange: resource.age_range,
    link: resource.link,
    license: resource.license
  }
}

watch(() => filters.value.global.value, (value) => {
  searchQuery.value = typeof value === 'string' ? value : ''
}, { immediate: true })

watch(searchQuery, (value) => {
  if (value.trim() === '' && filters.value.global.value !== null) {
    filters.value.global.value = null
    resetPage()
  }
})

function resetFilters() {
  filters.value = createFilters()
  resetPage()
}

function resetPage() {
  firstRecord.value = 0
  resourceTable.value?.resetPageInput()
}

watch(filters, () => {
  if (firstRecord.value !== 0) resetPage()
}, { deep: true, flush: 'sync' })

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

function isResourceDetailsOpenFor(resource: Resource) {
  return resourceDetailsVisible.value && selectedResource.value?.id === resource.id
}

async function retryLoadResources() {
  await Promise.all([resourceListAsyncData.refresh(), filterOptionsAsyncData.refresh()])
}

async function openResourceDetails(resource: Resource) {
  const requestId = ++resourceDetailsRequestId
  selectedResource.value = resource
  resourceDetailsVisible.value = true
  resourceDetailsError.value = false

  try {
    const resourceDetails = await resourceApi.getResource(resource.id)

    if (requestId === resourceDetailsRequestId) {
      selectedResource.value = mapResource(resourceDetails)
    }
  } catch {
    if (requestId === resourceDetailsRequestId) {
      resourceDetailsError.value = true
    }
  }
}

</script>

<template>
  <div class="min-h-screen bg-white font-sans text-slate-900 scheme-light">
    <Button
      as="a"
      href="#conteudo"
      label="Ir para o conteúdo principal"
      link
      class="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-md focus:bg-white focus:px-4 focus:py-3 focus:text-blue-800 focus:shadow-lg focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700"
    />

    <header>
      <CresTopNavigation active-page="resources" />
    </header>

    <main id="conteudo" tabindex="-1" class="mx-auto w-full max-w-7xl px-4 pb-12 pt-8 sm:px-6 lg:px-8">
      <section aria-labelledby="titulo-recursos">
        <div class="mb-6 max-w-3xl">
          <p class="text-sm font-bold uppercase tracking-wider text-blue-700">Catálogo CRES</p>
          <h1 id="titulo-recursos" class="mt-2 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
            Recursos educacionais
          </h1>
          <p class="mt-3 text-base leading-7 text-slate-700">
            Explore materiais para aprender sobre sustentabilidade em diferentes formatos e temas.
          </p>
        </div>

        <p v-if="isLoading" class="mb-3 text-sm font-medium text-slate-700" role="status" aria-live="polite">
          Carregando recursos.
        </p>

        <div v-if="hasLoadError" role="alert" class="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-red-300 bg-red-50 px-4 py-3 text-red-900">
          <p>Não foi possível carregar os dados do catálogo. Tente novamente.</p>
          <Button label="Tentar novamente" severity="danger" variant="outlined" :disabled="isLoading" @click="retryLoadResources" />
        </div>

        <CresDataTable
          ref="resourceTable"
          v-model:filters="filters"
          v-model:multi-sort-meta="multiSortMeta"
          :value="resourceRows"
          :total-records="totalRecords"
          lazy
          :rows-per-page-options="[5, 10, 20, 50, 100, 200, 500]"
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
          :loading="isLoading"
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
                  :aria-controls="isResourceDetailsOpenFor(data) ? resourceDetailsDialogId : undefined"
                  :aria-expanded="isResourceDetailsOpenFor(data)"
                  class="min-h-11 max-w-full justify-start whitespace-normal break-words px-0 text-left font-semibold text-blue-900 hover:text-blue-950 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700"
                  @click="openResourceDetails(data)"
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

        <Dialog
          :id="resourceDetailsDialogId"
          v-model:visible="resourceDetailsVisible"
          header="Detalhes do recurso"
          modal
          :block-scroll="true"
          :draggable="false"
          :dismissable-mask="true"
          :close-on-escape="true"
          :close-button-props="{
            'aria-label': 'Fechar detalhes do recurso',
            rounded: true,
            text: true,
            class: 'min-h-11 min-w-11 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700'
          }"
          :pt="{
            root: { class: 'w-[calc(100vw-2rem)] max-h-[calc(100dvh-2rem)] sm:w-[min(90vw,72rem)]' },
            content: { class: 'min-h-0 overflow-y-auto' }
          }"
        >
          <p v-if="resourceDetailsError" role="status" aria-live="polite" class="mb-4 text-sm text-red-800">
            Não foi possível atualizar os detalhes. Os dados carregados na lista continuam exibidos.
          </p>
          <div v-if="selectedResource" class="space-y-6">
            <p class="sr-only" tabindex="-1" autofocus>
              Detalhes do recurso: {{ selectedResource.title }}
            </p>

            <div>
              <h2
                id="cres-resource-detail-title"
                class="text-2xl font-bold tracking-tight text-slate-900"
              >
                {{ selectedResource.title }}
              </h2>
              <p class="mt-3 leading-7 text-slate-700">{{ selectedResource.description }}</p>
            </div>

            <dl class="grid grid-cols-1 gap-5 sm:grid-cols-2">
              <div>
                <dt class="font-semibold text-slate-900">Tema</dt>
                <dd class="mt-1 leading-6 text-slate-700">{{ selectedResource.theme }}</dd>
              </div>
              <div>
                <dt class="font-semibold text-slate-900">Formato</dt>
                <dd class="mt-1 leading-6 text-slate-700">{{ selectedResource.mediaType }}</dd>
              </div>
              <div>
                <dt class="font-semibold text-slate-900">Faixa etária</dt>
                <dd class="mt-1 leading-6 text-slate-700">{{ formatAgeRange(selectedResource.ageRange) }}</dd>
              </div>
              <div>
                <dt class="font-semibold text-slate-900">Licença</dt>
                <dd class="mt-1 leading-6 text-slate-700">{{ selectedResource.license }}</dd>
              </div>
              <div class="sm:col-span-2">
                <dt class="font-semibold text-slate-900">Link</dt>
                <dd class="mt-1">
                  <a
                    :href="selectedResource.link"
                    target="_blank"
                    rel="noopener noreferrer"
                    :aria-label="`Acessar recurso ${selectedResource.title}, abre em nova aba`"
                    class="inline-flex min-h-11 items-center gap-2 rounded-sm font-medium text-blue-800 underline underline-offset-4 hover:text-blue-950 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700"
                  >
                    Acessar recurso
                    <span class="font-material text-sm" aria-hidden="true">open_in_new</span>
                  </a>
                </dd>
              </div>
            </dl>
          </div>
        </Dialog>
      </section>
    </main>
  </div>
</template>
