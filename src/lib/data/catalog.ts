// Catálogo base del MVP mock: categorías, tipos de evento y zonas. Todo hardcodeado.

export type L = { es: string; en: string };

export const CATEGORY_SLUGS = [
  "lugares",
  "banquete",
  "musica",
  "foto-video",
  "decoracion",
  "mobiliario",
  "belleza",
  "invitaciones",
  "otros",
] as const;

export type CategorySlug = (typeof CATEGORY_SLUGS)[number];

export type Category = {
  slug: CategorySlug;
  name: L;
  short: L;
  heading: L;
  intro: L;
  subs: { slug: string; name: L }[];
  photo: string;
};

export const CATEGORIES: Category[] = [
  {
    slug: "lugares",
    name: { es: "Lugares y salones", en: "Venues" },
    short: { es: "Lugares", en: "Venues" },
    heading: { es: "Lugares y salones para eventos en Monterrey", en: "Event venues in Monterrey" },
    intro: {
      es: "Salones, jardines, haciendas y terrazas para bodas, XV años, graduaciones y eventos corporativos en el área metropolitana.",
      en: "Ballrooms, gardens, haciendas and terraces for weddings, quinceañeras, graduations and corporate events across the metro area.",
    },
    subs: [
      { slug: "salones", name: { es: "Salones", en: "Ballrooms" } },
      { slug: "jardines", name: { es: "Jardines", en: "Gardens" } },
      { slug: "haciendas", name: { es: "Haciendas", en: "Haciendas" } },
      { slug: "terrazas", name: { es: "Terrazas y roof gardens", en: "Terraces & rooftops" } },
    ],
    photo: "/photos/salon-elegante.jpg",
  },
  {
    slug: "banquete",
    name: { es: "Banquete y bebidas", en: "Catering & drinks" },
    short: { es: "Banquete", en: "Catering" },
    heading: { es: "Banquete y bebidas para eventos en Monterrey", en: "Catering and drinks in Monterrey" },
    intro: {
      es: "Catering, taquizas, parrilladas, barras de coctelería y postres para cualquier tamaño de evento.",
      en: "Catering, taco bars, barbecues, cocktail bars and desserts for events of any size.",
    },
    subs: [
      { slug: "catering", name: { es: "Catering", en: "Catering" } },
      { slug: "taquizas", name: { es: "Taquizas", en: "Taco bars" } },
      { slug: "barra", name: { es: "Barra de bebidas", en: "Bar service" } },
    ],
    photo: "/photos/buffet-terraza.jpg",
  },
  {
    slug: "musica",
    name: { es: "Música y entretenimiento", en: "Music & entertainment" },
    short: { es: "Música", en: "Music" },
    heading: { es: "Música y entretenimiento para eventos en Monterrey", en: "Music and entertainment in Monterrey" },
    intro: {
      es: "DJ, grupos versátiles, mariachi y shows para que la pista no se vacíe.",
      en: "DJs, cover bands, mariachi and shows to keep the dance floor full.",
    },
    subs: [
      { slug: "dj", name: { es: "DJ", en: "DJ" } },
      { slug: "mariachi", name: { es: "Mariachi", en: "Mariachi" } },
      { slug: "grupos", name: { es: "Grupos en vivo", en: "Live bands" } },
    ],
    photo: "/photos/dj-club.jpg",
  },
  {
    slug: "foto-video",
    name: { es: "Foto y video", en: "Photo & video" },
    short: { es: "Foto y video", en: "Photo & video" },
    heading: { es: "Foto y video para eventos en Monterrey", en: "Event photo and video in Monterrey" },
    intro: {
      es: "Fotógrafos, videógrafos, cabinas de fotos y tomas con dron para guardar cada momento.",
      en: "Photographers, videographers, photo booths and drone shots to keep every moment.",
    },
    subs: [
      { slug: "fotografia", name: { es: "Fotografía", en: "Photography" } },
      { slug: "video", name: { es: "Video", en: "Video" } },
      { slug: "cabina", name: { es: "Cabina de fotos", en: "Photo booth" } },
    ],
    photo: "/photos/fotografo-camara.jpg",
  },
  {
    slug: "decoracion",
    name: { es: "Decoración y flores", en: "Decor & flowers" },
    short: { es: "Decoración", en: "Decor" },
    heading: { es: "Decoración y flores para eventos en Monterrey", en: "Event decor and flowers in Monterrey" },
    intro: {
      es: "Montaje, arreglos florales, iluminación y ambientación temática.",
      en: "Styling, floral design, lighting and themed décor.",
    },
    subs: [
      { slug: "flores", name: { es: "Arreglos florales", en: "Floral design" } },
      { slug: "montaje", name: { es: "Montaje y ambientación", en: "Styling" } },
      { slug: "iluminacion", name: { es: "Iluminación", en: "Lighting" } },
    ],
    photo: "/photos/centro-mesa-rosas.jpg",
  },
  {
    slug: "mobiliario",
    name: { es: "Mobiliario y equipo", en: "Furniture & rentals" },
    short: { es: "Mobiliario", en: "Rentals" },
    heading: { es: "Mobiliario y equipo para eventos en Monterrey", en: "Event furniture and rentals in Monterrey" },
    intro: {
      es: "Sillas, mesas, carpas, pistas de baile, audio e iluminación en renta.",
      en: "Chairs, tables, tents, dance floors, sound and lighting for rent.",
    },
    subs: [
      { slug: "sillas-mesas", name: { es: "Sillas y mesas", en: "Chairs & tables" } },
      { slug: "carpas", name: { es: "Carpas", en: "Tents" } },
      { slug: "audio", name: { es: "Audio e iluminación", en: "Sound & lighting" } },
    ],
    photo: "/photos/mobiliario-aereo.jpg",
  },
  {
    slug: "belleza",
    name: { es: "Belleza y estilismo", en: "Beauty & styling" },
    short: { es: "Belleza", en: "Beauty" },
    heading: { es: "Belleza y estilismo para eventos en Monterrey", en: "Event beauty and styling in Monterrey" },
    intro: {
      es: "Maquillaje, peinado y estilismo a domicilio para novias, quinceañeras e invitadas.",
      en: "On-site makeup, hair and styling for brides, quinceañeras and guests.",
    },
    subs: [
      { slug: "maquillaje", name: { es: "Maquillaje", en: "Makeup" } },
      { slug: "peinado", name: { es: "Peinado", en: "Hair" } },
    ],
    photo: "/photos/maquillaje-labial.jpg",
  },
  {
    slug: "invitaciones",
    name: { es: "Invitaciones y papelería", en: "Invitations & stationery" },
    short: { es: "Invitaciones", en: "Invitations" },
    heading: { es: "Invitaciones y papelería para eventos en Monterrey", en: "Invitations and stationery in Monterrey" },
    intro: {
      es: "Invitaciones impresas y digitales, recuerdos y señalética para tu evento.",
      en: "Printed and digital invitations, favors and signage for your event.",
    },
    subs: [
      { slug: "impresas", name: { es: "Impresas", en: "Printed" } },
      { slug: "digitales", name: { es: "Digitales", en: "Digital" } },
    ],
    photo: "/photos/invitaciones-sobre.jpg",
  },
  {
    slug: "otros",
    name: { es: "Otros servicios", en: "Other services" },
    short: { es: "Otros", en: "Other" },
    heading: { es: "Otros servicios para eventos en Monterrey", en: "Other event services in Monterrey" },
    intro: {
      es: "Pastelería, coordinación, transporte, valet y todo lo que hace que el día fluya.",
      en: "Cakes, planning, transport, valet and everything that makes the day run smoothly.",
    },
    subs: [
      { slug: "pasteles", name: { es: "Pasteles", en: "Cakes" } },
      { slug: "coordinacion", name: { es: "Coordinación", en: "Planning" } },
    ],
    photo: "/photos/xv-pastel-rosa.jpg",
  },
];

