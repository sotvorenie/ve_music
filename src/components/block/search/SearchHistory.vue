<script setup lang="ts">
import {ref} from "vue";

import {Search, SearchTypes} from "@/types/search.ts";

import {isCanceledErr} from "@/api";
import {SearchService} from "@api/search/SearchService.ts";

import {useAbortableRequest} from "@composables/useAbortableRequest.ts";

import SearchList from "@components/search/SearchList.vue";

import useSearchStore from "@store/useSearchStore.ts";
const searchStore = useSearchStore();
import useMenuStore from "@store/useMenuStore.ts";
const menuStore = useMenuStore();

const emit = defineEmits<{
  clickSearch: []
}>()

const {nextSignal, isCurrent} = useAbortableRequest()

const searchItems = ref<Search[]>([])

const handleSearch = (search: string) => {
  searchStore.searchName = search
  emit('clickSearch')
}

const deleteSearch = async (id: number) => {
  const signal = nextSignal()

  try {
    await SearchService.delete(id, signal)
  } catch (err:unknown) {
    if (isCanceledErr(err)) return
  } finally {
    if (isCurrent(signal)) {
      searchItems.value = searchItems.value.filter(search => search.id !== id)
    }
  }
}

const getSearchHistory = async () => {
  const isArtistsPage = menuStore.listMode === 'artists'
  const signal = nextSignal()

  try {
    const response = await SearchService.getList(isArtistsPage ? SearchTypes.ARTISTS : SearchTypes.MUSIC, signal)
    searchItems.value = response.data
  } catch (err:unknown) {
    if (isCanceledErr(err)) return
  }
}

await getSearchHistory()
</script>

<template>

  <SearchList v-if="!searchStore.searchName.length"
              :items="searchItems"
              has-delete
              @select="handleSearch"
              @delete="deleteSearch"
  />

</template>