<script setup lang="ts">
import {useI18n} from "vue-i18n";

import {Search} from "@/types/search.ts";

import Icon from "@ui/Icon.vue";
import Tooltip from "@ui/Tooltip.vue";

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

const {t} = useI18n({
  messages: {
    ru: {
      delete: 'Удалить запись',
    },
    en: {
      delete: 'Delete entry',
    },
  },
})
</script>

<template>

  <ul class="absolute top-full left-0 w-full rounded-regular overflow-hidden pt-5 -mt-4 bg-dark-alt"
      v-auto-animate
  >
    <li v-for="item in items"
        :key="item.id"
        class="flex items-center justify-between gap-3 p-3 cursor-pointer hover:text-accent leading-none text-sm transition-[background-color] hover:bg-light/3"
        @click="emit('select', item.search)"
        @mousedown.prevent
    >
      <span class="truncate">{{item.search}}</span>

      <Tooltip position="left" has-delay>
        <template #activator>
          <button v-if="hasDelete"
                  class=""
                  @click.stop="emit('delete', item.id)"
                  type="button"
          >
            <Icon :name="CrossIcon" :size="15" recolor/>
          </button>
        </template>

        <template #default>
          <span class="text-light">{{t('delete')}}</span>
        </template>
      </Tooltip>
    </li>
  </ul>

</template>