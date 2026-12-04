<script setup lang="ts">
import {computed, ref} from "vue";
import {useI18n} from "vue-i18n";

import {Search, SearchTypes} from "@/types/search.ts";

import {isCanceledErr} from "@/api";
import {SearchService} from "@api/search/SearchService.ts";

import {useTracksLoader} from "@composables/useTracksLoader.ts";
import {useArtistsLoader} from "@composables/useArtistsLoader.ts";
import {useAbortableRequest} from "@composables/useAbortableRequest.ts";

import SearchHistory from "@components/search/SearchHistory.vue";
import SearchHints from "@components/search/SearchHints.vue";

import Tooltip from "@ui/Tooltip.vue";
import Icon from "@ui/Icon.vue";

import SearchIcon from "@icons/SearchIcon.vue";
import CrossIcon from "@icons/CrossIcon.vue";

import useSearchStore from "@/stores/useSearchStore.ts";
const searchStore = useSearchStore();
import useMenuStore from "@/stores/useMenuStore.ts";
const menuStore = useMenuStore();
import useArtistsStore from "@/stores/useArtistsStore.ts";
const artistStore = useArtistsStore();
import useGenresStore from "@/stores/useGenresStore.ts";
const genresStore = useGenresStore();
import useUserStore from "@/stores/useUserStore.ts";
const userStore = useUserStore();

const {t} = useI18n({
  messages: {
    ru: {
      placeholders: {
        all: 'Поиск по всем трекам',
        genre: 'Поиск треков в жанре',
        artists: 'Поиск исполнителя',
        artistSong: 'Поиск треков исполнителя',
        history: 'Поиск треков в истории',
        favorites: 'Поиск треков в избранном',
      },

      tooltips: {
        open: 'Открыть блок поиска',
        close: 'Закрыть блок поиска',
        search: 'Поиск',
        clear: 'Очистить поле',
      },
    },
    en: {
      placeholders: {
        all: 'Search across all tracks',
        genre: 'Searching for tracks by genre',
        artists: 'Searching for a performer',
        artistSong: "Search for an artist's tracks",
        history: 'Searching for tracks in history',
        favorites: 'Search for tracks in favorites',
      },

      tooltips: {
        open: 'Open search panel',
        close: 'Close search panel',
        search: 'Search',
        clear: 'Clear field',
      },
    },
  },
})

const {nextSignal} = useAbortableRequest()

const placeholder = computed(() => {
  if (menuStore.menuMode === 'genres') {
    if (menuStore.listMode === 'music' && genresStore.currentGenre.id === -1)
      return t('placeholders.all')
    if (menuStore.listMode === 'music' && genresStore.currentGenre.id >= 0)
      return t('placeholders.genre') + ' ' + genresStore.currentGenre.name
    if (menuStore.listMode === 'artists')
      return t('placeholders.artists')
    if (menuStore.listMode === 'music' && artistStore.currentArtist.id >= 0)
      return t('placeholders.artistSong') + ' ' + artistStore.currentArtist.name
  }
  if (menuStore.menuMode === 'history')
    return t('placeholders.history')
  if (menuStore.menuMode === 'favorites')
    return t('placeholders.favorites')
})

const isSearchAbsoluteOpen = ref<boolean>(false)

const inputRef = ref<HTMLInputElement | null>(null)

const onFocus = () => {
  isSearchAbsoluteOpen.value = true
}

const onBlur = () => {
  isSearchAbsoluteOpen.value = false
}

