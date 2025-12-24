import i18n from "i18next";
import { initReactI18next } from "react-i18next";

const resources = {
  en: {
    translation: {
      welcome: "Welcome",
      dashboard: "Dashboard",
      food: "Food",
      categories: "Categories",
      fooditems: "Food Items",
      modifiers: "Modifiers",
      ingredients: "Ingredients",
      expenses: "Expenses",
      users: "Users",
      language: "Language",
      currentLanguage: "Current Language",
    },
  },
  ar: {
    translation: {
      welcome: "مرحبا",
      dashboard: "لوحة التحكم",
      food: "الطعام",
      categories: "الفئات",
      fooditems: "عناصر الطعام",
      modifiers: "المعدلات",
      ingredients: "المكونات",
      expenses: "النفقات",
      users: "المستخدمون",
      language: "اللغة",
      currentLanguage: "اللغة الحالية",
    },
  },
  fr: {
    translation: {
      welcome: "Bienvenue",
      dashboard: "Tableau de bord",
      food: "Nourriture",
      categories: "Catégories",
      fooditems: "Articles alimentaires",
      modifiers: "Modificateurs",
      ingredients: "Ingrédients",
      expenses: "Dépenses",
      users: "Utilisateurs",
      language: "Langue",
      currentLanguage: "Langue actuelle",
    },
  },
};

i18n.use(initReactI18next).init({
  resources,
  lng: "en",
  fallbackLng: "en",
  interpolation: { escapeValue: false },
});

export default i18n;
