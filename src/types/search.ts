export enum SearchTypes {
    MUSIC = 'MUSIC',
    ARTISTS = 'ARTISTS',
}

export interface Search {
    id: number
    search: string
}