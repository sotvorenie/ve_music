import {useI18n} from "vue-i18n";

import {getErrMessage} from "@/api";

import {showError} from "@utils/modals.ts";

import useTracksStore from "@/stores/music/useTracksStore.ts";
import useSearchStore from '@/stores/useSearchStore'
import useArtistsStore from '@/stores/useArtistsStore.ts'
import useGenresStore from '@/stores/useGenresStore'
import useMenuStore from '@/stores/useMenuStore'

export const useTracksLoader = () => {
    const tracksStore = useTracksStore()
    const searchStore = useSearchStore()
    const artistStore = useArtistsStore()
    const genresStore = useGenresStore()
    const menuStore = useMenuStore()

    const {t} = useI18n({
        messages: {
            ru: {
                errorTitle: 'Что-то пошло не так',
                errorMessage: 'Не удалось загрузить треки',
            },
            en: {
                errorTitle: 'Something went wrong',
                errorMessage: 'Failed to load tracks',
            },
        }
    })

    const load = async (isClear = false) => {
        if (isClear) tracksStore.clear()

        try {
            await tracksStore.getTracks({
                mode: menuStore.menuMode,
                searchName: searchStore.searchName,
                artistId: artistStore.currentArtist?.id,
                genreId: genresStore.currentGenre?.id,
                page: tracksStore.meta.page,
                limit: tracksStore.meta.limit,
            })
        } catch (err) {
            await showError(
                t('errorTitle'),
                getErrMessage(err, `${t('errorMessage')}..`)
            )
        }
    }

    const loadMore = () => {
        if (tracksStore.meta.hasMore && !tracksStore.isLoading) {
            return load()
        }
    }

    return {
        load,
        loadMore,
    }
}