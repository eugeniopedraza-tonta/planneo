// Proveedores ficticios del MVP mock. Nombres inventados; fotos de Pexels (ver public/photos/CREDITS.md).
import type { CategorySlug, EventTypeSlug, L, PriceTier, Zone } from "./catalog";

export type Package = { name: L; includes: L; tier: PriceTier };
export type Review = { id: string; author: string; rating: number; date: string; event: L; text: string; reply?: string };
export type Testimonial = { quote: string; author: string; event: L };
/** Muestra de audio (solo proveedores de música). `src` puede ser un archivo en /public/audio o un data/object URL subido en la demo. */
export type AudioClip = { id: string; src: string; title: L };

export type Faq = { q: L; a: L };
/** Días de atención (0 = lunes … 6 = domingo) y horario en formato HH:00. */
export type ServiceHours = { days: number[]; from: string; to: string };
export type ResponseTime = "1h" | "3h" | "sameDay" | "24h";

export type Provider = {
  id: string;
  slug: string;
  name: string;
  category: CategorySlug;
  sub: string;
  zone: Zone;
  eventTypes: EventTypeSlug[];
  tier: PriceTier;
  verified: boolean;
  isNew?: boolean;
  since: number;
  description: L;
  services: L[];
  packages: Package[];
  photos: string[];
  whatsapp: string;
  instagram: string;
  capacity?: number;
  reviews: Review[];
  testimonials: Testimonial[];
  audio?: AudioClip[];
  /** Otras zonas donde da servicio, además de la principal. */
  zones?: Zone[];
  address?: string;
  facebook?: string;
  tiktok?: string;
  website?: string;
  faqs?: Faq[];
  waMessage?: string;
  hours?: ServiceHours;
  responseTime?: ResponseTime;
};

const ph = (...names: string[]) => names.map((n) => `/photos/${n}.jpg`);
const s = (es: string, en: string): L => ({ es, en });

const EV = {
  boda: s("Boda", "Wedding"),
  xv: s("XV años", "Quinceañera"),
  corp: s("Corporativo", "Corporate"),
  grad: s("Graduación", "Graduation"),
  cumple: s("Cumpleaños", "Birthday"),
  bautizo: s("Bautizo", "Baptism"),
  posada: s("Posada", "Holiday party"),
};

// Banco de reseñas: se reparten de forma determinista entre proveedores.
const REVIEW_BANK: Omit<Review, "id">[] = [
  { author: "Mariana G.", rating: 5, date: "2026-11-02", event: EV.boda, text: "Todo salió como lo platicamos. Respondieron rapidísimo por WhatsApp y llegaron una hora antes a montar. Los volvería a contratar sin pensarlo." },
  { author: "Luis Fernando R.", rating: 5, date: "2026-10-18", event: EV.corp, text: "Muy profesionales para nuestro evento de fin de año. Cumplieron horarios y el trato con el equipo fue excelente." },
  { author: "Ana Sofía T.", rating: 4, date: "2026-09-27", event: EV.xv, text: "Muy buen servicio y muy atentos con mi hija. Solo tardaron un poco en mandar la cotización final, pero valió la pena." },
  { author: "Jorge M.", rating: 5, date: "2026-09-09", event: EV.grad, text: "Precio justo y calidad arriba de lo esperado. Nos ayudaron a ajustar el paquete a nuestro presupuesto." },
  { author: "Daniela P.", rating: 5, date: "2026-08-21", event: EV.boda, text: "Los encontré en Planneo y fue la mejor decisión. Nos guiaron en todo y los invitados siguen hablando de la boda." },
  { author: "Ricardo V.", rating: 4, date: "2026-08-03", event: EV.cumple, text: "Buena experiencia en general. Cumplieron con todo lo del paquete; me hubiera gustado un poco más de variedad." },
  { author: "Paola C.", rating: 5, date: "2026-07-14", event: EV.bautizo, text: "Súper detallistas. Se nota que les gusta lo que hacen. Recomendadísimos para eventos familiares." },
  { author: "Héctor A.", rating: 5, date: "2026-06-30", event: EV.posada, text: "Contratamos para la posada de la empresa y quedaron todos encantados. Muy organizados." },
  { author: "Valeria N.", rating: 3, date: "2026-06-11", event: EV.boda, text: "El resultado final estuvo bien, aunque la comunicación antes del evento pudo ser más clara. Al final cumplieron." },
  { author: "Emilio S.", rating: 5, date: "2026-05-25", event: EV.xv, text: "Excelente atención desde el primer mensaje. Puntuales, amables y con muy buen gusto." },
];

const TESTIMONIAL_BANK: Testimonial[] = [
  { quote: "Nos quitaron un peso de encima. Llegaron, montaron y solo nos tocó disfrutar.", author: "Familia Garza Treviño", event: EV.xv },
  { quote: "El equipo más puntual con el que hemos trabajado en un evento corporativo.", author: "Coordinación de eventos, Grupo Industrial del Norte", event: EV.corp },
  { quote: "Cada detalle se sintió pensado para nosotros. Así lo soñamos.", author: "Sofía y Andrés", event: EV.boda },
];

type Seed = Omit<Provider, "reviews" | "testimonials"> & { reviewCount?: number; testimonialCount?: number };

