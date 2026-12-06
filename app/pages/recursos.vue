<script setup lang="ts">
import { computed, nextTick, onMounted, onUnmounted, ref, watch } from 'vue'
import { FilterMatchMode } from '@primevue/core/api'
import FilterSlashIcon from '@primevue/icons/filterslash'
import SearchIcon from '@primevue/icons/search'
import TimesIcon from '@primevue/icons/times'
import Button from 'primevue/button'
import Column from 'primevue/column'
import type { DataTableFilterMeta, DataTableFilterMetaData } from 'primevue/datatable'
import Dialog from 'primevue/dialog'
import IconField from 'primevue/iconfield'
import InputIcon from 'primevue/inputicon'
import InputText from 'primevue/inputtext'
import Select from 'primevue/select'
import Skeleton from 'primevue/skeleton'
import Tag from 'primevue/tag'
import { RANGE_WITHIN_FILTER_MODE } from '../utils/rangeFilter'

useSeoMeta({
  title: 'Recursos | CRES',
  description: 'Explore recursos educacionais demonstrativos sobre sustentabilidade para o público juvenil.'
})

interface Resource {
  id: number
  title: string
  description: string
  theme: string
  mediaType: string
  ageRange: string
  link: string
  license: string
}

interface ResourceFilters extends DataTableFilterMeta {
  global: DataTableFilterMetaData
  title: DataTableFilterMetaData
  theme: DataTableFilterMetaData
  mediaType: DataTableFilterMetaData
  ageRange: DataTableFilterMetaData
  license: DataTableFilterMetaData
}

