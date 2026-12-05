const LANGUAGES = {
  en: "English",
  es: "Spanish",
  ar: "Arabic",
};

const api = globalThis.browser ?? globalThis.chrome;
const form = document.querySelector("#word-form");
const textInput = document.querySelector("#word-text");
const languageInput = document.querySelector("#word-language");
const wordList = document.querySelector("#word-list");
const emptyState = document.querySelector("#empty-state");
const wordCount = document.querySelector("#word-count");
const status = document.querySelector("#status");

async function getSavedWords() {
  const data = await api.storage.local.get({ savedWords: [] });
  return Array.isArray(data.savedWords) ? data.savedWords : [];
}

async function saveWords(savedWords) {
  await api.storage.local.set({ savedWords });
}

function renderWords(savedWords) {
  wordList.replaceChildren();
  wordCount.textContent = String(savedWords.length);
  emptyState.hidden = savedWords.length > 0;

  for (const word of [...savedWords].reverse()) {
    const item = document.createElement("li");
    item.className = "word-card";

    const top = document.createElement("div");
    top.className = "card-top";
    const text = document.createElement("span");
    text.className = "word-text";
    text.textContent = word.text;
    const language = document.createElement("span");
    language.className = "language-tag";
    language.textContent = LANGUAGES[word.language] ?? "Other";
    top.append(text, language);

    const bottom = document.createElement("div");
    bottom.className = "card-bottom";
    const source = document.createElement("span");
    if (word.pageUrl && /^https?:/.test(word.pageUrl)) {
      const link = document.createElement("a");
      link.href = word.pageUrl;
      link.target = "_blank";
      link.rel = "noreferrer";
      link.textContent = word.pageTitle || "Source page";
      source.append(link);
    } else {
      source.textContent = "Added manually";
    }

    const removeButton = document.createElement("button");
    removeButton.className = "delete-button";
    removeButton.type = "button";
    removeButton.textContent = "Remove";
    removeButton.setAttribute("aria-label", `Remove ${word.text}`);
    removeButton.addEventListener("click", async () => {
      try {
        const currentWords = await getSavedWords();
        await saveWords(currentWords.filter((savedWord) => savedWord.id !== word.id));
        status.textContent = "Word removed.";
        await refreshWords();
      } catch (error) {
        console.error("Could not remove saved word:", error);
        status.textContent = "Could not remove this word. Please try again.";
      }
    });

    bottom.append(source, removeButton);
    item.append(top, bottom);
    wordList.append(item);
  }
}

async function refreshWords() {
  renderWords(await getSavedWords());
}

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  const text = textInput.value.trim();
  if (!text) {
    status.textContent = "Enter a word or phrase first.";
    return;
  }

  try {
    const savedWords = await getSavedWords();
    savedWords.push({
      id: crypto.randomUUID(),
      text,
      language: languageInput.value,
      pageTitle: "",
      pageUrl: "",
      createdAt: new Date().toISOString(),
    });
    await saveWords(savedWords);
    textInput.value = "";
    status.textContent = "Saved on this device.";
    await refreshWords();
  } catch (error) {
    console.error("Could not save manual word:", error);
    status.textContent = "Could not save this word. Please try again.";
  }
});

refreshWords().catch((error) => {
  console.error("Could not load saved words:", error);
  status.textContent = "Could not load saved words. Please reload the extension.";
});