const SEEDS: Seed[] = [
  // ---------- Lugares ----------
  {
    id: "p01", slug: "salon-los-encinos", name: "Salón Los Encinos", category: "lugares", sub: "salones", zone: "San Pedro",
    eventTypes: ["boda", "xv", "corporativo", "graduacion"], tier: 2, verified: true, since: 2012, capacity: 350,
    description: s(
      "Salón con candiles, pista de mármol y terraza techada en San Pedro. Incluimos montaje, mesero por cada dos mesas y coordinador de evento. Ideal para bodas y XV años de 150 a 350 invitados.",
      "Ballroom with chandeliers, marble dance floor and a covered terrace in San Pedro. Setup, one waiter per two tables and an event coordinator are included. Ideal for weddings and quinceañeras of 150 to 350 guests."
    ),
    services: [s("Montaje incluido", "Setup included"), s("Estacionamiento", "Parking"), s("Cocina equipada", "Equipped kitchen"), s("Área techada", "Covered area"), s("Pista de baile", "Dance floor"), s("Planta de luz", "Backup power")],
    packages: [
      { name: s("Paquete esencial", "Essential package"), includes: s("Salón 6 horas, mobiliario básico y limpieza.", "Venue for 6 hours, basic furniture and cleaning."), tier: 1 },
      { name: s("Paquete completo", "Full package"), includes: s("Salón 7 horas, mantelería, centros de mesa y coordinador.", "Venue for 7 hours, linens, centerpieces and coordinator."), tier: 2 },
      { name: s("Paquete premium", "Premium package"), includes: s("Todo lo anterior más banquete a tres tiempos y barra libre.", "Everything above plus a three-course dinner and open bar."), tier: 3 },
    ],
    photos: ph("salon-elegante", "salon-boda-mesa", "centro-mesa-blanco", "boda-pista", "xv-vals"),
    whatsapp: "528112345601", instagram: "salonlosencinos", reviewCount: 6, testimonialCount: 2,
  },
  {
    id: "p02", slug: "hacienda-santa-lucia", name: "Hacienda Santa Lucía", category: "lugares", sub: "haciendas", zone: "Santiago",
    eventTypes: ["boda", "corporativo", "bautizo"], tier: 3, verified: true, since: 2008, capacity: 500,
    description: s(
      "Hacienda del siglo XIX con patio central, capilla y jardines con vista a la sierra. Un escenario para bodas que se sienten como un fin de semana fuera de la ciudad.",
      "A 19th-century hacienda with a central courtyard, chapel and gardens facing the mountains. A setting for weddings that feel like a weekend away from the city."
    ),
    services: [s("Capilla", "Chapel"), s("Jardín", "Garden"), s("Hospedaje", "Lodging"), s("Estacionamiento con valet", "Valet parking"), s("Catering externo permitido", "Outside catering allowed")],
    packages: [
      { name: s("Ceremonia", "Ceremony"), includes: s("Capilla o jardín para la ceremonia, 2 horas.", "Chapel or garden for the ceremony, 2 hours."), tier: 2 },
      { name: s("Boda completa", "Full wedding"), includes: s("Ceremonia, cóctel y recepción en el patio central.", "Ceremony, cocktail hour and reception in the courtyard."), tier: 3 },
    ],
    photos: ph("patio-hacienda", "jardin-ceremonia", "sillas-flores", "boda-noche-jardin", "jardin-banquete"),
    whatsapp: "528112345602", instagram: "haciendasantalucia", reviewCount: 5, testimonialCount: 1,
  },
  {
    id: "p03", slug: "jardin-la-arboleda", name: "Jardín La Arboleda", category: "lugares", sub: "jardines", zone: "Carretera Nacional",
    eventTypes: ["boda", "xv", "cumpleanos", "babyshower"], tier: 2, verified: true, isNew: true, since: 2025, capacity: 280,
    description: s(
      "Jardín arbolado con luces colgantes, pérgola para ceremonia y área lounge. Abierto a tu banquete y tu música.",
      "A tree-lined garden with string lights, a ceremony pergola and lounge area. Bring your own caterer and music."
    ),
    services: [s("Jardín", "Garden"), s("Pérgola", "Pergola"), s("Luces colgantes", "String lights"), s("Baños de lujo", "Luxury restrooms")],
    packages: [
      { name: s("Renta del jardín", "Garden rental"), includes: s("8 horas de jardín con mobiliario lounge.", "8 hours of garden use with lounge furniture."), tier: 2 },
      { name: s("Jardín + carpa", "Garden + tent"), includes: s("Incluye carpa por si llueve y planta de luz.", "Includes a rain tent and backup power."), tier: 3 },
    ],
    photos: ph("jardin-banquete", "boda-noche-jardin", "jardin-ceremonia", "boda-noche-baile"),
    whatsapp: "528112345603", instagram: "jardinlaarboleda", reviewCount: 3,
  },
  {
    id: "p04", slug: "salon-lirio", name: "Salón Lirio", category: "lugares", sub: "salones", zone: "Apodaca",
    eventTypes: ["xv", "cumpleanos", "graduacion", "bautizo"], tier: 1, verified: false, isNew: true, since: 2024, capacity: 200,
    description: s(
      "Salón con iluminación ambiental y pantalla LED para XV años y graduaciones. Paquetes todo incluido a precio accesible.",
      "A ballroom with ambient lighting and an LED wall for quinceañeras and graduations. Affordable all-inclusive packages."
    ),
    services: [s("Pantalla LED", "LED wall"), s("Iluminación", "Lighting"), s("Mobiliario incluido", "Furniture included")],
    packages: [
      { name: s("Todo incluido", "All-inclusive"), includes: s("Salón, taquiza, DJ y decoración básica para 150 personas.", "Venue, taco bar, DJ and basic décor for 150 guests."), tier: 1 },
    ],
    photos: ph("salon-lila", "xv-morado", "xv-pastel-15"),
    whatsapp: "528112345604", instagram: "salonlirio", reviewCount: 2,
  },
  // ---------- Banquete ----------
  {
    id: "p05", slug: "banquetes-sazon-nortena", name: "Banquetes Sazón Norteña", category: "banquete", sub: "catering", zone: "Monterrey Centro",
    eventTypes: ["boda", "corporativo", "graduacion", "posada"], tier: 2, verified: true, since: 2010,
    description: s(
      "Banquete a tres tiempos, buffet o parrillada con cortes de la región. Degustación sin costo al contratar.",
      "Three-course dinners, buffets or barbecues with regional cuts. Free tasting when you book."
    ),
    services: [s("Meseros", "Waiters"), s("Loza y cristalería", "China and glassware"), s("Degustación", "Tasting"), s("Menú infantil", "Kids menu")],
    packages: [
      { name: s("Buffet", "Buffet"), includes: s("Dos guisados, guarnición, ensalada y postre.", "Two mains, side, salad and dessert."), tier: 1 },
      { name: s("Cena a tres tiempos", "Three-course dinner"), includes: s("Entrada, plato fuerte y postre con meseros.", "Starter, main and dessert with waiters."), tier: 2 },
      { name: s("Parrillada norteña", "Northern barbecue"), includes: s("Cortes a la parrilla en sitio con guarniciones.", "Grilled cuts on site with sides."), tier: 3 },
    ],
    photos: ph("buffet-terraza", "tacos-plato", "centro-mesa-blanco"),
    whatsapp: "528112345605", instagram: "sazonnortena", reviewCount: 5, testimonialCount: 1,
  },
  {
    id: "p06", slug: "taquiza-el-trompo", name: "Taquiza El Trompo", category: "banquete", sub: "taquizas", zone: "Guadalupe",
    eventTypes: ["xv", "cumpleanos", "bautizo", "posada", "graduacion"], tier: 1, verified: true, since: 2015,
    description: s(
      "Taquiza al pastor con trompo en sitio, guisados caseros y salsas de la casa. El favorito de las fiestas familiares.",
      "Al pastor taco bar with an on-site spit, homemade stews and house salsas. A family-party favorite."
    ),
    services: [s("Trompo en sitio", "On-site spit"), s("Tortillas hechas a mano", "Handmade tortillas"), s("Aguas frescas", "Aguas frescas")],
    packages: [
      { name: s("Taquiza clásica", "Classic taco bar"), includes: s("Cinco guisados, arroz, frijoles y salsas.", "Five stews, rice, beans and salsas."), tier: 1 },
      { name: s("Pastor + guisados", "Pastor + stews"), includes: s("Trompo al pastor más cuatro guisados.", "Al pastor spit plus four stews."), tier: 2 },
    ],
    photos: ph("taquiza", "tacos-plato", "fiesta-papel-picado"),
    whatsapp: "528112345606", instagram: "taquizaeltrompo", reviewCount: 6,
  },
  {
    id: "p07", slug: "barra-mixologia-mty", name: "Barra Mixología MTY", category: "banquete", sub: "barra", zone: "San Pedro",
    eventTypes: ["boda", "corporativo", "cumpleanos"], tier: 3, verified: true, since: 2018,
    description: s(
      "Barra de coctelería de autor con bartenders, hielo y cristalería. Diseñamos un cóctel con tu nombre.",
      "Signature cocktail bar with bartenders, ice and glassware. We design a cocktail named after you."
    ),
    services: [s("Bartenders", "Bartenders"), s("Cóctel de autor", "Signature cocktail"), s("Barra móvil", "Mobile bar")],
    packages: [
      { name: s("Barra nacional", "Domestic bar"), includes: s("5 horas de barra libre nacional.", "5 hours of domestic open bar."), tier: 2 },
      { name: s("Mixología de autor", "Signature mixology"), includes: s("Carta de 6 cócteles y destilados premium.", "Six-cocktail menu and premium spirits."), tier: 3 },
    ],
    photos: ph("bar-coctel", "bartender", "boda-noche-baile"),
    whatsapp: "528112345607", instagram: "mixologiamty", reviewCount: 4,
  },
  // ---------- Música ----------
  {
    id: "p08", slug: "dj-nacho-beats", name: "DJ Nacho Beats", category: "musica", sub: "dj", zone: "Cumbres",
    eventTypes: ["boda", "xv", "graduacion", "cumpleanos", "corporativo"], tier: 2, verified: true, since: 2014,
    description: s(
      "DJ para bodas y XV con audio profesional, pista iluminada y pantalla. Leo a tu público y armo la playlist contigo.",
      "Wedding and quinceañera DJ with pro sound, a lit dance floor and screen. I read the room and build the playlist with you."
    ),
    services: [s("Audio profesional", "Pro sound"), s("Pista iluminada", "Lit dance floor"), s("Pantalla", "Screen"), s("Máquina de humo", "Fog machine")],
    packages: [
      { name: s("DJ 5 horas", "DJ 5 hours"), includes: s("Audio para 200 personas e iluminación básica.", "Sound for 200 guests and basic lighting."), tier: 1 },
      { name: s("DJ + show", "DJ + show"), includes: s("Pista iluminada, chisperos y animador.", "Lit dance floor, cold sparks and MC."), tier: 2 },
    ],
    photos: ph("dj-consola", "dj-club", "boda-pista", "dj-mezcladora"),
    whatsapp: "528112345608", instagram: "djnachobeats", reviewCount: 7, testimonialCount: 1,
  },
  {
    id: "p09", slug: "mariachi-real-de-monterrey", name: "Mariachi Real de Monterrey", category: "musica", sub: "mariachi", zone: "Monterrey Centro",
    eventTypes: ["boda", "xv", "bautizo", "cumpleanos", "posada"], tier: 2, verified: true, since: 2001,
    description: s(
      "Mariachi de 8 a 12 elementos para serenatas, misas y fiestas. Más de veinte años llevando música a las familias regias.",
      "8 to 12-piece mariachi for serenades, masses and parties. Over twenty years bringing music to Monterrey families."
    ),
    services: [s("Serenatas", "Serenades"), s("Misas", "Masses"), s("Repertorio a la carta", "Custom repertoire")],
    packages: [
      { name: s("Serenata", "Serenade"), includes: s("Una hora, 8 elementos.", "One hour, 8 musicians."), tier: 1 },
      { name: s("Fiesta", "Party"), includes: s("Tres horas, 12 elementos con sonido.", "Three hours, 12 musicians with sound."), tier: 2 },
    ],
    photos: ph("mariachi-fiesta", "mariachi-fuente", "mariachi-guitarra"),
    whatsapp: "528112345609", instagram: "mariachirealmty", reviewCount: 5,
  },
  {
    id: "p10", slug: "grupo-versatil-alto-voltaje", name: "Grupo Versátil Alto Voltaje", category: "musica", sub: "grupos", zone: "San Nicolás",
    eventTypes: ["boda", "xv", "corporativo"], tier: 3, verified: false, isNew: true, since: 2023,
    description: s(
      "Grupo en vivo con cumbia, rock en español, pop y norteño. Show de cuatro horas con cambio de vestuario.",
      "Live band playing cumbia, Spanish rock, pop and norteño. Four-hour show with costume changes."
    ),
    services: [s("Show en vivo", "Live show"), s("Audio incluido", "Sound included"), s("Animación", "MC")],
    packages: [
      { name: s("Show 4 horas", "4-hour show"), includes: s("Seis músicos, audio e iluminación de escenario.", "Six musicians, sound and stage lighting."), tier: 3 },
    ],
    photos: ph("dj-tornamesa", "boda-noche-baile", "fiesta-papel-picado"),
    whatsapp: "528112345610", instagram: "altovoltajemty", reviewCount: 2,
  },
  // ---------- Foto y video ----------
  {
    id: "p11", slug: "luz-de-tarde-estudio", name: "Luz de Tarde Estudio", category: "foto-video", sub: "fotografia", zone: "San Pedro",
    eventTypes: ["boda", "xv", "bautizo"], tier: 3, verified: true, since: 2016,
    description: s(
      "Fotografía documental de bodas y XV años. Retratos naturales, sin poses forzadas, entregados en galería privada.",
      "Documentary wedding and quinceañera photography. Natural portraits, no forced poses, delivered in a private gallery."
    ),
    services: [s("Sesión previa", "Pre-event session"), s("Galería en línea", "Online gallery"), s("Álbum impreso", "Printed album"), s("Segundo fotógrafo", "Second shooter")],
    packages: [
      { name: s("Cobertura 6 horas", "6-hour coverage"), includes: s("Un fotógrafo y 400 fotos editadas.", "One photographer and 400 edited photos."), tier: 2 },
      { name: s("Día completo", "Full day"), includes: s("Dos fotógrafos, sesión previa y álbum.", "Two photographers, pre-event session and album."), tier: 3 },
    ],
    photos: ph("fotografo-camara", "boda-pista", "xv-jardin", "xv-vals", "boda-noche-baile"),
    whatsapp: "528112345611", instagram: "luzdetardeestudio", reviewCount: 6, testimonialCount: 2,
  },
  {
    id: "p12", slug: "cuadro-a-cuadro-films", name: "Cuadro a Cuadro Films", category: "foto-video", sub: "video", zone: "Cumbres",
    eventTypes: ["boda", "xv", "corporativo", "graduacion"], tier: 2, verified: true, since: 2019,
    description: s(
      "Video cinematográfico con dron y tráiler para redes en 72 horas. Contamos la historia de tu evento.",
      "Cinematic video with drone footage and a social-media trailer in 72 hours. We tell the story of your event."
    ),
    services: [s("Dron", "Drone"), s("Tráiler en 72 h", "72-hour trailer"), s("Película completa", "Full film")],
    packages: [
      { name: s("Highlights", "Highlights"), includes: s("Video de 4 minutos y tráiler vertical.", "4-minute video and vertical trailer."), tier: 2 },
      { name: s("Película", "Feature film"), includes: s("Película de 20 minutos, dron y dos camarógrafos.", "20-minute film, drone and two camera operators."), tier: 3 },
    ],
    photos: ph("boda-noche-baile", "xv-vals", "graduacion-birretes"),
    whatsapp: "528112345612", instagram: "cuadroacuadrofilms", reviewCount: 4,
  },
  {
    id: "p13", slug: "flash-cabina-de-fotos", name: "Flash! Cabina de Fotos", category: "foto-video", sub: "cabina", zone: "Escobedo",
    eventTypes: ["xv", "boda", "cumpleanos", "graduacion", "corporativo"], tier: 1, verified: true, isNew: true, since: 2025,
    description: s(
      "Cabina con impresiones ilimitadas, accesorios temáticos y GIFs al celular. Siempre la fila más larga de la fiesta.",
      "Photo booth with unlimited prints, themed props and GIFs to your phone. Always the longest line at the party."
    ),
    services: [s("Impresiones ilimitadas", "Unlimited prints"), s("Accesorios", "Props"), s("GIF digital", "Digital GIFs")],
    packages: [
      { name: s("Cabina 3 horas", "Booth 3 hours"), includes: s("Impresiones ilimitadas y accesorios.", "Unlimited prints and props."), tier: 1 },
    ],
    photos: ph("xv-pastel-15", "graduacion-cielo", "fiesta-papel-picado"),
    whatsapp: "528112345613", instagram: "flashcabina", reviewCount: 3,
  },
  // ---------- Decoración ----------
  {
    id: "p14", slug: "flor-de-azahar", name: "Flor de Azahar", category: "decoracion", sub: "flores", zone: "San Pedro",
    eventTypes: ["boda", "xv", "bautizo"], tier: 3, verified: true, since: 2011,
    description: s(
      "Diseño floral para bodas: centros de mesa, arcos de ceremonia y ramos. Flor de temporada de productores locales.",
      "Wedding floral design: centerpieces, ceremony arches and bouquets. Seasonal flowers from local growers."
    ),
    services: [s("Centros de mesa", "Centerpieces"), s("Arco de ceremonia", "Ceremony arch"), s("Ramo de novia", "Bridal bouquet")],
    packages: [
      { name: s("Ceremonia", "Ceremony"), includes: s("Arco floral y pasillo decorado.", "Floral arch and decorated aisle."), tier: 2 },
      { name: s("Boda completa", "Full wedding"), includes: s("Ceremonia, 25 centros de mesa y ramo.", "Ceremony, 25 centerpieces and bouquet."), tier: 3 },
    ],
    photos: ph("centro-mesa-rosas", "arreglo-floral", "sillas-flores", "centro-mesa-blanco"),
    whatsapp: "528112345614", instagram: "flordeazahar", reviewCount: 5, testimonialCount: 1,
  },
  {
    id: "p15", slug: "ambientes-fiesta-viva", name: "Ambientes Fiesta Viva", category: "decoracion", sub: "montaje", zone: "Guadalupe",
    eventTypes: ["xv", "cumpleanos", "babyshower", "posada", "bautizo"], tier: 1, verified: true, since: 2017,
    description: s(
      "Decoración temática con globos, papel picado, mesas de dulces y backdrops. Montamos y desmontamos.",
      "Themed décor with balloons, papel picado, candy tables and backdrops. We set up and tear down."
    ),
    services: [s("Globos", "Balloons"), s("Mesa de dulces", "Candy table"), s("Backdrop", "Backdrop"), s("Papel picado", "Papel picado")],
    packages: [
      { name: s("Fiesta temática", "Themed party"), includes: s("Backdrop, globos y mesa de dulces.", "Backdrop, balloons and candy table."), tier: 1 },
      { name: s("XV completa", "Full quinceañera"), includes: s("Entrada, pista, mesas y backdrop principal.", "Entrance, dance floor, tables and main backdrop."), tier: 2 },
    ],
    photos: ph("fiesta-papel-picado", "xv-pastel-15", "xv-pastel-rosa"),
    whatsapp: "528112345615", instagram: "fiestavivamty", reviewCount: 4,
  },
  {
    id: "p16", slug: "luminaria-iluminacion", name: "Luminaria Iluminación", category: "decoracion", sub: "iluminacion", zone: "Santa Catarina",
    eventTypes: ["boda", "corporativo", "xv"], tier: 2, verified: false, since: 2020,
    description: s(
      "Iluminación arquitectónica, focos colgantes y letras gigantes para transformar cualquier espacio.",
      "Architectural lighting, hanging bulbs and giant marquee letters to transform any space."
    ),
    services: [s("Luces colgantes", "String lights"), s("Letras gigantes", "Marquee letters"), s("Iluminación arquitectónica", "Uplighting")],
    packages: [
      { name: s("Ambiente cálido", "Warm ambience"), includes: s("200 metros de focos colgantes.", "200 meters of string lights."), tier: 2 },
    ],
    photos: ph("boda-noche-jardin", "jardin-banquete", "salon-lila"),
    whatsapp: "528112345616", instagram: "luminariamty", reviewCount: 2,
  },
  // ---------- Mobiliario ----------
  {
    id: "p17", slug: "rentas-el-roble", name: "Rentas El Roble", category: "mobiliario", sub: "sillas-mesas", zone: "San Nicolás",
    eventTypes: ["boda", "xv", "corporativo", "cumpleanos", "posada"], tier: 1, verified: true, since: 2005,
    description: s(
      "Renta de sillas Tiffany, crossback y plegables, mesas redondas e imperiales, mantelería y loza.",
      "Rental of Tiffany, crossback and folding chairs, round and banquet tables, linens and china."
    ),
    services: [s("Sillas Tiffany", "Tiffany chairs"), s("Mesas imperiales", "Banquet tables"), s("Mantelería", "Linens"), s("Entrega y recolección", "Delivery and pickup")],
    packages: [
      { name: s("Básico 100", "Basic 100"), includes: s("100 sillas plegables y 10 mesas con mantel.", "100 folding chairs and 10 tables with linens."), tier: 1 },
      { name: s("Elegante 200", "Elegant 200"), includes: s("200 sillas Tiffany, mesas y mantelería fina.", "200 Tiffany chairs, tables and fine linens."), tier: 2 },
    ],
    photos: ph("mobiliario-aereo", "salon-boda-mesa", "sillas-flores"),
    whatsapp: "528112345617", instagram: "rentaselroble", reviewCount: 5,
  },
  {
    id: "p18", slug: "carpas-del-norte", name: "Carpas del Norte", category: "mobiliario", sub: "carpas", zone: "Apodaca",
    eventTypes: ["boda", "corporativo", "graduacion"], tier: 2, verified: true, since: 2009,
    description: s(
      "Carpas árabes, de cristal y tradicionales para eventos al aire libre, con piso y clima opcional.",
      "Stretch, clear and classic tents for outdoor events, with optional flooring and climate control."
    ),
    services: [s("Carpas de cristal", "Clear tents"), s("Piso", "Flooring"), s("Clima", "Climate control")],
    packages: [
      { name: s("Carpa 200", "Tent for 200"), includes: s("Carpa para 200 personas con piso.", "Tent for 200 guests with flooring."), tier: 2 },
      { name: s("Carpa de cristal", "Clear tent"), includes: s("Carpa transparente con clima e iluminación.", "Clear tent with climate control and lighting."), tier: 3 },
    ],
    photos: ph("jardin-banquete", "jardin-ceremonia", "mobiliario-aereo"),
    whatsapp: "528112345618", instagram: "carpasdelnorte", reviewCount: 3,
  },
  {
    id: "p19", slug: "audio-pro-eventos", name: "Audio Pro Eventos", category: "mobiliario", sub: "audio", zone: "Monterrey Centro",
    eventTypes: ["corporativo", "graduacion", "boda"], tier: 2, verified: true, isNew: true, since: 2024,
    description: s(
      "Renta de audio, microfonía, pantallas y técnicos para conferencias, graduaciones y eventos masivos.",
      "Sound, microphones, screens and technicians for conferences, graduations and large events."
    ),
    services: [s("Microfonía", "Microphones"), s("Pantallas", "Screens"), s("Técnico en sitio", "On-site technician")],
    packages: [
      { name: s("Conferencia", "Conference"), includes: s("Audio para 300 personas, 4 micrófonos y pantalla.", "Sound for 300, 4 mics and a screen."), tier: 2 },
    ],
    photos: ph("dj-mezcladora", "graduacion-edificio", "salon-elegante"),
    whatsapp: "528112345619", instagram: "audioproeventos", reviewCount: 2,
  },
  // ---------- Belleza ----------
  {
    id: "p20", slug: "studio-valentina-make-up", name: "Studio Valentina Make Up", category: "belleza", sub: "maquillaje", zone: "San Pedro",
    eventTypes: ["boda", "xv", "graduacion"], tier: 3, verified: true, since: 2015,
    description: s(
      "Maquillaje y peinado para novias y quinceañeras a domicilio. Prueba previa incluida en todos los paquetes de novia.",
      "On-site bridal and quinceañera makeup and hair. A trial is included in every bridal package."
    ),
    services: [s("A domicilio", "On-site"), s("Prueba previa", "Trial session"), s("Peinado", "Hair"), s("Pestañas", "Lashes")],
    packages: [
      { name: s("Novia", "Bride"), includes: s("Prueba, maquillaje, peinado y retoque.", "Trial, makeup, hair and touch-up."), tier: 3 },
      { name: s("Invitada", "Guest"), includes: s("Maquillaje social con pestañas.", "Social makeup with lashes."), tier: 1 },
    ],
    photos: ph("maquillaje-labial", "maquillaje-ojos", "xv-morado"),
    whatsapp: "528112345620", instagram: "studiovalentinamakeup", reviewCount: 6, testimonialCount: 1,
  },
  {
    id: "p21", slug: "glam-team-mty", name: "Glam Team MTY", category: "belleza", sub: "peinado", zone: "Cumbres",
    eventTypes: ["xv", "boda", "graduacion", "cumpleanos"], tier: 2, verified: true, since: 2019,
    description: s(
      "Equipo de cuatro maquillistas y estilistas para arreglar a toda la corte, damas y mamás el mismo día.",
      "A team of four makeup and hair artists to get the whole court, bridesmaids and moms ready on the same day."
    ),
    services: [s("Equipo de 4", "Team of 4"), s("Peinados", "Hairstyles"), s("Maquillaje", "Makeup")],
    packages: [
      { name: s("Corte completa", "Full court"), includes: s("Hasta 8 personas en 4 horas.", "Up to 8 people in 4 hours."), tier: 2 },
    ],
    photos: ph("maquillaje-brocha", "maquillaje-labial", "xv-jardin"),
    whatsapp: "528112345621", instagram: "glamteammty", reviewCount: 4,
  },
  // ---------- Invitaciones ----------
  {
    id: "p22", slug: "papel-y-tinta", name: "Papel y Tinta", category: "invitaciones", sub: "impresas", zone: "Monterrey Centro",
    eventTypes: ["boda", "xv", "bautizo"], tier: 2, verified: true, since: 2013,
    description: s(
      "Invitaciones impresas en letterpress, sobres con sello de cera y papelería del evento a juego.",
      "Letterpress invitations, wax-sealed envelopes and matching event stationery."
    ),
    services: [s("Letterpress", "Letterpress"), s("Sello de cera", "Wax seal"), s("Menús y seating", "Menus and seating charts")],
    packages: [
      { name: s("100 invitaciones", "100 invitations"), includes: s("Diseño, impresión y sobres.", "Design, printing and envelopes."), tier: 2 },
    ],
    photos: ph("invitaciones-sobre", "centro-mesa-rosas", "arreglo-floral"),
    whatsapp: "528112345622", instagram: "papelytinta", reviewCount: 3,
  },
  {
    id: "p23", slug: "invita-digital", name: "Invita Digital", category: "invitaciones", sub: "digitales", zone: "San Nicolás",
    eventTypes: ["boda", "xv", "cumpleanos", "babyshower", "graduacion"], tier: 1, verified: false, isNew: true, since: 2025,
    description: s(
      "Invitaciones web con confirmación de asistencia, mapa y mesa de regalos. Listas en 48 horas.",
      "Web invitations with RSVP, map and gift registry. Ready in 48 hours."
    ),
    services: [s("Confirmación de asistencia", "RSVP"), s("Mapa", "Map"), s("Mesa de regalos", "Gift registry")],
    packages: [
      { name: s("Invitación web", "Web invitation"), includes: s("Página con RSVP y música.", "Page with RSVP and music."), tier: 1 },
    ],
    photos: ph("invitaciones-sobre", "xv-pastel-rosa"),
    whatsapp: "528112345623", instagram: "invitadigital", reviewCount: 2,
  },
  // ---------- Otros ----------
  {
    id: "p24", slug: "dulce-encanto-pasteleria", name: "Dulce Encanto Pastelería", category: "otros", sub: "pasteles", zone: "Guadalupe",
    eventTypes: ["xv", "boda", "cumpleanos", "bautizo", "babyshower"], tier: 2, verified: true, since: 2012,
    description: s(
      "Pasteles de varios pisos, mesas de postres y galletas personalizadas. Degustación con cita.",
      "Tiered cakes, dessert tables and custom cookies. Tastings by appointment."
    ),
    services: [s("Pasteles de pisos", "Tiered cakes"), s("Mesa de postres", "Dessert table"), s("Degustación", "Tasting")],
    packages: [
      { name: s("Pastel 100 personas", "Cake for 100"), includes: s("Pastel de tres pisos con decoración.", "Three-tier decorated cake."), tier: 2 },
      { name: s("Pastel + mesa de postres", "Cake + dessert table"), includes: s("Pastel y 200 piezas de postre.", "Cake and 200 dessert pieces."), tier: 3 },
    ],
    photos: ph("xv-pastel-rosa", "xv-pastel-15", "centro-mesa-blanco"),
    whatsapp: "528112345624", instagram: "dulceencanto", reviewCount: 5,
  },
  {
    id: "p25", slug: "dia-perfecto-coordinacion", name: "Día Perfecto Coordinación", category: "otros", sub: "coordinacion", zone: "San Pedro",
    eventTypes: ["boda", "xv", "corporativo"], tier: 3, verified: true, since: 2014,
    description: s(
      "Coordinación del día y planeación completa. Nos encargamos de proveedores, tiempos e imprevistos.",
      "Day-of coordination and full planning. We handle vendors, timelines and surprises."
    ),
    services: [s("Coordinación del día", "Day-of coordination"), s("Planeación completa", "Full planning"), s("Itinerario", "Timeline")],
    packages: [
      { name: s("Coordinación del día", "Day-of coordination"), includes: s("Dos coordinadores el día del evento.", "Two coordinators on the day."), tier: 2 },
      { name: s("Planeación completa", "Full planning"), includes: s("Seis meses de acompañamiento.", "Six months of guidance."), tier: 3 },
    ],
    photos: ph("boda-noche-jardin", "jardin-ceremonia", "salon-boda-mesa"),
    whatsapp: "528112345625", instagram: "diaperfecto", reviewCount: 4, testimonialCount: 1,
  },
];

