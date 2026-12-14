export const LANGS = ["en", "hi", "hinglish"] as const;
export type Lang = (typeof LANGS)[number];
export const DEFAULT_LANG: Lang = "en";

export const isLang = (value: string): value is Lang =>
  (LANGS as readonly string[]).includes(value);

/** Label shown in the language dropdown, in the language itself. */
export const LANG_LABELS: Record<Lang, string> = {
  en: "English",
  hi: "हिन्दी",
  hinglish: "Hinglish",
};

/** BCP 47 tags for <html lang> and hreflang. */
export const LANG_TAGS: Record<Lang, string> = {
  en: "en",
  hi: "hi",
  hinglish: "hi-Latn",
};

export const SITE_NAME = "RAG Complete Guide";
export const SITE_SHORT_NAME = "RAG Guide";

const en = {
  description:
    "Retrieval-Augmented Generation from basics to advanced: pipelines, vector databases, frameworks, evaluation and production.",
  topics: "topics",
  categories: "categories",
  startReading: "Start reading",
  searchPlaceholder: "Search topics…",
  search: "Search",
  noResults: "No matching topics.",
  previous: "Previous",
  next: "Next",
  overview: "Overview",
  stillWriting: "This topic is still being written.",
  openFullScreen: "Open full screen",
  notTranslated: "This page isn't translated yet, so it is shown in English.",
  toggleSidebar: "Toggle sidebar",
  closeSidebar: "Close sidebar",
  toggleTheme: "Toggle light / dark theme",
  language: "Language",
  notFoundTitle: "Page not found",
  notFoundText: "This page doesn't exist or was moved.",
  goHome: "Go home",
};

export type Strings = typeof en;

export const STRINGS: Record<Lang, Strings> = {
  en,
  hi: {
    description:
      "Retrieval-Augmented Generation बुनियादी से एडवांस तक: pipelines, vector databases, frameworks, evaluation और production.",
    topics: "विषय",
    categories: "श्रेणियाँ",
    startReading: "पढ़ना शुरू करें",
    searchPlaceholder: "विषय खोजें…",
    search: "खोजें",
    noResults: "कोई विषय नहीं मिला।",
    previous: "पिछला",
    next: "अगला",
    overview: "परिचय",
    stillWriting: "यह विषय अभी लिखा जा रहा है।",
    openFullScreen: "फ़ुल स्क्रीन में खोलें",
    notTranslated: "इस पेज का अनुवाद अभी नहीं हुआ है, इसलिए यह अंग्रेज़ी में दिखाया गया है।",
    toggleSidebar: "साइडबार दिखाएँ / छिपाएँ",
    closeSidebar: "साइडबार बंद करें",
    toggleTheme: "लाइट / डार्क थीम बदलें",
    language: "भाषा",
    notFoundTitle: "पेज नहीं मिला",
    notFoundText: "यह पेज मौजूद नहीं है या हटा दिया गया है।",
    goHome: "होम पर जाएँ",
  },
  hinglish: {
    description:
      "Retrieval-Augmented Generation basics se advanced tak: pipelines, vector databases, frameworks, evaluation aur production.",
    topics: "topics",
    categories: "categories",
    startReading: "Padhna shuru karein",
    searchPlaceholder: "Topics search karein…",
    search: "Search",
    noResults: "Koi matching topic nahi mila.",
    previous: "Pichhla",
    next: "Agla",
    overview: "Overview",
    stillWriting: "Yeh topic abhi likha ja raha hai.",
    openFullScreen: "Full screen mein kholein",
    notTranslated: "Is page ka translation abhi nahi hua hai, isliye English mein dikhaya gaya hai.",
    toggleSidebar: "Sidebar dikhayein / chhupayein",
    closeSidebar: "Sidebar band karein",
    toggleTheme: "Light / dark theme badlein",
    language: "Bhasha",
    notFoundTitle: "Page nahi mila",
    notFoundText: "Yeh page exist nahi karta ya move ho gaya hai.",
    goHome: "Home par jaayein",
  },
};
