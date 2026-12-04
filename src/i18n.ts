import { createI18n } from 'vue-i18n'

const i18n = createI18n({
    legacy: false,
    locale: 'ru',
    fallbackLocale: 'en',
    messages: {
        ru: {
            globals: {
                buttons: {
                    edit: 'Редактировать',
                },
            },
        },
        en: {
            globals: {
                buttons: {
                    edit: 'Edit',
                },
            },
        },
    },
})

export default i18n