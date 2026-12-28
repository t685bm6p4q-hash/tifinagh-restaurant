import type { Locale } from './i18n/config'

/** Paris est en UTC+1 au 1er janvier 2027 ; retrait à 02h00 heure locale. */
export const NEW_YEAR_MENU_END = Date.parse('2027-01-01T02:00:00+01:00')

export function isNewYearMenuActive(now: number = Date.now()): boolean {
  return now < NEW_YEAR_MENU_END
}

export function seasonalLocale(locale: Locale): 'fr' | 'en' {
  return locale === 'fr' ? 'fr' : 'en'
}

export const seasonalEvents = {
  fr: {
    newYear: {
      title: 'Menu du réveillon', date: '31 décembre 2026', price: '65 € / personne',
      drinks: 'Coupe de champagne de bienvenue · Eau minérale plate ou gazeuse incluse',
      discover: 'Découvrir le menu du réveillon', poster: '/images/events/reveillon-2026-fr-story-original-titre-v33.webp', posterWidth: 1080, posterHeight: 1920,
      posterLabel: 'Agrandir l’affiche du menu du réveillon', book: 'Réserver pour le réveillon',
      courses: [
        { title: 'Les entrées', items: [
          ['Foie gras de canard maison', 'Confiture de figues et brioche toastée'],
          ['Vol-au-vent aux noix de Saint-Jacques', 'Sauce crémeuse au champagne et fondue de poireaux'],
          ['Gravlax de saumon maison', 'Crème citron vert, framboises acidulées, pickles d’oignon rouge et aneth'],
        ] },
        { title: 'Les plats', items: [
          ['Suprême de pintade aux marrons', 'Pommes Anna, carottes fanes glacées et jus de volaille'],
          ['Filet de bœuf façon Chateaubriand', 'Crème aux morilles et gratin dauphinois'],
          ['Risotto crémeux à la truffe', 'Poêlée de champignons nobles et tuile de parmesan'],
        ] },
        { title: 'Les desserts', items: [
          ['Royal chocolat', 'Croustillant praliné et mousse au chocolat noir'],
          ['Tartelette citron-yuzu', 'Meringue italienne et fruits rouges'],
          ['Poire pochée aux épices', 'Sauce chocolat et glace vanille'],
        ] },
      ],
    },
    bourguignon: {
      eyebrow: 'Nouveau rendez-vous gourmand', title: 'Les mercredis, c’est bourguignon !',
      intro: 'Chaque mercredi, retrouvez un grand classique du bistrot français au Tifinagh, à Montmartre, entre Pigalle et la Place de Clichy.',
      dishes: ['Le bourguignon de légumes façon Tifinagh, en version végétarienne.', 'Le bœuf bourguignon traditionnel.'],
      location: 'Rendez-vous au 17 avenue Rachel, Paris 18, à deux pas du Moulin Rouge.',
      poster: '/images/events/bourguignon-fr-mercredi-story-v2.webp', posterWidth: 1080, posterHeight: 1920, posterLabel: 'Agrandir l’affiche des mercredis bourguignon', book: 'Réserver une table',
    },
  },
  en: {
    newYear: {
      title: 'New Year’s Eve menu', date: '31 December 2026', price: '€65 per person',
      drinks: 'Welcome glass of champagne · Still or sparkling mineral water included',
      discover: 'Discover the New Year’s Eve menu', poster: '/images/events/reveillon-2026-en-story-original-titre-v33.webp', posterWidth: 1080, posterHeight: 1920,
      posterLabel: 'Enlarge the New Year’s Eve menu poster', book: 'Book for New Year’s Eve',
      courses: [
        { title: 'Starters', items: [
          ['Homemade duck foie gras', 'Fig jam and toasted brioche'],
          ['Scallop vol-au-vent', 'Creamy champagne sauce and melted leeks'],
          ['Homemade salmon gravlax', 'Lime cream, tangy raspberries, pickled red onion and dill'],
        ] },
        { title: 'Main courses', items: [
          ['Guinea fowl supreme with chestnuts', 'Anna potatoes, glazed baby carrots and poultry jus'],
          ['Chateaubriand-style beef fillet', 'Morel cream sauce and dauphinois potatoes'],
          ['Creamy truffle risotto', 'Sautéed fine mushrooms and Parmesan tuile'],
        ] },
        { title: 'Desserts', items: [
          ['Chocolate royal', 'Crunchy praline and dark chocolate mousse'],
          ['Lemon and yuzu tartlet', 'Italian meringue and red berries'],
          ['Spiced poached pear', 'Chocolate sauce and vanilla ice cream'],
        ] },
      ],
    },
    bourguignon: {
      eyebrow: 'A new weekly favourite', title: 'Wednesdays are bourguignon day!',
      intro: 'Every Wednesday, enjoy a French bistro classic at Le Tifinagh in Montmartre, between Pigalle and Place de Clichy.',
      dishes: ['Le Tifinagh’s vegetarian vegetable bourguignon.', 'Traditional beef bourguignon.'],
      location: 'Find us at 17 avenue Rachel, Paris 18, a short walk from the Moulin Rouge.',
      poster: '/images/events/bourguignon-en-wednesday-story-v2.webp', posterWidth: 1080, posterHeight: 1920, posterLabel: 'Enlarge the Wednesday bourguignon poster', book: 'Book a table',
    },
  },
} as const
