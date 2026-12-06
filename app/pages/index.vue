<script setup lang="ts">
import { computed, ref } from 'vue'
import ArrowUpIcon from '@primevue/icons/arrowup'
import SearchIcon from '@primevue/icons/search'
import Button from 'primevue/button'
import Card from 'primevue/card'
import InputText from 'primevue/inputtext'
import Tag from 'primevue/tag'

useSeoMeta({
  title: 'CRES | Recursos para aprender sobre sustentabilidade',
  description: 'Conheça o CRES, um catálogo de recursos educacionais sobre sustentabilidade pensado para o público juvenil.'
})

const topics = [
  {
    title: 'Clima e energia',
    description: 'Mudanças do clima, fontes de energia e caminhos para um futuro sustentável.',
    icon: 'wb_sunny'
  },
  {
    title: 'Natureza e biodiversidade',
    description: 'Os seres vivos, os ecossistemas e as relações que sustentam a vida.',
    icon: 'forest'
  },
  {
    title: 'Água e comunidades',
    description: 'A água, os territórios e a vida das pessoas e comunidades.',
    icon: 'water_drop'
  },
  {
    title: 'Consumo e resíduos',
    description: 'Escolhas do cotidiano, reaproveitamento e redução de resíduos.',
    icon: 'recycling'
  }
]

const projectDetails = [
  {
    title: 'Feito para jovens',
    description: 'Um ponto de partida para aprender sobre sustentabilidade com linguagem simples e temas próximos da vida real.',
    icon: 'school'
  },
  {
    title: 'Diferentes formatos',
    description: 'Um catálogo que reúne recursos educacionais como vídeos, jogos, textos e outros materiais.',
    icon: 'play_lesson'
  },
  {
    title: 'Conhecimento conectado',
    description: 'Conteúdos que relacionam questões ambientais e sociais ao cotidiano, à escola e às comunidades.',
    icon: 'hub'
  }
]

const topicSearch = ref('')
const submittedSearch = ref('')

function normalizeSearch(value: string) {
  return value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLocaleLowerCase('pt-BR')
}

const filteredTopics = computed(() => {
  const query = normalizeSearch(submittedSearch.value)

  if (!query) {
    return topics
  }

  return topics.filter((topic) => normalizeSearch(`${topic.title} ${topic.description}`).includes(query))
})

const searchSummary = computed(() => {
  if (!submittedSearch.value) {
    return ''
  }

  if (filteredTopics.value.length === 0) {
    return `Nenhum tema encontrado para “${submittedSearch.value}”.`
  }

  const count = filteredTopics.value.length
  const label = count === 1 ? 'tema encontrado' : 'temas encontrados'

  return `${count} ${label} para “${submittedSearch.value}”.`
})

function submitTopicSearch() {
  submittedSearch.value = topicSearch.value.trim()
}

function clearTopicSearch() {
  topicSearch.value = ''
  submittedSearch.value = ''
}
</script>

