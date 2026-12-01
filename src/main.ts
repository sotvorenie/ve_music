import '@/assets/styles/globals.css'
import '@/assets/styles/main.scss'
import 'vue-advanced-cropper/dist/style.css';

import { createApp } from 'vue'
import {createPinia} from "pinia";
import { autoAnimatePlugin } from '@formkit/auto-animate/vue'
import App from '@/App.vue'
import i18n from "@/i18n.ts";

import {getMe} from "@utils/auth.ts";

const app = createApp(App);
app.use(createPinia());
app.use(autoAnimatePlugin);
app.use(i18n)

await getMe()

app.mount("#app");