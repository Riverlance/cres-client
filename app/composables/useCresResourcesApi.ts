import type { NumericRange } from '../utils/rangeFilter'



export interface ResourceApiRecord {
  id: number
  title: string
  description: string
  theme: string
  media_type: string
  age_range: NumericRange
  link: string
  license: string
}

export interface ResourceListResponse {
  items: ResourceApiRecord[]
  total: number
  page: number
  page_size: number
  total_pages: number
}

export interface ResourceFilterOptionsResponse {
  themes: string[]
  media_types: string[]
  licenses: string[]
  age_range: {
    min: number | null
    max: number | null
  }
}

export interface ResourceListQuery {
  page: number
  page_size: number
  search?: string
  title?: string
  theme?: string
  media_type?: string
  age_min?: number
  age_max?: number
  license?: string
  sort?: string[]
}



export function useCresResourcesApi() {
  const runtimeConfig = useRuntimeConfig()
  const apiBaseUrl = String(runtimeConfig.public.apiBaseUrl).replace(/\/+$/, '')

  return {
    listResources(query: ResourceListQuery, signal?: AbortSignal) {
      return $fetch<ResourceListResponse>(`${apiBaseUrl}/resources`, { query, signal })
    },
    getFilterOptions() {
      return $fetch<ResourceFilterOptionsResponse>(`${apiBaseUrl}/resources/filter-options`)
    },
    getResource(resourceId: number) {
      return $fetch<ResourceApiRecord>(`${apiBaseUrl}/resources/${resourceId}`)
    }
  }
}