<template>
  <div id="inicio" class="min-h-screen bg-white font-sans text-slate-900 scheme-light">
    <Button
      as="a"
      href="#conteudo"
      label="Ir para o conteúdo principal"
      link
      class="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-md focus:bg-white focus:px-4 focus:py-3 focus:text-blue-800 focus:shadow-lg focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lime-300"
    />

    <header class="relative isolate overflow-hidden bg-blue-950 text-white">
      <img
        src="/images/cres-header.jpeg"
        alt=""
        aria-hidden="true"
        fetchpriority="high"
        class="absolute inset-0 -z-20 h-full w-full object-cover object-center"
      >
      <div class="absolute inset-0 -z-10 bg-gradient-to-b from-slate-950/90 via-blue-950/70 to-blue-950/20" />

      <div class="relative">
        <div class="border-b border-white/15 bg-green-950/85">
          <div class="mx-auto flex max-w-6xl flex-col gap-3 px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
            <a
              href="#inicio"
              aria-label="CRES, página inicial"
              class="flex items-center gap-3 rounded-md focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-lime-300"
            >
              <span class="flex size-12 shrink-0 items-center justify-center rounded-xl bg-lime-300 text-xl font-bold text-green-950" aria-hidden="true">C</span>
              <span>
                <span class="block text-xl font-bold tracking-wide text-white">CRES</span>
                <span class="block text-sm text-green-50">Catálogo de Recursos Educacionais sobre Sustentabilidade</span>
              </span>
            </a>

            <nav aria-label="Navegação principal" class="flex flex-wrap gap-2">
              <a href="#temas" class="inline-flex min-h-11 items-center rounded-md px-3 py-2 text-white underline-offset-4 hover:bg-white/10 hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lime-300">Temas</a>
              <a href="#sobre" class="inline-flex min-h-11 items-center rounded-md px-3 py-2 text-white underline-offset-4 hover:bg-white/10 hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lime-300">O projeto</a>
            </nav>
          </div>
        </div>

        <div class="mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-20 lg:px-8 lg:py-24">
          <div class="max-w-3xl">
            <h1 id="titulo-principal" class="text-4xl font-bold leading-tight tracking-tight text-white text-shadow-[0_4px_6px_rgb(0_0_0_/_70%)] sm:text-5xl lg:text-6xl">
              Aprenda sobre sustentabilidade e descubra novas perspectivas
            </h1>
            <Tag value="Plataforma digital para o público juvenil" severity="info" class="mt-5" />
          </div>
        </div>
      </div>
    </header>

    <main id="conteudo" tabindex="-1" class="mx-auto w-full max-w-6xl px-4 pb-12 sm:px-6 lg:px-8">
      <div class="mx-auto max-w-5xl pb-8 pt-6">
        <form
          role="search"
          aria-label="Buscar temas de sustentabilidade"
          class="rounded-xl border border-slate-200 bg-white p-4 shadow-md sm:p-5"
          @submit.prevent="submitTopicSearch"
        >
          <label for="topic-search" class="mb-3 block text-left text-base font-semibold text-slate-800">
            Encontre um tema para conhecer
          </label>
          <div class="flex flex-col gap-3 sm:flex-row">
            <InputText
              id="topic-search"
              v-model="topicSearch"
              type="search"
              placeholder="Ex.: clima, biodiversidade, água"
              aria-describedby="topic-search-help"
              class="w-full border-slate-500"
            />
            <Button type="submit" label="Buscar tema" class="shrink-0">
              <template #icon>
                <SearchIcon aria-hidden="true" />
              </template>
            </Button>
            <Button
              v-if="submittedSearch"
              type="button"
              label="Limpar busca"
              severity="secondary"
              outlined
              class="shrink-0"
              @click="clearTopicSearch"
            />
          </div>
          <p id="topic-search-help" class="mt-3 text-sm text-slate-600">
            A busca filtra os temas apresentados nesta página.
          </p>
          <p v-if="searchSummary" role="status" aria-live="polite" class="mt-2 text-sm font-medium text-slate-700">
            {{ searchSummary }}
          </p>
        </form>
      </div>

      <section id="temas" aria-labelledby="titulo-temas" class="py-10 sm:py-12">
        <div class="mx-auto mb-8 max-w-3xl text-center">
          <p class="text-sm font-bold uppercase tracking-wider text-blue-700">Temas em destaque</p>
          <h2 id="titulo-temas" class="mt-2 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            Explore assuntos que fazem parte da vida
          </h2>
          <p class="mt-3 text-base leading-7 text-slate-600">
            Sustentabilidade conecta natureza, sociedade e escolhas do dia a dia. Comece por um tema que desperte sua curiosidade.
          </p>
        </div>

        <ul v-if="filteredTopics.length" class="grid list-none grid-cols-1 gap-4 p-0 sm:grid-cols-2 xl:grid-cols-4">
          <li v-for="topic in filteredTopics" :key="topic.title" class="h-full">
            <Card class="h-full border border-slate-200 shadow-sm">
              <template #content>
                <div class="flex h-full flex-col items-start gap-3">
                  <span class="font-material text-4xl leading-none text-blue-700" aria-hidden="true">{{ topic.icon }}</span>
                  <h3 class="text-lg font-semibold text-blue-950">{{ topic.title }}</h3>
                  <p class="text-sm leading-6 text-slate-600">{{ topic.description }}</p>
                </div>
              </template>
            </Card>
          </li>
        </ul>

        <Card v-else class="mx-auto max-w-2xl border border-slate-200 shadow-sm">
          <template #content>
            <div class="text-center">
              <p class="text-slate-700">Não encontramos esse tema. Experimente outra palavra.</p>
              <Button type="button" label="Limpar busca" severity="secondary" outlined class="mt-4" @click="clearTopicSearch" />
            </div>
          </template>
        </Card>
      </section>

      <section id="sobre" aria-labelledby="titulo-sobre" class="border-t border-slate-200 py-12 sm:py-16">
        <div class="mx-auto mb-8 max-w-3xl text-center">
          <p class="text-sm font-bold uppercase tracking-wider text-blue-700">Sobre o projeto</p>
          <h2 id="titulo-sobre" class="mt-2 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            Conhecimento acessível para aprender e participar
          </h2>
          <p class="mt-3 text-base leading-7 text-slate-600">
            O CRES reúne recursos educacionais de sustentabilidade para ajudar jovens a explorar temas socioambientais e conectar conhecimento com o mundo à sua volta.
          </p>
        </div>

        <div class="grid grid-cols-1 gap-4 md:grid-cols-3">
          <Card v-for="detail in projectDetails" :key="detail.title" class="h-full border border-slate-200 shadow-sm">
            <template #content>
              <div class="flex h-full flex-col items-center gap-3 text-center">
                <span class="font-material text-4xl leading-none text-blue-700" aria-hidden="true">{{ detail.icon }}</span>
                <h3 class="text-lg font-semibold text-slate-900">{{ detail.title }}</h3>
                <p class="text-sm leading-6 text-slate-600">{{ detail.description }}</p>
              </div>
            </template>
          </Card>
        </div>
      </section>
    </main>

    <footer class="border-t border-slate-200 bg-slate-50">
      <div class="mx-auto flex max-w-6xl flex-col gap-3 px-4 py-6 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
        <div>
          <p class="font-semibold text-slate-800">CRES</p>
          <p class="text-sm text-slate-600">Catálogo de Recursos Educacionais sobre Sustentabilidade</p>
        </div>
        <Button as="a" href="#inicio" label="Voltar ao início" link>
          <template #icon>
            <ArrowUpIcon aria-hidden="true" />
          </template>
        </Button>
      </div>
    </footer>
  </div>
</template>
