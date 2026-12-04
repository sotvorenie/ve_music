<script setup lang="ts">
import {inject, Ref, ref} from "vue";
import {useI18n} from "vue-i18n";

import {Url} from "@/types/url.ts";

import {getErrMessage, isCanceledErr} from "@/api";
import {BASE_URL} from "@api/url.ts";
import {UserService} from "@api/user/UserService.ts";

import {useAbortableRequest} from "@composables/useAbortableRequest.ts";
import {showConfirm, showError} from "@utils/modals.ts";

import Icon from "@ui/Icon.vue";
import Modal from "@ui/Modal.vue";
import Upload from "@ui/Upload.vue";
import ImageCropper from "@ui/ImageCropper.vue";

import FoxIcon from "@icons/FoxIcon.vue";
import EditIcon from "@icons/EditIcon.vue";
import CrossIcon from "@icons/CrossIcon.vue";

import useUserStore from "@/stores/useUserStore.ts";
const userStore = useUserStore();
import useMessageStore from "@/stores/useMessageStore.ts";
const messageStore = useMessageStore();

const {t} = useI18n({
  messages: {
    ru: {
      titles: {
        upload: 'Загрузить фото',
        delete: 'Удалить',
      },

      confirms: {
        uploadTitle: 'Загрузка аватарки',
        uploadMessage: 'Вы действительно хотите загрузить аватар',
        deleteTitle: 'Удаление аватарки пользователя',
        deleteMessage: 'Вы действительно хотите удалить аватарку',
      },

      errors: {
        uploadTitle: 'Ошибка загрузки фото',
        uploadMessage: 'Не удалось загрузить аватар',
        deleteTitle: 'Ошибка удаления аватарки',
        deleteMessage: 'Не удалось удалить аватарку',
      },

      topMessages: {
        successUpload: 'Аватарка обновлена',
      }
    },
    en: {
      titles: {
        upload: 'Upload photo',
        delete: 'Delete',
      },

      confirms: {
        uploadTitle: 'Uploading an avatar',
        uploadMessage: 'Do you really want to upload an avatar',
        deleteTitle: 'Deleting a user avatar',
        deleteMessage: 'Are you sure you want to delete your profile picture',
      },

      errors: {
        uploadTitle: 'Error loading photo',
        uploadMessage: 'Failed to upload avatar',
        deleteTitle: 'Error deleting profile picture',
        deleteMessage: 'Failed to delete the avatar',
      },

      topMessages: {
        successUpload: 'Profile picture updated',
      }
    },
  },
})

const {nextSignal, isCurrent} = useAbortableRequest()

const isLoading = inject<Ref<boolean>>('isLoading')
const isUserRedact = inject<Ref<boolean>>('isUserRedact')

const avatarFile = ref<File | null>(null)

const isCropperModalVisible = ref<boolean>(false)

const loadedAvatarFile = (files: File[] | File | null) => {
  if (!files) return
  const loadedFile: File = Array.isArray(files) ? files[0] : files

  if (loadedFile?.type === 'image/gif') {
    handleUploadAvatar(loadedFile)
  } else {
    isCropperModalVisible.value = true
  }
}

const handleUploadAvatar = async (newFile: File) => {
  const confirm = await showConfirm(
      t('confirms.uploadTitle'),
      `${t('confirms.uploadMessage')}?`
  )
  if (confirm) await uploadAvatar(newFile)
}

const uploadAvatar = async (newFile: File) => {
  if (!avatarFile.value) return

  try {
    if (isLoading) isLoading.value = true

    const response = await UserService.uploadAvatar(newFile)
    successUpdate(response)
    clearAvatarData()
  } catch (err: any) {
    await showError(
        t('errors.uploadTitle'),
        err?.detail ?? `${t('errors.uploadMessage')}..`
    )
  } finally {
    if (isLoading) isLoading.value = false
  }
}

const successUpdate = (response: Url) => {
  userStore.user.avatarUrl = response.url
  messageStore.show(`${t('topMessages.successUpload')}!!`)
}

const handleDeleteAvatar = async () => {
  const confirm = await showConfirm(
      t('confirms.deleteTitle'),
      `${t('confirms.deleteMessage')}?`
  )
  if (confirm) await deleteAvatar()
}

const deleteAvatar = async () => {
  const signal = nextSignal()
  if (isLoading) isLoading.value = true

  try {
    await UserService.deleteAvatar(signal)

    successDelete()
  } catch (err: unknown) {
    if (isCanceledErr(err)) return
    await showError(
        t('errors.deleteTitle'),
        getErrMessage(err, t('errors.deleteMessage'))
    )
  } finally {
    if (isCurrent(signal) && isLoading) {
      isLoading.value = false
    }
  }
}

const successDelete = () => {
  userStore.user.avatarUrl = ''
}

const clearAvatarData = () => {
  isCropperModalVisible.value = false
  avatarFile.value = null
}
</script>

<template>

  <Upload v-model="avatarFile"
          :class="[
                    'h-full',
                    isLoading || !isUserRedact && 'pointer-events-none'
                ]"
          :disabled="isLoading || !isUserRedact"
          accept=".jpg,.jpeg,.png,.webp,.gif"
          @update:model-value="loadedAvatarFile"
  >
    <div :class="[
            'img-container relative rounded-medium h-full group',
            !userStore.user.avatarUrl && '!bg-transparent'
         ]"
         :title="t('titles.upload')"
    >
      <div class="absolute inset-0 bg-[rgba(0,0,0,.4)] transition-opacity opacity-0 hover:opacity-100 duration-300"/>

      <img v-if="userStore.user.avatarUrl"
           :src="`${BASE_URL}${userStore.user.avatarUrl}?t=${Date.now()}`"
           :alt="userStore.user.name"
      >

      <Icon v-else
            :name="FoxIcon"
            :size="30"
      />

      <Icon :name="EditIcon"
            :size="12"
            recolor
            class="abs-center z-1 transition-opacity opacity-0 group-hover:opacity-100"
      />

      <button v-if="userStore.user.avatarUrl && isUserRedact"
              class="recolor-svg flex-center transition-opacity opacity-0 z-10 absolute rounded-full top-[1px] right-[1px] group-hover:opacity-100 hover:text-accent"
              :disabled="isLoading || !isUserRedact"
              @click.stop="handleDeleteAvatar"
              type="button"
              :title="t('titles.delete')"
      >
        <Icon :name="CrossIcon" :size="6"/>
      </button>
    </div>
  </Upload>

  <Modal v-model="isCropperModalVisible"
         :size="550"
  >
    <template #default>
      <ImageCropper :file="avatarFile"
                    @cropped="handleUploadAvatar"
                    @cancel="clearAvatarData"
      />
    </template>
  </Modal>

</template>