<script setup lang="ts">
import {computed, inject, Ref, ref} from "vue";
import {useI18n} from "vue-i18n";

import {getErrMessage, isCanceledErr} from "@/api";
import {UserService} from "@api/user/UserService.ts";

import {useAbortableRequest} from "@composables/useAbortableRequest.ts";
import {showConfirm, showError} from "@utils/modals.ts";
import {setToken} from "@utils/auth.ts";

import InputUi from "@ui/InputUi.vue";
import Modal from "@ui/Modal.vue";
import ButtonUi from "@ui/ButtonUi.vue";

import useMessageStore from "@/stores/useMessageStore.ts";
const messageStore = useMessageStore();

const {t} = useI18n({
  messages: {
    ru: {
      buttons: {
        changePassword: 'Сменить пароль',
      },

      headings: {
        changePassword: 'Смена пароля',
      },

      titles: {
        newPassword: 'Новый пароль',
        oldPassword: 'Старый пароль',
      },

      errors: {
        title: 'Ошибка редактирования профиля',
        message: 'Не удалось редактировать пароль пользователя',
      },

      topMessages: {
        successEdit: 'Пароль пользователя изменен',
      },

      confirms: {
        title: 'Редактирование профиля',
        message: 'Вы действительно хотите редактировать профиль',
      },
    },
    en: {
      buttons: {
        changePassword: 'Change password',
      },

      headings: {
        changePassword: 'Change password',
      },

      titles: {
        newPassword: 'New password',
        oldPassword: 'Old password',
      },

      errors: {
        title: 'Profile editing error',
        message: 'Failed to edit the user password',
      },

      topMessages: {
        successEdit: 'User password changed',
      },

      confirms: {
        title: 'Edit profile',
        message: 'Do you really want to edit your profile',
      },
    },
  },
})

const {nextSignal, isCurrent, abort} = useAbortableRequest()

const newPassword = ref<string>('')
const oldPassword = ref<string>('')

const isLoading = ref<boolean>(false)

const isUserRedactPassword = inject<Ref<boolean>>('isUserRedactPassword')

const redactIsActive = computed(() => {
      return newPassword.value.length >= 4 && newPassword.value !== oldPassword.value
})

const handleUpdatePassword = async () => {
  const confirm = await showConfirm(
      t('confirms.title'),
      `${t('confirms.message')}?`
  )
  if (confirm) await updatePassword()
}

const updatePassword = async () => {
  const signal = nextSignal()
  isLoading.value = true

  try {
    const response = await UserService.updatePassword(newPassword.value, oldPassword.value, signal)

    success(response.token)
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

const success = (token: string) => {
  clearAndClose()
  messageStore.show(`${t('topMessages.successEdit')}!!`)
  setToken(token)
}

const clearAndClose = () => {
  abort()
  if (isUserRedactPassword?.value) isUserRedactPassword.value = false
  newPassword.value = ''
  oldPassword.value = ''
}
</script>

<template>

  <Modal v-model="isUserRedactPassword"
         :is-closable="!isLoading"
  >
    <template #activator="{open}">
      <ButtonUi @click="open">{{t('buttons.changePassword')}}</ButtonUi>
    </template>

    <template #default>
      <div class="flex flex-col gap-8">
        <p class="text-center font-semibold">{{t('headings.changePassword')}}</p>

        <InputUi v-model="newPassword"
                 :title="t('newPassword')"
        />

        <InputUi v-model="oldPassword"
                 :title="t('oldPassword')"
        />

        <div class="grid grid-cols-2 gap-2">
          <ButtonUi class="grow"
                    @click="clearAndClose"
          >
            Отмена
          </ButtonUi>

          <ButtonUi class="grow"
                    @click="handleUpdatePassword"
                    :is-disabled="!redactIsActive"
                    :is-loading="isLoading"
          >
            {{t('globals.buttons.edit')}}
          </ButtonUi>
        </div>
      </div>
    </template>
  </Modal>

</template>