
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
    "index.csr.html": {size: 10126, hash: "c7040cd079e5c61b8a08e04160eb672d3560bd1e1a892c2c4b88512ca25a82c5", text: () => import("./assets-chunks/index_csr_html.mjs").then(m => m.default)},
    "index.server.html": {size: 2435, hash: "2437b97980d40e5aeca141413d1f0d7eaca455d4cdf3da287c915d7f60db30c4", text: () => import("./assets-chunks/index_server_html.mjs").then(m => m.default)},
    "index.html": {size: 21819, hash: "00ac6ba313bc859dcc008a2a9a83d34769129e7c0f5dc633f137807ebe734601", text: () => import("./assets-chunks/index_html.mjs").then(m => m.default)},
    "styles-CEPSSXRC.css": {size: 107653, hash: "uNQYXuAr0rU", text: () => import("./assets-chunks/styles-CEPSSXRC_css.mjs").then(m => m.default)}
  },
};