const search = async (setToHistory: boolean = false) => {
  const isArtistsPage = menuStore.listMode === 'artists'
  const type = isArtistsPage ? SearchTypes.ARTISTS : SearchTypes.MUSIC
  inputRef.value?.blur()

  const signal = nextSignal()

  try {
    const promises: Promise<unknown>[] = [isArtistsPage ? useArtistsLoader().load(true) : useTracksLoader().load(true)]

    if (setToHistory) {
      const formattedName = searchStore.searchName.trim()
      const isDuplicate = searchStore.searchHistory.some(s => s.search === formattedName)
      if (isDuplicate || formattedName.length < 1) return

      if (userStore.isLogged) {
        promises.push(
            SearchService.create(
                formattedName,
                type,
                signal,
            )
        )
      } else {
        searchStore.searchHistory.push({
          id: Date.now(),
          search: formattedName,
        })
        localStorage.setItem(`searchHistory_${type}`, JSON.stringify(searchStore.searchHistory))
      }
    }

    const results = await Promise.allSettled(promises)
    const newSearchResult = results[1]

    if (newSearchResult?.status === 'fulfilled' && newSearchResult.value) {
      searchStore.searchHistory.push(newSearchResult.value as Search)
    }
  } catch (err: unknown) {
    if (isCanceledErr(err)) return
  }
}

const handleClear = async () => {
  searchStore.searchName = ''
  await search()
  inputRef.value?.focus()
}
</script>

<template>

  <div class="search">
    <Tooltip class="!absolute z-[1000] top-5.5 3xl:top-7.5 left-20 3xl:left-25"
             position="bottom-right"
             has-delay
    >
      <template #activator>
        <Transition name="scale" mode="out-in">
          <button :key="`${searchStore.isOpen}`"
                  class="recolor-svg square-9 3xl:square-10 hover:text-accent"
                  @click="searchStore.isOpen = !searchStore.isOpen"
                  type="button"
          >
            <Icon v-if="!searchStore.isOpen"
                  :name="SearchIcon"
                  :size="35"
            />
            <Icon v-else
                  :name="CrossIcon"
                  :size="35"
            />
          </button>
        </Transition>
      </template>

      <template #default>
        <Transition name="fade-fast" mode="out-in">
          <span :key="`${searchStore.isOpen}`">
            {{searchStore.isOpen ? t('tooltips.close') : t('tooltips.open')}}
          </span>
        </Transition>
      </template>
    </Tooltip>

    <Transition name="list">
      <div v-if="searchStore.isOpen"
           :class="[
               'absolute left-64 3xl:left-100 z-[1000] w-105 transition-[top] duration-300',
               menuStore.menuMode === 'genres' ? 'top-15' : 'top-20'
           ]"
      >
        <div class="relative h-13 3xl:h-15 flex overflow-hidden bg-dark-15 rounded-[1rem] border border-light z-10">
          <Transition :name="searchStore.searchName ? '' : 'fade'" mode="out-in">
            <input :key="`${menuStore.menuMode}-${menuStore.listMode}-${genresStore.currentGenre.id}`"
                   class="w-full bg-transparent h-full pl-5 pr-25 3xl:pr-27"
                   v-model="searchStore.searchName"
                   :placeholder="placeholder"
                   @keydown.enter="search()"
                   @focus="onFocus"
                   @blur="onBlur"
                   ref="inputRef"
            >
          </Transition>

          <Transition name="scale">
            <button v-if="searchStore.searchName"
                    class="recolor-svg square-6 3xl:square-8 abs-y right-[14%] 3xl:right-[17%] flex-center hover:text-accent"
                    @click="handleClear"
                    :title="t('tooltips.clear')"
                    type="button"
            >
              <Icon :name="CrossIcon" :size="30" :laptop-size="24"/>
            </button>
          </Transition>

          <button :class="[
                    'recolor-svg absolute flex-center top-0 right-0 w-[12%] 3xl:w-[15%] h-full p-4 bg-dark-alt !transition-[translate,opacity] hover:text-accent',
                    searchStore.searchName ? 'translate-x-0 opacity-100' : 'translate-x-full opacity-0'
                  ]"
                  @click="search()"
                  :title="t('tooltips.search')"
                  type="button"
          >
            <Icon :name="SearchIcon" :size="20"/>
          </button>
        </div>

        <template v-if="isSearchAbsoluteOpen">
          <SearchHints @click-search="search(true)"/>

          <Suspense>
            <template #default>
              <SearchHistory @click-search="search"/>
            </template>
          </Suspense>
        </template>
      </div>
    </Transition>
  </div>

</template>