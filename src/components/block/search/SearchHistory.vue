<script setup lang="ts">
import {SearchTypes} from "@/types/search.ts";

import {isCanceledErr} from "@/api";
import {SearchService} from "@api/search/SearchService.ts";

import {useAbortableRequest} from "@composables/useAbortableRequest.ts";

import SearchList from "@components/search/SearchList.vue";

import useSearchStore from "@/stores/useSearchStore.ts";
const searchStore = useSearchStore();
import useMenuStore from "@/stores/useMenuStore.ts";
const menuStore = useMenuStore();
import useUserStore from "@/stores/useUserStore.ts";
import {computed} from "vue";
const userStore = useUserStore();

const emit = defineEmits<{
  clickSearch: []
}>()

const {nextSignal, isCurrent} = useAbortableRequest()

const searchType = computed(() => {
  return menuStore.listMode === 'artists' ? SearchTypes.ARTISTS : SearchTypes.MUSIC
})

const handleSearch = (search: string) => {
  searchStore.searchName = search
  emit('clickSearch')
}

const deleteSearch = async (id: number) => {
  const signal = nextSignal()

  try {
    if (userStore.isLogged) {
      await SearchService.delete(id, signal)
    }
  } catch (err:unknown) {
    if (isCanceledErr(err)) return
  } finally {
    if (isCurrent(signal)) {
      searchStore.searchHistory = searchStore.searchHistory.filter(search => search.id !== id)

      if (!userStore.isLogged) {
        localStorage.setItem(`searchHistory_${searchType.value}`, JSON.stringify(searchStore.searchHistory))
      }
    }
  }
}

const getSearchHistory = async () => {
  const signal = nextSignal()

  try {
    let response
    if (userStore.isLogged) {
      response = await SearchService.getList(searchType.value, signal)
    } else {
      response = {
        data: JSON.parse(localStorage.getItem(`searchHistory_${searchType.value}`) ?? '[]')
      }
    }

    searchStore.searchHistory = response.data
  } catch (err:unknown) {
    if (isCanceledErr(err)) return
  }
}

await getSearchHistory()
</script>

<template>

  <SearchList v-if="!searchStore.searchName.length"
              :items="searchStore.searchHistory"
              has-delete
              @select="handleSearch"
              @delete="deleteSearch"
  />

</template>