const sampleResources: Resource[] = [
  {
    id: 1,
    title: 'O clima no nosso bairro',
    description: 'Observe como árvores, calçadas e construções influenciam a temperatura perto de casa.',
    theme: 'Clima e energia',
    mediaType: 'Vídeo',
    ageRange: '12 a 15 anos',
    link: 'https://example.org/cres/recursos/clima-no-nosso-bairro',
    license: 'CC BY 4.0'
  },
  {
    id: 2,
    title: 'Energia em movimento',
    description: 'Um jogo para descobrir como diferentes fontes de energia chegam até a comunidade.',
    theme: 'Clima e energia',
    mediaType: 'Jogo',
    ageRange: '10 a 14 anos',
    link: 'https://example.org/cres/recursos/energia-em-movimento',
    license: 'CC BY-SA 4.0'
  },
  {
    id: 3,
    title: 'A viagem de uma gota d’água',
    description: 'Acompanhe o caminho da água da nascente até as casas e os rios.',
    theme: 'Água e comunidades',
    mediaType: 'Animação',
    ageRange: '10 a 13 anos',
    link: 'https://example.org/cres/recursos/viagem-da-gota',
    license: 'CC BY 4.0'
  },
  {
    id: 4,
    title: 'Quem vive na floresta?',
    description: 'Conheça relações entre plantas, animais e pessoas que protegem a biodiversidade.',
    theme: 'Natureza e biodiversidade',
    mediaType: 'Guia',
    ageRange: '12 a 16 anos',
    link: 'https://example.org/cres/recursos/quem-vive-na-floresta',
    license: 'CC BY-NC 4.0'
  },
  {
    id: 5,
    title: 'Missão: cuidar do mangue',
    description: 'Resolva desafios sobre os manguezais e as comunidades que vivem perto deles.',
    theme: 'Natureza e biodiversidade',
    mediaType: 'Jogo',
    ageRange: '11 a 15 anos',
    link: 'https://example.org/cres/recursos/cuidar-do-mangue',
    license: 'CC BY-SA 4.0'
  },
  {
    id: 6,
    title: 'Da nascente ao oceano',
    description: 'Uma conversa sobre bacias hidrográficas, uso da água e cuidado coletivo.',
    theme: 'Água e comunidades',
    mediaType: 'Podcast',
    ageRange: '14 a 18 anos',
    link: 'https://example.org/cres/recursos/nascente-ao-oceano',
    license: 'CC BY 4.0'
  },
  {
    id: 7,
    title: 'Detetives dos resíduos',
    description: 'Investigue o que é descartado na escola e proponha formas de reduzir o lixo.',
    theme: 'Consumo e resíduos',
    mediaType: 'Atividade interativa',
    ageRange: '10 a 14 anos',
    link: 'https://example.org/cres/recursos/detetives-dos-residuos',
    license: 'CC BY 4.0'
  },
  {
    id: 8,
    title: 'A segunda vida dos objetos',
    description: 'Ideias para reparar, compartilhar e reaproveitar objetos do cotidiano.',
    theme: 'Consumo e resíduos',
    mediaType: 'Guia',
    ageRange: '12 a 16 anos',
    link: 'https://example.org/cres/recursos/segunda-vida-dos-objetos',
    license: 'Domínio público'
  },
  {
    id: 9,
    title: 'Uma horta em cada escola',
    description: 'Planeje uma horta escolar e aprenda sobre solo, alimentos e trabalho em grupo.',
    theme: 'Alimentação sustentável',
    mediaType: 'Sequência didática',
    ageRange: '11 a 15 anos',
    link: 'https://example.org/cres/recursos/horta-em-cada-escola',
    license: 'CC BY-SA 4.0'
  },
  {
    id: 10,
    title: 'Cidade fresca, cidade viva',
    description: 'Uma atividade para pensar em sombra, áreas verdes e espaços públicos mais agradáveis.',
    theme: 'Cidades sustentáveis',
    mediaType: 'Infográfico',
    ageRange: '13 a 17 anos',
    link: 'https://example.org/cres/recursos/cidade-fresca',
    license: 'CC BY 4.0'
  },
  {
    id: 11,
    title: 'A trilha do alimento',
    description: 'Siga a jornada dos alimentos e conheça escolhas que valorizam a produção local.',
    theme: 'Alimentação sustentável',
    mediaType: 'Atividade interativa',
    ageRange: '12 a 16 anos',
    link: 'https://example.org/cres/recursos/trilha-do-alimento',
    license: 'CC BY-NC 4.0'
  },
  {
    id: 12,
    title: 'Justiça climática em debate',
    description: 'Textos e perguntas para conversar sobre impactos climáticos e desigualdades.',
    theme: 'Clima e energia',
    mediaType: 'Texto',
    ageRange: '15 a 18 anos',
    link: 'https://example.org/cres/recursos/justica-climatica',
    license: 'CC BY 4.0'
  }
]

const themes = [...new Set(sampleResources.map((resource) => resource.theme))]
const mediaTypes = [...new Set(sampleResources.map((resource) => resource.mediaType))]
const licenses = [...new Set(sampleResources.map((resource) => resource.license))]
const resources = ref<Resource[]>([...sampleResources])
const ageRangeValues = computed(() => resources.value.map((resource) => resource.ageRange))
const isLoading = ref(true)
const pageSize = ref(10)
const firstRecord = ref(0)
const resourceTable = ref<{ resetPageInput: () => void } | null>(null)
const selectedResource = ref<Resource | null>(null)
const resourceDetailsVisible = ref(false)
const resourceDetailsDialogId = 'cres-resource-detail-dialog'
let loadingTimer: ReturnType<typeof setTimeout> | undefined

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
const globalFilterFields: (keyof Resource)[] = ['title', 'description', 'theme', 'mediaType', 'ageRange', 'license']
const hasActiveFilters = computed(() => Boolean(filters.value.global.value || filters.value.title.value || filters.value.theme.value || filters.value.mediaType.value || filters.value.ageRange?.value || filters.value.license.value))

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

function openResourceDetails(resource: Resource) {
  selectedResource.value = resource
  resourceDetailsVisible.value = true
}

function isResourceDetailsOpenFor(resource: Resource) {
  return resourceDetailsVisible.value && selectedResource.value?.id === resource.id
}

onMounted(() => {
  loadingTimer = setTimeout(() => {
    isLoading.value = false
  }, 450)
})

