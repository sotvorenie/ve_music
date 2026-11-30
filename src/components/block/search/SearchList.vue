<script setup lang="ts">
import {Search} from "@/types/search.ts";

import Icon from "@ui/Icon.vue";

import CrossIcon from "@icons/CrossIcon.vue";

withDefaults(
    defineProps<{
      items: Search[]
      hasDelete?: boolean
    }>(), {
      hasDelete: false,
    }
)

const emit = defineEmits<{
  select: [search: string]
  delete: [id: number]
}>()
</script>

<template>

  <ul class="absolute top-full left-0 w-full rounded-regular overflow-hidden pt-5 -mt-4 bg-dark-alt"
      v-auto-animate
  >
    <li v-for="item in items"
        :key="item.id"
        class="p-3 cursor-pointer hover:text-accent leading-none text-sm transition-[background-color] hover:bg-light/3"
        @click="emit('select', item.search)"
        @mousedown.prevent
    >
      <span>{{item.search}}</span>

      <button v-if="hasDelete"
              class=""
              @click.stop="emit('delete', item.id)">
        type="button"
        >
        <Icon :name="CrossIcon" :size="20"/>
      </button>
    </li>
  </ul>

</template>