<script setup lang="ts">
import { computed, useSlots } from 'vue'
import Column from 'primevue/column'
import CresDataTableFilterActions from './CresDataTableFilterActions.vue'

defineOptions({ inheritAttrs: false })

const props = withDefaults(defineProps<{
  header?: string
  filterMenuClass?: string
}>(), {
  header: '',
  filterMenuClass: ''
})

const slots = useSlots()
const forwardedSlots = computed(() => Object.fromEntries(
  Object.entries(slots).filter(([slotName]) => slotName !== 'filterheader' && slotName !== 'filterapply')
))
const filterMenuClass = computed(() => props.filterMenuClass)
</script>

<template>
  <Column v-bind="$attrs" :header="props.header" :filter-menu-class="filterMenuClass">
    <template #filterheader="filter">
      <div class="flex min-h-11 w-full min-w-0 items-center pr-12">
        <slot name="filterheader" v-bind="filter">
          <span class="min-w-0 truncate font-semibold text-slate-800">{{ props.header }}</span>
        </slot>
      </div>
    </template>
    <template #filterapply="filter">
      <slot name="filterapply" v-bind="filter">
        <CresDataTableFilterActions :filter-callback="filter.filterCallback" />
      </slot>
    </template>
    <template v-for="(_, slotName) in forwardedSlots" #[slotName]="slotProps">
      <slot :name="slotName" v-bind="slotProps ?? {}" />
    </template>
  </Column>
</template>
