// Writewell browser extension — by Tanzir Ahmed.
const api = globalThis.browser ?? globalThis.chrome;
const pageUrl = (text) =>
  api.runtime.getURL("index.html") + (text ? `?text=${encodeURIComponent(text.slice(0, 20000))}` : "");

api.runtime.onInstalled.addListener(() => {
  api.contextMenus.create({
    id: "writewell-check",
    title: "Check “%s” with Writewell",
    contexts: ["selection"],
  });
});

api.contextMenus.onClicked.addListener((info) => {
  if (info.menuItemId === "writewell-check") api.tabs.create({ url: pageUrl(info.selectionText ?? "") });
});

api.action.onClicked.addListener(() => {
  api.tabs.create({ url: pageUrl("") });
});
