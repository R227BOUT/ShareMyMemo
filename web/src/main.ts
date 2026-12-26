import { createApp } from "vue";
import App from "./App.vue";
import { desktop } from "./desktop";
import "./style.css";
// ShareMyMemo (2026): visual overrides and additions live in a separate layer.
import "./smm.css";

if (desktop) document.documentElement.classList.add("desktop");

createApp(App).mount("#app");