onUnmounted(() => {
  if (loadingTimer) {
    clearTimeout(loadingTimer)
  }
})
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

        <CresDataTable
          ref="resourceTable"
          v-model:filters="filters"
          :value="resources"
          :rows-per-page-options="[5, 10, 20, 50, 100, 200, 500]"
          page-size-label="Recursos por página"
          record-label="recurso"
          record-label-plural="recursos"
          data-key="id"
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
          state-key="cres-resources-table-state-v5"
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
              Nenhum recurso encontrado. Altere a busca ou os filtros.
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

            <template #filter="{ filterModel, filterCallback }">
              <InputText
                v-model="filterModel.value"
                type="search"
                placeholder="Filtrar título"
                aria-label="Filtrar título dos recursos"
                class="w-full"
                @input="filterCallback()"
              />
            </template>
          </Column>

          <Column header="Tema" field="theme" sortable filter :show-filter-match-modes="false" class="min-w-56">
            <template #body="{ data }">
              <span class="text-slate-800">{{ data.theme }}</span>
            </template>

            <template #loading>
              <Skeleton width="82%" height="0.9rem" aria-hidden="true" />
            </template>

            <template #filter="{ filterModel, filterCallback }">
              <Select
                v-model="filterModel.value"
                :options="themes"
                placeholder="Todos os temas"
                aria-label="Filtrar recursos por tema"
                show-clear
                append-to="self"
                class="w-full"
                @change="filterCallback()"
              />
            </template>
          </Column>

          <Column header="Formato" field="mediaType" sortable filter :show-filter-match-modes="false" class="min-w-44">
            <template #body="{ data }">
              <Tag :value="data.mediaType" severity="info" />
            </template>

            <template #loading>
                <Skeleton width="5.5rem" height="1.6rem" aria-hidden="true" />
            </template>

            <template #filter="{ filterModel, filterCallback }">
              <Select
                v-model="filterModel.value"
                :options="mediaTypes"
                placeholder="Todos os formatos"
                aria-label="Filtrar recursos por formato"
                show-clear
                append-to="self"
                class="w-full"
                @change="filterCallback()"
              />
            </template>
          </Column>

          <Column header="Faixa etária" field="ageRange" sortable filter :filter-match-mode="RANGE_WITHIN_FILTER_MODE" :show-filter-match-modes="false" class="min-w-52">
            <template #body="{ data }">
              <span class="text-slate-800">{{ data.ageRange }}</span>
            </template>

            <template #loading>
              <Skeleton width="6.5rem" height="0.9rem" aria-hidden="true" />
            </template>

            <template #filter="{ filterModel, filterCallback }">
              <CresRangeFilter
                :values="ageRangeValues"
                :filter-model="filterModel"
                :filter-callback="filterCallback"
                minimum-label="Idade mínima"
                maximum-label="Idade máxima"
                value-unit="anos"
              />
            </template>

            <template #filterapply="{ filterCallback }">
              <Button
                aria-label="Fechar filtro"
                rounded
                text
                class="absolute right-2 top-2 z-10 min-h-11 min-w-11"
                @click="filterCallback()"
              >
                <template #icon>
                  <TimesIcon aria-hidden="true" />
                </template>
              </Button>
            </template>
          </Column>

          <Column header="Licença" field="license" sortable filter :show-filter-match-modes="false" class="min-w-44">
            <template #body="{ data }">
              <span class="text-sm text-slate-800">{{ data.license }}</span>
            </template>

            <template #loading>
              <Skeleton width="6.5rem" height="0.9rem" aria-hidden="true" />
            </template>

            <template #filter="{ filterModel, filterCallback }">
              <Select
                v-model="filterModel.value"
                :options="licenses"
                placeholder="Todas as licenças"
                aria-label="Filtrar recursos por licença"
                show-clear
                append-to="self"
                class="w-full"
                @change="filterCallback()"
              />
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
                <dd class="mt-1 leading-6 text-slate-700">{{ selectedResource.ageRange }}</dd>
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
