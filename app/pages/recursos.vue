<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref, watch } from 'vue'
import { FilterMatchMode } from '@primevue/core/api'
import Button from 'primevue/button'
import Column from 'primevue/column'
import DataTable from 'primevue/datatable'
import type { DataTableFilterMeta, DataTableFilterMetaData } from 'primevue/datatable'
import IconField from 'primevue/iconfield'
import InputIcon from 'primevue/inputicon'
import InputText from 'primevue/inputtext'
import Select from 'primevue/select'
import Skeleton from 'primevue/skeleton'
import Tag from 'primevue/tag'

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
const resources = ref<Resource[]>([...sampleResources])
const isLoading = ref(true)
const pageSize = ref(8)
const firstRecord = ref(0)
const rowsPerPageOptions = [8, 12, 24]
const jumpToPageInput = ref('')
let loadingTimer: ReturnType<typeof setTimeout> | undefined

watch(firstRecord, () => {
  jumpToPageInput.value = ''
})

const createFilters = (): ResourceFilters => ({
  global: { value: null, matchMode: FilterMatchMode.CONTAINS },
  title: { value: null, matchMode: FilterMatchMode.CONTAINS },
  theme: { value: null, matchMode: FilterMatchMode.EQUALS },
  mediaType: { value: null, matchMode: FilterMatchMode.EQUALS }
})

const filters = ref<ResourceFilters>(createFilters())
const globalFilterFields: (keyof Resource)[] = ['title', 'description', 'theme', 'mediaType', 'ageRange', 'license']
const hasActiveFilters = computed(() => Boolean(filters.value.global.value || filters.value.title.value || filters.value.theme.value || filters.value.mediaType.value))

function resetFilters() {
  filters.value = createFilters()
  resetPage()
}

function resetPage() {
  firstRecord.value = 0
  jumpToPageInput.value = ''
}

function changePageSize(value: number) {
  pageSize.value = value
  resetPage()
}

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

function jumpToPage(event: Event, pageCount: number, changePageCallback: (value: number) => void) {
  const target = event.target as HTMLInputElement
  const normalized = Number.parseInt(target.value, 10)

  if (!Number.isFinite(normalized)) {
    return
  }

  const safePageCount = Math.max(pageCount, 1)
  const nextPage = Math.max(1, Math.min(safePageCount, normalized))
  changePageCallback(nextPage - 1)
  jumpToPageInput.value = ''
}

const displayPageCount = (pageCount: number) => Math.max(pageCount, 1)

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

        <div class="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm" @focusin="keepFocusedCellVisible">
          <DataTable
            v-model:filters="filters"
            :value="resources"
            data-key="id"
            resizable-columns
            column-resize-mode="fit"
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
            state-key="cres-resources-table-state-v1"
            table-class="min-w-[76rem]"
            :table-props="{ 'aria-label': 'Lista de recursos educacionais' }"
            class="resources-table"
          >
            <template
              #paginatorcontainer="{
                page,
                pageCount = 0,
                firstPageCallback,
                prevPageCallback,
                nextPageCallback,
                lastPageCallback,
                totalRecords = 0,
                first,
                last,
                changePageCallback,
              }"
            >
              <div class="flex w-full flex-wrap items-center justify-between gap-3 px-3 py-3">
                <span class="text-sm text-slate-700" role="status" aria-live="polite" aria-atomic="true">
                  Mostrando {{ totalRecords === 0 ? 0 : first }} a {{ last }} de {{ totalRecords }} {{ totalRecords === 1 ? 'recurso' : 'recursos' }}
                </span>

                <div class="flex flex-wrap items-center gap-2">
                  <Select
                    :model-value="pageSize"
                    :options="rowsPerPageOptions"
                    aria-label="Recursos por página"
                    class="w-24"
                    @update:model-value="changePageSize"
                  />
                  <Button icon="pi pi-angle-double-left" aria-label="Primeira página" rounded text :disabled="page <= 0" class="min-h-11 min-w-11" @click="firstPageCallback" />
                  <Button icon="pi pi-angle-left" aria-label="Página anterior" rounded text :disabled="page <= 0" class="min-h-11 min-w-11" @click="prevPageCallback" />
                  <span class="min-w-24 text-center text-sm text-slate-700">Página {{ page + 1 }} de {{ displayPageCount(pageCount) }}</span>
                  <Button icon="pi pi-angle-right" aria-label="Próxima página" rounded text :disabled="page >= pageCount - 1" class="min-h-11 min-w-11" @click="nextPageCallback" />
                  <Button icon="pi pi-angle-double-right" aria-label="Última página" rounded text :disabled="page >= pageCount - 1" class="min-h-11 min-w-11" @click="lastPageCallback" />
                  <InputText
                    v-model="jumpToPageInput"
                    type="number"
                    inputmode="numeric"
                    :min="1"
                    :max="displayPageCount(pageCount)"
                    placeholder="Página"
                    aria-label="Ir para a página"
                    class="w-24"
                    @keyup.enter="jumpToPage($event, pageCount, changePageCallback)"
                    @blur="jumpToPage($event, pageCount, changePageCallback)"
                  />
                </div>
              </div>
            </template>

            <template #header>
              <div class="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
                <div class="flex flex-wrap items-center gap-2">
                  <Button
                    label="Limpar filtros"
                    icon="pi pi-filter-slash"
                    severity="secondary"
                    variant="outlined"
                    :disabled="!hasActiveFilters"
                    @click="resetFilters"
                  />
                </div>

                <div class="flex w-full min-w-0 items-center gap-2 lg:w-96 lg:flex-none">
                  <IconField class="w-full min-w-0">
                    <InputIcon>
                      <i class="pi pi-search" aria-hidden="true" />
                    </InputIcon>
                    <InputText
                      v-model="filters.global.value"
                      type="search"
                      placeholder="Buscar nos recursos"
                      aria-label="Buscar por título, descrição, tema, formato, faixa etária ou licença"
                      class="w-full"
                      @input="resetPage"
                    />
                  </IconField>
                </div>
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
                  <span class="font-semibold text-slate-900">{{ data.title }}</span>
                  <span class="text-sm leading-6 text-slate-700">{{ data.description }}</span>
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
                  aria-label="Filtrar recursos por título"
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

            <Column header="Faixa etária" field="ageRange" sortable class="min-w-40">
              <template #body="{ data }">
                <span class="text-slate-800">{{ data.ageRange }}</span>
              </template>

              <template #loading>
                <Skeleton width="6.5rem" height="0.9rem" aria-hidden="true" />
              </template>
            </Column>

            <Column header="Licença" field="license" sortable class="min-w-44">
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
                  class="inline-flex min-h-11 items-center gap-2 rounded-sm font-medium text-blue-800 underline underline-offset-4 hover:text-blue-950 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700"
                >
                  Acessar recurso
                  <i class="pi pi-arrow-up-right text-sm" aria-hidden="true" />
                </a>
              </template>

              <template #loading>
                <Skeleton width="7.5rem" height="0.9rem" aria-hidden="true" />
              </template>
            </Column>
          </DataTable>
        </div>
      </section>
    </main>
  </div>
</template>
