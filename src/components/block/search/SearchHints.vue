<script setup lang="ts">
import {ref, watch} from "vue";
import throttle from "lodash/throttle";

import {Search} from "@/types/search.ts";

import {isCanceledErr} from "@/api";
import {SearchService} from "@api/search/SearchService.ts";

import {useAbortableRequest} from "@composables/useAbortableRequest.ts";

import SearchList from "@components/search/SearchList.vue";

import useSearchStore from "@store/useSearchStore.ts";
const searchStore = useSearchStore();
import useMenuStore from "@store/useMenuStore.ts";
const menuStore = useMenuStore();
import useArtistsStore from "@store/useArtistsStore.ts";
const artistsStore = useArtistsStore();
import useGenresStore from "@store/useGenresStore.ts";
const genresStore = useGenresStore();

const emit = defineEmits<{
  clickSearch: []
}>()

const {nextSignal} = useAbortableRequest()

const items = ref<Search[]>([])

let isSelected = false

const handleSearch = (search: string) => {
  isSelected = true
  searchStore.searchName = search
  emit('clickSearch')
}

const getHints = async () => {
  const signal = nextSignal()

  try {
    const response = menuStore.listMode === 'music'
        ? await SearchService.getTracksHints(
            searchStore.searchName,
            artistsStore.currentArtist.id,
            genresStore.currentGenre.id,
            signal,
        )
        : await SearchService.getArtistsHints(
            searchStore.searchName,
            artistsStore.currentArtist.id,
            genresStore.currentGenre.id,
            signal,
        )

    items.value = response.data.map((r, index)=> ({
      id: index,
      search: r,
    }))
  } catch (err) {
    if (isCanceledErr(err)) return
  }
}

const throttledGetHints = throttle(getHints, 400)

watch(
    () => menuStore.listMode,
    () => items.value = []
)

watch(
    () => searchStore.searchName,
    () => {
      if (!isSelected) throttledGetHints()
    }
)
</script>

<template>

  <SearchList v-if="searchStore.searchName.length"
              :items="items"
              @select="handleSearch"
  />

</template>