<script setup lang="ts">
import Dialog from 'primevue/dialog'
import type { Resource } from '../composables/useCresResourcesDataApi'

defineProps<{
  dialogId: string
  resource: Resource | null
  error: boolean
}>()

const visible = defineModel<boolean>('visible', { required: true })
</script>

<template>
  <Dialog
    :id="dialogId"
    v-model:visible="visible"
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
    <p v-if="error" role="status" aria-live="polite" class="mb-4 text-sm text-red-800">
      Não foi possível atualizar os detalhes. Os dados carregados na lista continuam exibidos.
    </p>
    <div v-if="resource" class="space-y-6">
      <p class="sr-only" tabindex="-1" autofocus>
        Detalhes do recurso: {{ resource.title }}
      </p>

      <div>
        <h2
          id="cres-resource-detail-title"
          class="text-2xl font-bold tracking-tight text-slate-900"
        >
          {{ resource.title }}
        </h2>
        <p class="mt-3 leading-7 text-slate-700">{{ resource.description }}</p>
      </div>

      <dl class="grid grid-cols-1 gap-5 sm:grid-cols-2">
        <div>
          <dt class="font-semibold text-slate-900">Tema</dt>
          <dd class="mt-1 leading-6 text-slate-700">{{ resource.theme }}</dd>
        </div>
        <div>
          <dt class="font-semibold text-slate-900">Formato</dt>
          <dd class="mt-1 leading-6 text-slate-700">{{ resource.mediaType }}</dd>
        </div>
        <div>
          <dt class="font-semibold text-slate-900">Faixa etária</dt>
          <dd class="mt-1 leading-6 text-slate-700">{{ resource.ageRange[0] }} a {{ resource.ageRange[1] }} anos</dd>
        </div>
        <div>
          <dt class="font-semibold text-slate-900">Licença</dt>
          <dd class="mt-1 leading-6 text-slate-700">{{ resource.license }}</dd>
        </div>
        <div class="sm:col-span-2">
          <dt class="font-semibold text-slate-900">Link</dt>
          <dd class="mt-1">
            <a
              :href="resource.link"
              target="_blank"
              rel="noopener noreferrer"
              :aria-label="`Acessar recurso ${resource.title}, abre em nova aba`"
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
</template>
