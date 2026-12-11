
export default {
  bootstrap: () => import('./main.server.mjs').then(m => m.default),
  inlineCriticalCss: true,
  baseHref: "/",
  locale: undefined,
  routes: [
  {
    "renderMode": 2,
    "route": "/"
  }
],
  entryPointToBrowserMapping: undefined,
  assets: {
    "index.csr.html": {size: 10025, hash: "8caa8982b5ced7e012638033be06c4d8971f8609f41c50a88893e402cb21fdbe", text: () => import("./assets-chunks/index_csr_html.mjs").then(m => m.default)},
    "index.server.html": {size: 2435, hash: "68c687bcbd7de7cfd1f6e33e41b6e1ca97199c04fe789ddf893f278a1f868db2", text: () => import("./assets-chunks/index_server_html.mjs").then(m => m.default)},
    "index.html": {size: 21712, hash: "d26e95fcf7c2a35f7d012466cf49c90d7c8e7a13c051244c4be35f1f95a70493", text: () => import("./assets-chunks/index_html.mjs").then(m => m.default)},
    "styles-HF53ALCH.css": {size: 106815, hash: "lpM2JHDMG4s", text: () => import("./assets-chunks/styles-HF53ALCH_css.mjs").then(m => m.default)}
  },
};
