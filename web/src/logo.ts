// Modified by ShareMyMemo (2026): new module: the brand logo URL, served by the Python app from its static folder.
// Bound dynamically in templates: a static src="/logo.png" attribute is rewritten by Vite into an asset
// import, which breaks under vitest SSR transform (file:///logo.png fs read). Same URL at runtime.
export const LOGO_URL = "/logo.png";
