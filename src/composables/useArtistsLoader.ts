import {useI18n} from "vue-i18n";

import {getErrMessage} from "@/api";

import {showError} from "@utils/modals.ts";

import useArtistsStore from "@/stores/useArtistsStore.ts";
import useSearchStore from "@/stores/useSearchStore.ts";

export const useArtistsLoader = () => {
    const artistsStore = useArtistsStore();
    const searchStore = useSearchStore();
    const { t } = useI18n({
        messages: {
            ru: {
                error: 'Не удалось загрузить исполнителей',
            },
            en: {
                error: 'Failed to load artists',
            },
        }
    })

    const load = async (isClear = false) => {
        if (isClear) artistsStore.clear()

        try {
            await artistsStore.getArtists({
                searchName: searchStore.searchName,
                page: artistsStore.meta.page,
                limit: artistsStore.meta.limit,
            })
        } catch (err) {
            await showError(
                t('error'),
                getErrMessage(err)
            )
        }
    }

    const loadMore = () => {
        if (artistsStore.meta.hasMore && !artistsStore.isLoading) {
            return load()
        }
    }

    return {
        load,
        loadMore,
    }
}