// Audios libres para la demo (créditos en public/audio/CREDITS.md).
const AUDIO_SEED: Record<string, AudioClip[]> = {
  p08: [{ id: "p08-a1", src: "/audio/house.m4a", title: s("Set de house para la pista", "House set for the dance floor") }],
  p09: [{ id: "p09-a1", src: "/audio/mariachi.m4a", title: s("Mariachi para recepción", "Mariachi for the reception") }],
  p10: [{ id: "p10-a1", src: "/audio/cumbia.m4a", title: s("Bloque de cumbia", "Cumbia set") }],
};

/** Destacados del inicio, elegidos a mano por Planneo (no por calificación). */
export const FEATURED_IDS = ["p01", "p08", "p11", "p05"];

export const PROVIDERS: Provider[] = SEEDS.map(({ reviewCount = 3, testimonialCount = 0, ...p }, idx) => {
  const reviews = Array.from({ length: reviewCount }, (_, i) => {
    const base = REVIEW_BANK[(idx * 3 + i) % REVIEW_BANK.length];
    return { ...base, id: `${p.id}-r${i}` };
  });
  const testimonials = Array.from({ length: testimonialCount }, (_, i) => TESTIMONIAL_BANK[(idx + i) % TESTIMONIAL_BANK.length]);
  return { ...p, reviews, testimonials, audio: AUDIO_SEED[p.id] };
});

