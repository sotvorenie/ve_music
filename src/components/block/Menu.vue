<script setup lang="ts">
import {ref} from "vue";
import {useI18n} from "vue-i18n";

import {Genre} from "@/types/genre.ts";

import {menuList} from "@data/menuList.ts";

import {GenreService} from "@api/genre/GenreService.ts";

import Modal from "@ui/Modal.vue";
import Icon from "@ui/Icon.vue";

import useMenuStore from "@/stores/useMenuStore.ts";
const menuStore = useMenuStore();
import useUserStore from "@/stores/useUserStore.ts";
const userStore = useUserStore();
import useGenresStore from "@/stores/useGenresStore.ts";
const genresStore = useGenresStore();
import useArtistsStore from "@/stores/useArtistsStore.ts";
const artistStore = useArtistsStore();

const {t} = useI18n({
  messages: {
    ru: {
      menu: {
        genres: 'Жанры',
        history: 'История',
        favorites: 'Избранное',
      },

      indexText: 'необходимо авторизоваться',
      history: 'Для доступа к истории прослушиваний',
      favorites: 'Для доступа к понравившимся трекам',
    },
    en: {
      menu: {
        genres: 'Genres',
        history: 'History',
        favorites: 'Favorites',
      },

      indexText: 'you need to log in',
      history: 'To access your listening history',
      favorites: 'To access your favorite tracks',
    },
  },
})

const activeTabIndex = ref<number>(0)

const modalText = ref<string>('')
const allErrorsText: Record<string, string> = {
  history: `${t('history')} ${t('indexText')}`,
  favorites: `${t('favorites')} ${t('indexText')}`,
}

const handleErrorModal = (type: string, func: Function) => {
  modalText.value = allErrorsText[type]
  func()
}

const handleMenuItem = (index: number) => {
  artistStore.currentArtist.id = -1
  activeTabIndex.value = index
  menuStore.menuMode = menuList[index].value as 'genres' | 'history' | 'favorites'
  menuStore.listMode = 'music'
}

const handleGenre = (genre: Genre) => {
  artistStore.currentArtist.id = -1
  genresStore.currentGenre = genre
  menuStore.listMode = 'music'
}

const getGenres = async () => {
  try {
    const response = await GenreService.getGenres()
    genresStore.genres = [{id: -1, name: 'All'}, ...response.data]
  } catch {}
}

await getGenres()
</script>

<template>

  <Modal close-visible>
    <template #default>
      {{modalText}}
    </template>
  </Modal>

  <div v-if="genresStore.genres.length"
       class="menu abs-y z-10 left-5 3xl:left-7.5 w-52 3xl:w-70"
  >
    <ul class="flex flex-col">
      <li v-for="(item, index) in menuList"
          :key="item.value"
          class="menu__item"
      >
        <Modal close-visible>
          <template #activator="{open}">
            <button :class="[
                        'p-4 3xl:p-5 recolor-svg flex items-center w-full rounded-regular gap-2.5 hover:bg-dark-alt/75 hover:text-accent',
                        activeTabIndex === index && 'pointer-events-none bg-dark-15',
                    ]"
                    @click="userStore.isLogged ? handleMenuItem(index) : handleErrorModal(item.value, open)"
                    type="button"
            >
              <Icon :name="item.icon" :size="35"/>
              <span class="menu__name">{{t(`menu.${item.value}`)}}</span>
            </button>
          </template>

          <template #default>
            <p class="text-center">{{modalText}}</p>
          </template>
        </Modal>

        <div :class="[
                 'menu__wrapper overflow-hidden grid transition-[grid-template-rows] duration-500',
                 activeTabIndex === 0 ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'
             ]"
        >
          <div :class="[
                    'menu__wrapper-inner min-h-0 transition-opacity duration-800',
                    activeTabIndex !== 0 && 'opacity-0'
               ]"
          >
            <ul v-if="index === 0"
                class="flex flex-col relative bg-[color-mix(in_srgb,_var(--dark-15),_transparent_25%)] rounded-regular ml-5 mt-2.5 max-h-[50vh] overflow-y-auto"
            >
              <li v-for="genre in genresStore.genres"
                  :key="genre.id"
                  class="menu__item w-full z-1"
              >
                <button :class="[
                            'p-3.5 3xl:p-5 font-medium w-full text-left rounded-regular transition-[backdrop-filter] hover:backdrop-brightness-[.88] hover:text-accent',
                            genresStore.currentGenre.id === genre.id && artistStore.currentArtist.id < 0 && 'pointer-events-none backdrop-brightness-[.8]',
                        ]"
                        @click="handleGenre(genre)"
                        type="button"
                >
                  {{genre?.name}}
                </button>
              </li>
            </ul>
          </div>
        </div>
      </li>
    </ul>
  </div>

</template>