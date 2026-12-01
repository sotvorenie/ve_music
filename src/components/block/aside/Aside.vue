<script setup lang="ts">
import {onBeforeUnmount, onMounted, provide, ref} from "vue";
import {useI18n} from "vue-i18n";

import {logOut} from "@utils/auth.ts";

import UserRedact from "@components/user/UserRedact.vue";
import Auth from "@components/aside/Auth.vue";
import UserAvatar from "@components/user/UserAvatar.vue";

import Tooltip from "@ui/Tooltip.vue";
import Icon from "@ui/Icon.vue";

import MenuIcon from "@icons/MenuIcon.vue";
import CrossIcon from "@icons/CrossIcon.vue";

import useMessageStore from "@/stores/useMessageStore.ts";
const messageStore = useMessageStore();
import useCurrentTrackStore from "@/stores/music/useCurrentTrackStore.ts";
const currentTrackStore = useCurrentTrackStore();

const {t} = useI18n({
  messages: {
    ru: {
      tooltips: {
        open: 'Открыть боковое меню',
        close: 'Закрыть меню',
      },

      topMessages: {
        logOut: 'До новых встреч',
      },
    },
    en: {
      tooltips: {
        open: 'Open side menu',
        close: 'Close menu',
      },

      topMessages: {
        logOut: 'Until we meet again',
      },
    },
  },
})

const isOpen = ref<boolean>(false)

const isUserRedact = ref<boolean>(false)
provide('isUserRedact', isUserRedact)

const isUserRedactPassword = ref<boolean>(false)
provide('isUserRedactPassword', isUserRedactPassword)

const isAuth = ref<boolean>(false)

const isLoading = ref<boolean>(false)
provide('isLoading', isLoading)

const closeBlocksByEscape = () => {
  if (isLoading.value) return

  if (isUserRedactPassword.value) {
    isUserRedactPassword.value = false
  } else if (isUserRedact.value || isAuth.value) {
    isUserRedact.value = false
    isAuth.value = false
  } else {
    isOpen.value = false
  }
}

const successAuth = (messageText: string) => {
  isAuth.value = false
  messageStore.show(messageText)
}

const successLogout = () => {
  isUserRedact.value = false
  currentTrackStore.track.isLiked = false
  messageStore.show(`${t('topMessages.logOut')}!!)`)
  logOut()
}

const handleKey = (e: KeyboardEvent) => {
  if (e.key === 'Escape') closeBlocksByEscape()
}

onMounted(() => window.addEventListener('keydown', handleKey, true))
onBeforeUnmount(() => window.removeEventListener('keydown', handleKey, true))
</script>

<template>

  <div class="aside">
    <Tooltip class="aside__open !absolute z-10 top-6 3xl:top-7.5 left-6 3xl:left-7.5"
             position="bottom-right"
             has-delay
    >
      <template #activator>
        <button class="square-9 3xl:square-10 recolor-svg hover:text-accent"
                @click="isOpen = true"
                type="button"
        >
          <Icon :name="MenuIcon" :size="35"/>
        </button>
      </template>

      <template #default>
        {{t('tooltips.open')}}
      </template>
    </Tooltip>

    <Transition name="fade">
      <div v-if="isOpen"
           class="absolute z-[1001] inset-0 backdrop-brightness-[0.2] backdrop-blur-[5px] bg-[rgba(0,0,0,.6)]"
           @click="closeBlocksByEscape"
      />
    </Transition>

    <Transition name="aside">
      <div v-if="isOpen"
           class="absolute z-[10000] left-0 top-0 h-full bg-dark-alt p-7.5"
           @click.stop
      >
        <ul class="flex flex-col gap-7.5">
          <li class="square-12.5 flex-center">
            <Tooltip position="right">
              <template #activator>
                <button class="aside__btn square-12.5 recolor-svg rounded-full hover:text-accent"
                        :disabled="isUserRedact || isAuth"
                        @click="closeBlocksByEscape"
                        type="button"
                >
                  <Icon :name="CrossIcon" :size="40"/>
                </button>
              </template>

              <template #default>
                {{t('tooltips.close')}}
              </template>
            </Tooltip>
          </li>

          <li class="square-12.5">
            <UserAvatar v-model:is-user-redact="isUserRedact"
                        v-model:is-auth="isAuth"
            />
          </li>
        </ul>

        <Transition name="list">
          <UserRedact v-if="isUserRedact"
                      v-model="isLoading"
                      :is-user-redact="isUserRedact"
                      @logout="successLogout"
          />
        </Transition>

        <Transition name="list">
          <Auth v-if="isAuth" @success="successAuth"/>
        </Transition>
      </div>
    </Transition>
  </div>

</template>