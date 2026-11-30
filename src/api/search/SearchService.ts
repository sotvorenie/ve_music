import {ListResponse} from "@/types/response.ts";
import {Search, SearchTypes} from "@/types/search.ts";

import {apiDelete, apiGet, apiPost} from "@/api";

export const SearchService = {
    getTracksHints(
        name: string = '',
        artistId: number = -1,
        genreId: number = -1,
        signal?: AbortSignal,
    ): Promise<ListResponse<string>> {
        const params = new URLSearchParams({
            name,
        })

        if (artistId >= 0) params.append('artist_id', String(artistId))
        if (genreId >= 0) params.append('genre_id', String(genreId))

        return apiGet(`/search/music/hints?${params}`, {signal})
    },

    getArtistsHints(
        name: string = '',
        artistId: number = -1,
        genreId: number = -1,
        signal?: AbortSignal,
    ): Promise<ListResponse<string>> {
        const params = new URLSearchParams({
            name,
        })

        if (artistId >= 0) params.append('artist_id', String(artistId))
        if (genreId >= 0) params.append('genre_id', String(genreId))

        return apiGet(`/search/artists/hints?${params}`, {signal})
    },

    getList(
        signal?: AbortSignal,
    ): Promise<ListResponse<Search>> {
        return apiGet('/search', {signal})
    },

    create(
        search: string,
        type: SearchTypes,
        signal?: AbortSignal,
    ): Promise<Search> {
        const payload = {
            search,
            type,
        }
        return apiPost('/search', payload, {signal})
    },

    delete(
        id: number,
        signal?: AbortSignal,
    ): Promise<void> {
        return apiDelete(`/search/${id}`, {signal})
    },
}