export const getProvider = (slug: string) => PROVIDERS.find((p) => p.slug === slug);
export const getProviderById = (id: string) => PROVIDERS.find((p) => p.id === id);
export const providersIn = (cat: CategorySlug) => PROVIDERS.filter((p) => p.category === cat);

export function ratingOf(reviews: Review[]) {
  if (!reviews.length) return { avg: 0, count: 0 };
  const avg = reviews.reduce((a, r) => a + r.rating, 0) / reviews.length;
  return { avg: Math.round(avg * 10) / 10, count: reviews.length };
}

/** Disponibilidad determinista: cada proveedor tiene días ocupados/tentativos estables por fecha. */
export type DayStatus = "available" | "booked" | "tentative";
function hash(str: string) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}
export function dayStatus(providerId: string, isoDate: string): DayStatus {
  const d = new Date(isoDate + "T12:00:00");
  const weekend = d.getDay() === 5 || d.getDay() === 6;
  const v = hash(providerId + isoDate) % 100;
  if (weekend) return v < 45 ? "booked" : v < 58 ? "tentative" : "available";
  return v < 10 ? "booked" : v < 15 ? "tentative" : "available";
}

/** Fotos del globo del home, con su pie de foto. */
export const GLOBE_PHOTOS: { src: string; w: number; h: number; caption: L }[] = [
  { src: "/photos/boda-pista.jpg", w: 4, h: 5, caption: s("Boda en Salón Los Encinos, San Pedro", "Wedding at Salón Los Encinos, San Pedro") },
  { src: "/photos/xv-vals.jpg", w: 4, h: 3, caption: s("El vals de los XV, foto de Luz de Tarde Estudio", "The quinceañera waltz, by Luz de Tarde Estudio") },
  { src: "/photos/mariachi-fiesta.jpg", w: 4, h: 3, caption: s("Mariachi Real de Monterrey en una fiesta familiar", "Mariachi Real de Monterrey at a family party") },
  { src: "/photos/patio-hacienda.jpg", w: 4, h: 3, caption: s("Patio central de Hacienda Santa Lucía, Santiago", "The courtyard at Hacienda Santa Lucía, Santiago") },
  { src: "/photos/dj-club.jpg", w: 3, h: 4, caption: s("DJ Nacho Beats encendiendo la pista", "DJ Nacho Beats lighting up the dance floor") },
  { src: "/photos/centro-mesa-rosas.jpg", w: 4, h: 3, caption: s("Centro de mesa de Flor de Azahar", "Centerpiece by Flor de Azahar") },
  { src: "/photos/taquiza.jpg", w: 4, h: 3, caption: s("Taquiza El Trompo, el favorito de las fiestas", "Taquiza El Trompo, a party favorite") },
  { src: "/photos/xv-morado.jpg", w: 3, h: 4, caption: s("Quinceañera lista para su entrada", "A quinceañera ready for her entrance") },
  { src: "/photos/boda-noche-jardin.jpg", w: 4, h: 3, caption: s("Recepción bajo las luces en Jardín La Arboleda", "Reception under the lights at Jardín La Arboleda") },
  { src: "/photos/maquillaje-labial.jpg", w: 4, h: 5, caption: s("Studio Valentina Make Up preparando a la novia", "Studio Valentina Make Up getting the bride ready") },
  { src: "/photos/graduacion-birretes.jpg", w: 4, h: 3, caption: s("Graduación con cobertura de Cuadro a Cuadro Films", "Graduation covered by Cuadro a Cuadro Films") },
  { src: "/photos/bar-coctel.jpg", w: 3, h: 4, caption: s("Cóctel de autor de Barra Mixología MTY", "Signature cocktail by Barra Mixología MTY") },
  { src: "/photos/fiesta-papel-picado.jpg", w: 3, h: 4, caption: s("Papel picado y baile en una fiesta regia", "Papel picado and dancing at a Monterrey party") },
  { src: "/photos/salon-elegante.jpg", w: 4, h: 3, caption: s("Montaje para un evento corporativo", "Setup for a corporate event") },
  { src: "/photos/xv-pastel-15.jpg", w: 4, h: 5, caption: s("Mesa de XV con pastel de Dulce Encanto", "Quinceañera table with a Dulce Encanto cake") },
  { src: "/photos/fotografo-camara.jpg", w: 4, h: 3, caption: s("Detrás de cámara con Luz de Tarde Estudio", "Behind the camera with Luz de Tarde Estudio") },
  { src: "/photos/jardin-ceremonia.jpg", w: 4, h: 3, caption: s("Ceremonia al aire libre lista para empezar", "An outdoor ceremony about to begin") },
];
