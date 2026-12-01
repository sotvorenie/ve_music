import {UserWithToken} from "@/types/user.ts";
import {SearchTypes} from "@/types/search.ts";

import {AuthService} from "@api/auth/AuthService.ts";

import useUserStore from "@/stores/useUserStore.ts";

export const setToken = (token: string) => {
    localStorage.setItem("token", token)
}

const clearSearchHistories = () => {
    [...Object.values(SearchTypes)].forEach(type => {
        localStorage.removeItem(`searchHistory_${type}`)
    })
}

export const logIn = (data: UserWithToken): void => {
    const userStore = useUserStore();

    setToken(data.token)
    userStore.user = data.user
    userStore.isLogged = true
    clearSearchHistories()
}

export const logOut = (): void => {
    const userStore = useUserStore();

    localStorage.removeItem('token')
    userStore.clear()
}

export const getMe = async (): Promise<void> => {
    const userStore = useUserStore();

    const token: string = localStorage.getItem("token") || ''
    if (!token) {
        userStore.isLogged = false
        return
    }

    try {
        const data: UserWithToken = await AuthService.getMe()
        if (data.token) logIn(data)
    } catch {
        userStore.isLogged = false
    }
}