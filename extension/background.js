const LANGUAGES = [
  { code: "en", label: "English" },
  { code: "es", label: "Spanish" },
  { code: "ar", label: "Arabic" },
];

const MENU_PREFIX = "language-navigator-save-";
const api = globalThis.browser ?? globalThis.chrome;

api.runtime.onInstalled.addListener(() => {
  Promise.resolve(api.contextMenus.removeAll())
    .then(() => {
      api.contextMenus.create({
        id: "language-navigator-save",
        title: "Save to Language-Navigator",
        contexts: ["selection"],
      });

      for (const language of LANGUAGES) {
        api.contextMenus.create({
          id: `${MENU_PREFIX}${language.code}`,
          parentId: "language-navigator-save",
          title: `Save as ${language.label}`,
          contexts: ["selection"],
        });
      }
    })
    .catch((error) => console.error("Could not create save menu:", error));
});

api.contextMenus.onClicked.addListener(async (info, tab) => {
  if (!info.menuItemId.startsWith(MENU_PREFIX) || !info.selectionText) return;

  const text = info.selectionText.trim();
  if (!text) return;

  const languageCode = info.menuItemId.slice(MENU_PREFIX.length);
  if (!LANGUAGES.some((language) => language.code === languageCode)) return;

  try {
    const data = await api.storage.local.get({ savedWords: [] });
    const savedWords = Array.isArray(data.savedWords) ? data.savedWords : [];
    savedWords.push({
      id: crypto.randomUUID(),
      text,
      language: languageCode,
      pageTitle: tab?.title ?? "",
      pageUrl: tab?.url ?? "",
      createdAt: new Date().toISOString(),
    });

    await api.storage.local.set({ savedWords });
  } catch (error) {
    console.error("Could not save selected word:", error);
  }
});
