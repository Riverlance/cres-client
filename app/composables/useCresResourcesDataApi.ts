import { computed, nextTick, onScopeDispose, ref, watch, type Ref } from 'vue'
import { FilterMatchMode } from '@primevue/core/api'
import type { DataTableFilterMeta, DataTableFilterMetaData, DataTableSortMeta } from 'primevue/datatable'
import { parseNumericRange, RANGE_WITHIN_FILTER_MODE, type NumericRange } from '../utils/rangeFilter'
import { useCresResourcesApi, type ResourceApiRecord, type ResourceListQuery } from './useCresResourcesApi'

export interface Resource {
  id: number
  title: string
  description: string
  theme: string
  mediaType: string
  ageRange: NumericRange
  link: string
  license: string
}

export interface ResourceRow extends Resource {
  ageRangeLabel: string
}

export interface ResourceFilters extends DataTableFilterMeta {
  global: DataTableFilterMetaData
  title: DataTableFilterMetaData
  theme: DataTableFilterMetaData
  mediaType: DataTableFilterMetaData
  ageRange: DataTableFilterMetaData
  license: DataTableFilterMetaData
}

export function createResourceFilters(): ResourceFilters {
  return {
    global: { value: null, matchMode: FilterMatchMode.CONTAINS },
    title: { value: null, matchMode: FilterMatchMode.CONTAINS },
    theme: { value: null, matchMode: FilterMatchMode.EQUALS },
    mediaType: { value: null, matchMode: FilterMatchMode.EQUALS },
    ageRange: { value: null, matchMode: RANGE_WITHIN_FILTER_MODE },
    license: { value: null, matchMode: FilterMatchMode.EQUALS }
  }
}

export async function useCresResourcesDataApi(
  filters: Ref<ResourceFilters>,
  firstRecord: Ref<number>,
  pageSize: Ref<number>,
  multiSortMeta: Ref<DataTableSortMeta[]>
) {
  const resourceApi = useCresResourcesApi()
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
  const resourceRows = computed<ResourceRow[]>(() => {
    if (resourceListError.value) return []

    return (resourceList.value?.items ?? []).map((resource) => {
      const mappedResource = mapResource(resource)

      return {
        ...mappedResource,
        ageRangeLabel: formatAgeRange(mappedResource.ageRange)
      }
    })
  })
  const totalRecords = computed(() => resourceListError.value ? 0 : resourceList.value?.total ?? 0)
  const themes = computed(() => filterOptions.value?.themes ?? [])
  const mediaTypes = computed(() => filterOptions.value?.media_types ?? [])
  const licenses = computed(() => filterOptions.value?.licenses ?? [])
  const ageRangeValues = computed<NumericRange[]>(() => {
    const minimum = filterOptions.value?.age_range.min
    const maximum = filterOptions.value?.age_range.max

    return minimum !== null && maximum !== null ? [[minimum, maximum]] : []
  })
  const isLoading = computed(() => isRequestDebouncing.value || resourceListPending.value || filterOptionsPending.value)
  const hasLoadError = computed(() => Boolean(resourceListError.value || filterOptionsError.value))
  const selectedResource = ref<Resource | null>(null)
  const resourceDetailsVisible = ref(false)
  const resourceDetailsError = ref(false)
  const resourceDetailsDialogId = 'cres-resource-detail-dialog'
  let resourceDetailsRequestId = 0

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

  return {
    ageRangeValues,
    formatAgeRange,
    hasLoadError,
    isLoading,
    licenses,
    mediaTypes,
    openResourceDetails,
    resourceDetailsDialogId,
    resourceDetailsError,
    resourceDetailsVisible,
    resourceListError,
    resourceRows,
    retryLoadResources,
    selectedResource,
    themes,
    totalRecords,
    isResourceDetailsOpenFor
  }
}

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