export const getCategory = (slug: string) => CATEGORIES.find((c) => c.slug === slug);

export const EVENT_TYPES = [
  { slug: "boda", name: { es: "Bodas", en: "Weddings" } },
  { slug: "xv", name: { es: "XV años", en: "Quinceañeras" } },
  { slug: "corporativo", name: { es: "Corporativos", en: "Corporate" } },
  { slug: "graduacion", name: { es: "Graduaciones", en: "Graduations" } },
  { slug: "cumpleanos", name: { es: "Cumpleaños", en: "Birthdays" } },
  { slug: "bautizo", name: { es: "Bautizos", en: "Baptisms" } },
  { slug: "posada", name: { es: "Posadas", en: "Holiday parties" } },
  { slug: "babyshower", name: { es: "Baby showers", en: "Baby showers" } },
] as const;

export type EventTypeSlug = (typeof EVENT_TYPES)[number]["slug"];

export const ZONES = [
  "San Pedro",
  "Monterrey Centro",
  "Cumbres",
  "Carretera Nacional",
  "San Nicolás",
  "Guadalupe",
  "Apodaca",
  "Santa Catarina",
  "Escobedo",
  "Santiago",
] as const;

export type Zone = (typeof ZONES)[number];

export type PriceTier = 1 | 2 | 3;

export const PRICE_LABEL: Record<PriceTier, L> = {
  1: { es: "$ · Económico", en: "$ · Budget" },
  2: { es: "$$ · Intermedio", en: "$$ · Mid-range" },
  3: { es: "$$$ · Premium", en: "$$$ · Premium" },
};
