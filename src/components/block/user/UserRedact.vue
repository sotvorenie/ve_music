<script setup lang="ts">
import {computed, ref} from "vue";

import {getErrMessage, isCanceledErr} from "@/api";
import {UserService} from "@api/user/UserService.ts";

import {useAbortableRequest} from "@composables/useAbortableRequest.ts";
import {showConfirm, showError} from "@utils/modals.ts";

import UpdatePassword from "@components/user/UpdatePassword.vue";

import InputUi from "@ui/InputUi.vue";
import ButtonUi from "@ui/ButtonUi.vue";

import useUserStore from "@/stores/useUserStore.ts";
const userStore = useUserStore();
import useMessageStore from "@/stores/useMessageStore.ts";
import {useI18n} from "vue-i18n";
const messageStore = useMessageStore();

withDefaults(
    defineProps<{
      isUserRedact?: boolean
    }>(), {
      isUserRedact: false,
    }
)

const {nextSignal, isCurrent} = useAbortableRequest()

const isLoading = defineModel<boolean>({default: false})

const emit = defineEmits<{
  logout: [],
}>()

const {t} = useI18n({
  messages: {
    ru: {
      titles: {
        name: 'Имя',
      },

      buttons: {
        edit: 'Рекдактировать',
        logoOut: 'Выйти',
      },

      confirms: {
        logOutTitle: 'Выход из профиля',
        logOutMessage: 'Вы действительно хотите выйти',
        editNameTitle: 'Редактирование профиля',
        editNameMessage: 'Вы действительно хотите редактировать профиль',
      },

      errors: {
        title: 'Ошибка редактирования профиля',
        message: 'Не удалось редактировать имя пользователя',
      },

      topMessages: {
        successEditName: 'Имя пользователя изменено',
      },
    },
    en: {
      titles: {
        name: 'Name',
      },

      buttons: {
        edit: 'Edit',
        logoOut: 'Exit',
      },

      confirms: {
        logOutTitle: 'Log out of profile',
        logOutMessage: 'Do you really want to exit',
        editNameTitle: 'Edit profile',
        editNameMessage: 'Do you really want to edit your profile',
      },

      errors: {
        title: 'Profile editing error',
        message: 'Failed to edit the username',
      },

      topMessages: {
        successEditName: 'Username changed',
      },
    },
  },
})

const name = ref<string>(userStore.user.name)

const redactIsActive = computed(() => {
  return name.value !== userStore.user.name || !name.value.length
})

const handleLogOut = async () => {
  const confirm = await showConfirm(
      t('confirms.logOutTitle'),
      `${t('confirms.logOutMessage')}?`
  )
  if (confirm) emit('logout')
}

const handleUpdateName = async () => {
  const confirm = await showConfirm(
      t('confirms.editNameTitle'),
      `${t('confirms.editNameMessage')}?`
  )
  if (confirm) await updateName()
}

const updateName = async () => {
  const signal = nextSignal()
  isLoading.value = true

  try {
    await UserService.updateName(name.value, signal)
    success()
  } catch (err: unknown) {
    if (isCanceledErr(err)) return
    await showError(
        t('errors.title'),
        getErrMessage(err, t('errors.message'))
    )
  } finally {
    if (isCurrent(signal)) {
      isLoading.value = false
    }
  }
}

const success = () => {
  userStore.user.name = name.value
  messageStore.show(`${t('topMessages.successEditName')}!!`)
}
</script>

<template>
  <div v-if="isUserRedact"
       class="user-redact bg-dark-15 left-102.5 top-50 rounded-big flex flex-col gap-7.5 absolute z-[1000] py-5 pr-5 pl-60 w-150 h-60"
  >
    <InputUi v-model="name"
             :title="t('titles.name')"
    />

    <div class="flex flex-col gap-3">
      <UpdatePassword/>

      <div class="grid grid-cols-2 gap-2">
        <ButtonUi class="grow"
                  :is-disabled="!redactIsActive"
                  :is-loading="isLoading"
                  @click="handleUpdateName"
        >
          {{t('buttons.edit')}}
        </ButtonUi>

        <ButtonUi class="grow"
                  @click="handleLogOut"
                  :is-disabled="isLoading"
        >
          {{t('buttons.logoOut')}}
        </ButtonUi>
      </div>
    </div>
  </div>
</template>