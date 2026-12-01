<script setup lang="ts">
import {useI18n} from "vue-i18n";

import Tooltip from "@ui/Tooltip.vue";
import Icon from "@ui/Icon.vue";

import ImgIcon from "@icons/ImgIcon.vue";
import VideoIcon from "@icons/VideoIcon.vue";

import useControllersStore from "@/stores/useControllersStore.ts";
const controllersStore = useControllersStore();
import useCurrentTrackStore from "@/stores/music/useCurrentTrackStore.ts";
const currentTrackStore = useCurrentTrackStore();

const {t} = useI18n({
  messages: {
    ru: {
      poster: 'Постер',
      clip: 'Клип',
    },
    en: {
      poster: 'Poster',
      clip: 'Clip',
    },
  },
})
</script>

<template>

  <div v-if="currentTrackStore.track.id >= 0"
       class="flex items-center gap-2.5 w-1/5"
  >
    <Tooltip>
      <template #activator>
        <button :class="[
                        'controllers__small-btn recolor-svg flex-center',
                        controllersStore.mode === 'img' && 'bg-dark-15 pointer-events-none'
                    ]"
                @click="controllersStore.mode = 'img'"
                type="button"
        >
          <Icon :name="ImgIcon" :size="27"/>
        </button>
      </template>

      <template #default>
        {{t('poster')}}
      </template>
    </Tooltip>

    <Tooltip>
      <template #activator>
        <Transition name="scale">
          <button v-if="currentTrackStore.track.videoClipUrl"
                  :class="[
                          'controllers__small-btn recolor-svg flex-center',
                          controllersStore.mode === 'video' && 'bg-dark-15 pointer-events-none'
                      ]"
                  @click="controllersStore.mode = 'video'"
                  type="button"
          >
            <Icon :name="VideoIcon" :size="27"/>
          </button>
        </Transition>
      </template>

      <template #default>
        {{t('clip')}}
      </template>
    </Tooltip>
  </div>

</template>