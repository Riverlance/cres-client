<script setup lang="ts">
import { ref } from 'vue'
import Button from 'primevue/button'
import Menu from 'primevue/menu'
import type { MenuItem } from 'primevue/menuitem'
import type { MenuPassThroughOptions } from 'primevue/menu'

const props = withDefaults(defineProps<{
  activePage?: 'home' | 'resources'
  variant?: 'overlay' | 'solid'
}>(), {
  variant: 'solid'
})

type PopupMenu = {
  toggle: (event: Event) => void
}

const accessibilityMenu = ref<PopupMenu | null>(null)
const isAccessibilityMenuOpen = ref(false)
const openUserWayWidget = () => {
  window.dispatchEvent(new Event('cres:userway-open'))
}

const enableVLibrasWidget = () => {
  window.dispatchEvent(new Event('cres:vlibras-enable'))
}

const accessibilityMenuPassThrough: MenuPassThroughOptions = {
  item: ({ context }) => ({
    class: context.focused ? 'rounded-md outline outline-2 outline-blue-700 outline-offset-2' : undefined
  })
}

const accessibilityMenuItems: MenuItem[] = [
  { label: 'UserWay (Ctrl+U)', displayLabel: 'UserWay', shortcut: 'Ctrl+U', command: openUserWayWidget },
  { label: 'VLibras', command: enableVLibrasWidget }
]
</script>

<template>
  <div :class="['border-b border-white/15', props.variant === 'overlay' ? 'bg-green-950/70' : 'bg-green-950']">
    <div class="mx-auto flex max-w-6xl flex-col gap-3 px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
      <NuxtLink
        to="/"
        aria-label="CRES, página inicial"
        :aria-current="props.activePage === 'home' ? 'page' : undefined"
        class="flex items-center gap-3 rounded-md focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-lime-300"
      >
        <span class="flex size-12 shrink-0 items-center justify-center rounded-xl bg-lime-300 text-xl font-bold text-green-950" aria-hidden="true">C</span>
        <span>
          <span class="block text-xl font-bold tracking-wide text-white">CRES</span>
          <span class="block text-sm text-green-50">Catálogo de Recursos Educacionais sobre Sustentabilidade</span>
        </span>
      </NuxtLink>

      <nav aria-label="Navegação principal" class="flex flex-wrap gap-2">
        <NuxtLink to="/#temas" class="inline-flex min-h-11 items-center rounded-md px-3 py-2 text-white underline-offset-4 hover:bg-white/10 hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lime-300">Temas</NuxtLink>
        <NuxtLink to="/#sobre" class="inline-flex min-h-11 items-center rounded-md px-3 py-2 text-white underline-offset-4 hover:bg-white/10 hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lime-300">O projeto</NuxtLink>
        <NuxtLink to="/recursos" :aria-current="props.activePage === 'resources' ? 'page' : undefined" :class="['inline-flex min-h-11 items-center rounded-md px-3 py-2 text-white underline-offset-4 hover:bg-white/10 hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lime-300', props.activePage === 'resources' ? 'bg-white/10 font-semibold underline' : '']">Recursos</NuxtLink>
        <Button
          type="button"
          text
          rounded
          aria-label="Recursos de acessibilidade"
          aria-haspopup="menu"
          aria-controls="cres-accessibility-menu"
          :aria-expanded="isAccessibilityMenuOpen"
          class="!flex !size-11 !items-center !justify-center !border-0 !bg-transparent !p-0 !text-white hover:!bg-white/10 focus-visible:!outline focus-visible:!outline-2 focus-visible:!outline-offset-2 focus-visible:!outline-lime-300"
          @click="accessibilityMenu?.toggle($event)"
        >
          <template #icon>
            <svg
              aria-hidden="true"
              class="size-6"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
              stroke-linecap="round"
              stroke-linejoin="round"
            >
              <path d="m15 17-3-3m-4-4s2 1 4 1 4-1 4-1m-7 7 3-3v-3" />
              <circle cx="12" cy="12" r="10" />
              <circle cx="12" cy="7" r=".5" fill="currentColor" />
            </svg>
          </template>
        </Button>
        <Menu
          id="cres-accessibility-menu"
          ref="accessibilityMenu"
          :model="accessibilityMenuItems"
          :pt="accessibilityMenuPassThrough"
          popup
          @show="isAccessibilityMenuOpen = true"
          @hide="isAccessibilityMenuOpen = false"
        >
          <template #item="{ item, label, props: menuItemProps }">
            <a v-bind="menuItemProps.action" class="flex min-h-11 items-center justify-between gap-6 rounded-md px-3 py-2 text-slate-900">
              <span>{{ item.displayLabel ?? label }}</span>
              <kbd v-if="item.shortcut" class="rounded bg-slate-100 px-2 py-1 text-xs font-medium text-slate-800">{{ item.shortcut }}</kbd>
            </a>
          </template>
        </Menu>
      </nav>
    </div>
  </div>
</template>
