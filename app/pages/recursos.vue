<script setup lang="ts">
import { ref } from 'vue'
import Button from 'primevue/button'
import type { DataTableSortMeta } from 'primevue/datatable'
import { createResourceFilters, useCresResourcesDataApi, type ResourceFilters } from '../composables/useCresResourcesDataApi'

useSeoMeta({
  title: 'Recursos | CRES',
  description: 'Explore recursos educacionais sobre sustentabilidade para o público juvenil.'
})

const pageSize = ref(10)
const firstRecord = ref(0)
const multiSortMeta = ref<DataTableSortMeta[]>([])
const filters = ref<ResourceFilters>(createResourceFilters())
const {
  ageRangeValues,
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
  totalRecords
} = await useCresResourcesDataApi(filters, firstRecord, pageSize, multiSortMeta)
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

        <CresResourcesTable
          v-model:filters="filters"
          v-model:multi-sort-meta="multiSortMeta"
          v-model:first="firstRecord"
          v-model:rows="pageSize"
          :resources="resourceRows"
          :total-records="totalRecords"
          :loading="isLoading"
          :resource-list-error="Boolean(resourceListError)"
          :themes="themes"
          :media-types="mediaTypes"
          :licenses="licenses"
          :age-range-values="ageRangeValues"
          :resource-details-dialog-id="resourceDetailsDialogId"
          :resource-details-visible="resourceDetailsVisible"
          :selected-resource-id="selectedResource?.id ?? null"
          @select-resource="openResourceDetails"
        />

        <CresResourceDetailsDialog
          v-model:visible="resourceDetailsVisible"
          :dialog-id="resourceDetailsDialogId"
          :resource="selectedResource"
          :error="resourceDetailsError"
        />
      </section>
    </main>
  </div>
</template>
