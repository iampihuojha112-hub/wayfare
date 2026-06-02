import type { POICategory } from "@/types";

/**
 * World destinations — 60 cities across the globe, each with a handful of
 * iconic places. This is the single source of truth shared by the seed
 * (inserts destinations + POIs into MongoDB), the destination knowledge layer
 * (costs/climate/essentials for budgets + the chatbot), and name-matching for
 * the assistant.
 *
 * POIs are compact tuples: [name, category, lat, lng, rating, summary, priceTier?].
 * Sensible per-category defaults (hours, visit length, price) are filled in by
 * the builder in the seed, so adding a place stays a one-liner.
 *
 * `costMult` scales an India-base cost model (1.0) to the destination's real
 * cost of living, so budget estimates are believable everywhere.
 */

export type WorldPOI = [
  name: string,
  category: POICategory,
  lat: number,
  lng: number,
  rating: number,
  summary: string,
  priceTier?: 0 | 1 | 2 | 3,
];

export interface WorldDest {
  key: string;
  name: string;
  country: string;
  lng: number;
  lat: number;
  summary: string;
  tags: string[];
  /** Cost of living vs India base (1.0). */
  costMult: number;
  /** Best months to visit (1–12). */
  bestMonths: number[];
  lowC: number;
  highC: number;
  climate: string;
  bestFor: string[];
  language: string;
  pois: WorldPOI[];
}

export const WORLD: WorldDest[] = [
  // ─── Europe ──────────────────────────────────────────────────────────
  {
    key: "paris", name: "Paris", country: "France", lng: 2.3522, lat: 48.8566,
    summary: "The City of Light — grand boulevards, world-class art, café terraces and the Eiffel Tower at dusk.",
    tags: ["heritage", "art", "food", "romance"], costMult: 3.2, bestMonths: [4, 5, 6, 9, 10], lowC: 8, highC: 20,
    climate: "Mild, four-season. Spring and early autumn are loveliest; winters are grey but festive.",
    bestFor: ["Art", "Food", "Heritage", "Couples"], language: "French; English in tourist areas.",
    pois: [
      ["Eiffel Tower", "heritage", 48.8584, 2.2945, 4.7, "Iron icon with city-wide views from the top.", 2],
      ["Louvre Museum", "art", 48.8606, 2.3376, 4.8, "The world's largest art museum, home to the Mona Lisa.", 2],
      ["Notre-Dame & Île de la Cité", "spiritual", 48.853, 2.3499, 4.6, "Gothic cathedral on the Seine's island heart.", 0],
      ["Le Marais cafés", "food", 48.8575, 2.3592, 4.5, "Falafel, fromage and people-watching in the old quarter.", 2],
    ],
  },
  {
    key: "london", name: "London", country: "United Kingdom", lng: -0.1276, lat: 51.5072,
    summary: "Royal pomp meets cutting edge — museums, markets, parks and the Thames threading it all together.",
    tags: ["heritage", "art", "shopping", "nightlife"], costMult: 3.4, bestMonths: [5, 6, 7, 8, 9], lowC: 7, highC: 18,
    climate: "Temperate and changeable. Long summer days; pack a layer and a brolly year-round.",
    bestFor: ["Museums", "Theatre", "Markets", "History"], language: "English.",
    pois: [
      ["British Museum", "art", 51.5194, -0.127, 4.8, "Two million years of history, free to roam.", 0],
      ["Tower of London", "heritage", 51.5081, -0.0759, 4.6, "Crown Jewels, ravens and a thousand years of intrigue.", 2],
      ["Borough Market", "food", 51.5055, -0.0909, 4.6, "Cult food market under the railway arches.", 1],
      ["Hyde Park", "nature", 51.5073, -0.1657, 4.5, "Royal green lung for boating and a Sunday stroll.", 0],
    ],
  },
  {
    key: "rome", name: "Rome", country: "Italy", lng: 12.4964, lat: 41.9028,
    summary: "An open-air museum — ancient ruins, baroque fountains and the best carbonara of your life.",
    tags: ["heritage", "food", "art", "spiritual"], costMult: 2.6, bestMonths: [4, 5, 9, 10], lowC: 9, highC: 24,
    climate: "Mediterranean. Hot dry summers; spring and autumn are ideal for walking the ruins.",
    bestFor: ["Ancient history", "Food", "Art", "Walking"], language: "Italian; English around sights.",
    pois: [
      ["Colosseum", "heritage", 41.8902, 12.4922, 4.8, "Roman amphitheatre where gladiators once fought.", 2],
      ["Vatican Museums & Sistine Chapel", "art", 41.9065, 12.4536, 4.7, "Michelangelo's ceiling and endless masterpieces.", 2],
      ["Trevi Fountain", "heritage", 41.9009, 12.4833, 4.6, "Toss a coin in the baroque marvel.", 0],
      ["Trastevere trattorias", "food", 41.8896, 12.4694, 4.6, "Cobbled lanes and Rome's most soulful dinners.", 2],
    ],
  },
  {
    key: "barcelona", name: "Barcelona", country: "Spain", lng: 2.1734, lat: 41.3851,
    summary: "Gaudí's dreamscape by the sea — modernist spires, tapas bars and a beach in the city.",
    tags: ["art", "food", "nightlife", "nature"], costMult: 2.4, bestMonths: [5, 6, 9, 10], lowC: 10, highC: 25,
    climate: "Mediterranean and sunny. Warm beach summers; mild, pleasant shoulder seasons.",
    bestFor: ["Architecture", "Tapas", "Beaches", "Nightlife"], language: "Catalan & Spanish; English common.",
    pois: [
      ["Sagrada Família", "spiritual", 41.4036, 2.1744, 4.8, "Gaudí's still-unfinished basilica of light.", 2],
      ["Park Güell", "nature", 41.4145, 2.1527, 4.6, "Mosaic terraces with sweeping city views.", 1],
      ["La Boqueria Market", "food", 41.3817, 2.1716, 4.5, "Riot of jamón, fruit and fresh juices off La Rambla.", 1],
      ["Gothic Quarter", "heritage", 41.3833, 2.1777, 4.6, "Medieval alleys, plazas and hidden bars.", 0],
    ],
  },
  {
    key: "amsterdam", name: "Amsterdam", country: "Netherlands", lng: 4.9041, lat: 52.3676,
    summary: "Canals, bikes and Golden-Age art — a compact, easygoing city made for wandering.",
    tags: ["art", "heritage", "nightlife", "relax"], costMult: 3.0, bestMonths: [4, 5, 6, 9], lowC: 6, highC: 18,
    climate: "Cool maritime. Tulip-season spring is magic; summers are mild and long.",
    bestFor: ["Canals", "Art", "Cycling", "Cafés"], language: "Dutch; near-universal English.",
    pois: [
      ["Rijksmuseum", "art", 52.36, 4.8852, 4.7, "Rembrandt, Vermeer and the Dutch masters.", 2],
      ["Anne Frank House", "heritage", 52.3752, 4.884, 4.7, "Moving wartime history by the canal.", 1],
      ["Jordaan canals", "relax", 52.3745, 4.8826, 4.6, "Storybook waterways and brown cafés.", 0],
      ["Vondelpark", "nature", 52.3579, 4.8686, 4.5, "The city's favourite green escape.", 0],
    ],
  },
  {
    key: "lisbon", name: "Lisbon", country: "Portugal", lng: -9.1393, lat: 38.7223,
    summary: "Hilly, sun-washed and soulful — yellow trams, tiled facades and fado drifting through Alfama.",
    tags: ["heritage", "food", "nature", "relax"], costMult: 1.9, bestMonths: [4, 5, 6, 9, 10], lowC: 11, highC: 23,
    climate: "Mild Atlantic. Plenty of sun, gentle winters; spring and autumn shine.",
    bestFor: ["Views", "Seafood", "Trams", "Day trips"], language: "Portuguese; English widely spoken.",
    pois: [
      ["Belém Tower", "heritage", 38.6916, -9.216, 4.6, "Manueline fortress guarding the Tagus.", 1],
      ["Alfama & São Jorge Castle", "heritage", 38.7139, -9.1335, 4.7, "Moorish castle over a maze of old lanes.", 1],
      ["Time Out Market", "food", 38.7067, -9.1459, 4.5, "Lisbon's best chefs under one roof.", 1],
      ["Miradouro da Senhora do Monte", "relax", 38.7196, -9.1305, 4.6, "The city's dreamiest sunset viewpoint.", 0],
    ],
  },
  {
    key: "prague", name: "Prague", country: "Czechia", lng: 14.4378, lat: 50.0755,
    summary: "A fairy-tale of spires and bridges — gothic, baroque and beer halls along the Vltava.",
    tags: ["heritage", "nightlife", "art", "food"], costMult: 1.8, bestMonths: [5, 6, 9], lowC: 3, highC: 19,
    climate: "Continental. Warm summers, snowy storybook winters; spring is gorgeous.",
    bestFor: ["Old town", "Castles", "Beer", "Architecture"], language: "Czech; English in the centre.",
    pois: [
      ["Charles Bridge", "heritage", 50.0865, 14.4114, 4.7, "Statue-lined medieval bridge at dawn.", 0],
      ["Prague Castle", "heritage", 50.0911, 14.4016, 4.6, "Largest ancient castle complex in the world.", 1],
      ["Old Town Square", "heritage", 50.0875, 14.4213, 4.6, "Astronomical clock and gothic towers.", 0],
      ["Beer hall crawl", "nightlife", 50.0833, 14.4233, 4.5, "Czech pilsner where it was perfected.", 1],
    ],
  },
  {
    key: "vienna", name: "Vienna", country: "Austria", lng: 16.3738, lat: 48.2082,
    summary: "Imperial grandeur and coffee-house calm — palaces, concert halls and cake worth crossing Europe for.",
    tags: ["heritage", "art", "relax", "food"], costMult: 2.9, bestMonths: [4, 5, 6, 9, 10], lowC: 4, highC: 20,
    climate: "Continental. Pleasant spring/autumn; festive snowy Decembers.",
    bestFor: ["Palaces", "Classical music", "Coffee houses", "Museums"], language: "German; English common.",
    pois: [
      ["Schönbrunn Palace", "heritage", 48.1858, 16.3122, 4.7, "Habsburg summer palace and vast gardens.", 2],
      ["St. Stephen's Cathedral", "spiritual", 48.2085, 16.3731, 4.6, "Gothic landmark at the city's heart.", 0],
      ["Belvedere (Klimt's Kiss)", "art", 48.1915, 16.3809, 4.7, "Baroque palace housing 'The Kiss'.", 2],
      ["Naschmarkt", "food", 48.1985, 16.3636, 4.4, "Sprawling market of meze, cheese and brunch.", 1],
    ],
  },
  {
    key: "venice", name: "Venice", country: "Italy", lng: 12.3155, lat: 45.4408,
    summary: "A city on water with no equal — gondolas, golden mosaics and getting happily lost.",
    tags: ["heritage", "art", "romance", "food"], costMult: 2.8, bestMonths: [4, 5, 6, 9, 10], lowC: 7, highC: 23,
    climate: "Humid. Spring and autumn are best; summer is busy, winter atmospheric.",
    bestFor: ["Canals", "Art", "Couples", "Photography"], language: "Italian; English around sights.",
    pois: [
      ["St. Mark's Basilica", "spiritual", 45.4345, 12.3397, 4.7, "Byzantine domes sheathed in gold.", 1],
      ["Doge's Palace", "heritage", 45.4337, 12.34, 4.6, "Gothic seat of the Venetian Republic.", 2],
      ["Rialto & Grand Canal", "heritage", 45.438, 12.3358, 4.6, "The city's iconic bridge and waterway.", 0],
      ["Cicchetti bar hop", "food", 45.4395, 12.3275, 4.5, "Venetian tapas with an ombra of wine.", 1],
    ],
  },
  {
    key: "santorini", name: "Santorini", country: "Greece", lng: 25.4615, lat: 36.3932,
    summary: "Whitewashed cliffs over a flooded volcano — blue domes, caldera sunsets and Aegean wine.",
    tags: ["relax", "nature", "romance", "food"], costMult: 2.7, bestMonths: [5, 6, 9, 10], lowC: 12, highC: 27,
    climate: "Dry and sunny. Late spring and early autumn dodge the peak crowds.",
    bestFor: ["Sunsets", "Couples", "Views", "Wine"], language: "Greek; English widely spoken.",
    pois: [
      ["Oia village", "relax", 36.4618, 25.3753, 4.8, "The sunset capital of the Cyclades.", 1],
      ["Fira to Oia cliff walk", "nature", 36.4187, 25.4316, 4.6, "Caldera-edge trail with jaw-drop views.", 0],
      ["Red Beach", "nature", 36.3486, 25.3936, 4.4, "Crimson cliffs over volcanic sand.", 0],
      ["Santo Wines terrace", "food", 36.3849, 25.4419, 4.6, "Assyrtiko tasting above the caldera.", 2],
    ],
  },
  {
    key: "istanbul", name: "Istanbul", country: "Türkiye", lng: 28.9784, lat: 41.0082,
    summary: "Where two continents meet — domes and minarets, bazaars, and the Bosphorus shimmering between.",
    tags: ["heritage", "spiritual", "food", "shopping"], costMult: 1.6, bestMonths: [4, 5, 9, 10], lowC: 8, highC: 23,
    climate: "Transitional. Spring and autumn are mild and ideal; summers warm, winters cool.",
    bestFor: ["Mosques", "Bazaars", "Street food", "History"], language: "Turkish; English near sights.",
    pois: [
      ["Hagia Sophia", "spiritual", 41.0086, 28.98, 4.8, "Byzantine wonder turned mosque.", 1],
      ["Blue Mosque", "spiritual", 41.0054, 28.9768, 4.7, "Six minarets and a sea of blue tiles.", 0],
      ["Grand Bazaar", "shopping", 41.0108, 28.968, 4.5, "4,000 shops of lamps, rugs and spice.", 1],
      ["Bosphorus ferry", "relax", 41.0192, 28.9744, 4.6, "Glide between Europe and Asia.", 1],
    ],
  },
  {
    key: "reykjavik", name: "Reykjavik", country: "Iceland", lng: -21.8954, lat: 64.1466,
    summary: "Edge-of-the-world capital — geothermal pools, northern lights and roads to volcanic wonder.",
    tags: ["nature", "adventure", "relax"], costMult: 4.4, bestMonths: [6, 7, 8, 9], lowC: -2, highC: 13,
    climate: "Subpolar. Midnight sun in summer; aurora and short days in winter.",
    bestFor: ["Northern lights", "Hot springs", "Waterfalls", "Road trips"], language: "Icelandic; fluent English.",
    pois: [
      ["Blue Lagoon", "relax", 63.8804, -22.4495, 4.6, "Milky-blue geothermal spa in the lava.", 3],
      ["Hallgrímskirkja", "heritage", 64.1417, -21.9266, 4.5, "Basalt-column church over the city.", 0],
      ["Golden Circle", "nature", 64.3271, -20.1199, 4.8, "Geysers, falls and the rift valley.", 2],
      ["Sun Voyager", "art", 64.1475, -21.9224, 4.4, "Steel longship sculpture on the bay.", 0],
    ],
  },
  {
    key: "berlin", name: "Berlin", country: "Germany", lng: 13.405, lat: 52.52,
    summary: "Reinvention central — history at every corner, world-class art and a legendary night.",
    tags: ["heritage", "art", "nightlife", "food"], costMult: 2.6, bestMonths: [5, 6, 7, 8, 9], lowC: 3, highC: 21,
    climate: "Continental. Buzzing summers, crisp winters; long warm evenings in June–August.",
    bestFor: ["History", "Galleries", "Clubs", "Street art"], language: "German; English widely spoken.",
    pois: [
      ["Brandenburg Gate", "heritage", 52.5163, 13.3777, 4.7, "Neoclassical symbol of a reunited city.", 0],
      ["Museum Island", "art", 52.5169, 13.4019, 4.6, "Five grand museums on the Spree.", 2],
      ["East Side Gallery", "art", 52.505, 13.4397, 4.5, "Painted stretch of the Berlin Wall.", 0],
      ["Markthalle Neun", "food", 52.5018, 13.4318, 4.4, "Street-food thursdays in Kreuzberg.", 1],
    ],
  },
  {
    key: "athens", name: "Athens", country: "Greece", lng: 23.7275, lat: 37.9838,
    summary: "Cradle of democracy — marble temples on the hill, lively tavernas in the lanes below.",
    tags: ["heritage", "food", "art"], costMult: 1.8, bestMonths: [4, 5, 9, 10], lowC: 10, highC: 26,
    climate: "Mediterranean. Hot summers; spring and autumn perfect for the ruins.",
    bestFor: ["Ancient history", "Food", "Views"], language: "Greek; English near sights.",
    pois: [
      ["Acropolis & Parthenon", "heritage", 37.9715, 23.7257, 4.8, "The temple that defined the West.", 1],
      ["Acropolis Museum", "art", 37.9685, 23.7286, 4.7, "Glass-floored home for the marbles.", 1],
      ["Plaka", "food", 37.9726, 23.73, 4.5, "Old-town lanes of tavernas and souvenirs.", 1],
      ["Mount Lycabettus", "nature", 37.9836, 23.7434, 4.5, "Highest point for a city panorama.", 0],
    ],
  },
  {
    key: "dubrovnik", name: "Dubrovnik", country: "Croatia", lng: 18.0944, lat: 42.6507,
    summary: "The Pearl of the Adriatic — honey-stone walls hugging a sapphire sea.",
    tags: ["heritage", "nature", "relax"], costMult: 2.3, bestMonths: [5, 6, 9, 10], lowC: 10, highC: 26,
    climate: "Mediterranean. Glorious shoulder seasons; July–August is hot and busy.",
    bestFor: ["Old town", "Sea views", "Walls walk", "Islands"], language: "Croatian; English common.",
    pois: [
      ["City Walls walk", "heritage", 42.6414, 18.1098, 4.8, "Ramparts circling the old town.", 2],
      ["Old Town (Stradun)", "heritage", 42.6418, 18.1102, 4.7, "Polished limestone main street.", 0],
      ["Mount Srđ cable car", "nature", 42.6502, 18.1107, 4.6, "Cable car to a clifftop panorama.", 1],
      ["Banje Beach", "relax", 42.6403, 18.1167, 4.4, "Pebble beach below the walls.", 0],
    ],
  },

  // ─── Asia ────────────────────────────────────────────────────────────
  {
    key: "tokyo", name: "Tokyo", country: "Japan", lng: 139.6917, lat: 35.6895,
    summary: "Neon and serenity at once — ancient shrines, conveyor sushi and the future, all on time.",
    tags: ["food", "shopping", "heritage", "nightlife"], costMult: 3.0, bestMonths: [3, 4, 5, 10, 11], lowC: 6, highC: 22,
    climate: "Four distinct seasons. Cherry blossoms in spring, fiery foliage in autumn.",
    bestFor: ["Food", "Tech", "Shrines", "Shopping"], language: "Japanese; some English signage.",
    pois: [
      ["Senso-ji Temple", "spiritual", 35.7148, 139.7967, 4.7, "Tokyo's oldest temple in old Asakusa.", 0],
      ["Shibuya Crossing", "nightlife", 35.6595, 139.7004, 4.6, "The world's busiest scramble.", 0],
      ["Tsukiji Outer Market", "food", 35.6655, 139.7707, 4.6, "Sushi breakfast and street bites.", 1],
      ["Meiji Shrine", "nature", 35.6764, 139.6993, 4.6, "Forest sanctuary beside Harajuku.", 0],
    ],
  },
  {
    key: "kyoto", name: "Kyoto", country: "Japan", lng: 135.7681, lat: 35.0116,
    summary: "Old Japan distilled — thousands of shrines, geisha lanes and moss gardens.",
    tags: ["heritage", "spiritual", "nature", "relax"], costMult: 2.7, bestMonths: [3, 4, 10, 11], lowC: 5, highC: 22,
    climate: "Seasonal. Blossom spring and crimson autumn are unmissable.",
    bestFor: ["Temples", "Gardens", "Tradition", "Tea"], language: "Japanese; limited English.",
    pois: [
      ["Fushimi Inari Shrine", "spiritual", 34.9671, 135.7727, 4.8, "Endless vermilion torii up the hill.", 0],
      ["Kinkaku-ji (Golden Pavilion)", "heritage", 35.0394, 135.7292, 4.7, "Gold temple mirrored in its pond.", 1],
      ["Arashiyama Bamboo Grove", "nature", 35.0094, 135.6669, 4.6, "Towering green corridor of bamboo.", 0],
      ["Gion district", "relax", 35.0036, 135.7752, 4.5, "Lantern-lit teahouse lanes.", 1],
    ],
  },
  {
    key: "bangkok", name: "Bangkok", country: "Thailand", lng: 100.5018, lat: 13.7563,
    summary: "Sensory overload in the best way — gilded temples, canal markets and street food legend.",
    tags: ["food", "spiritual", "nightlife", "shopping"], costMult: 1.2, bestMonths: [11, 12, 1, 2], lowC: 22, highC: 34,
    climate: "Tropical. Cool-dry Nov–Feb is best; hot Apr, wet monsoon mid-year.",
    bestFor: ["Street food", "Temples", "Markets", "Nightlife"], language: "Thai; English in tourist areas.",
    pois: [
      ["Grand Palace & Wat Phra Kaew", "heritage", 13.75, 100.4915, 4.7, "Dazzling royal complex and Emerald Buddha.", 1],
      ["Wat Arun", "spiritual", 13.7437, 100.4889, 4.6, "Riverside Temple of Dawn.", 0],
      ["Chatuchak Market", "shopping", 13.7999, 100.5503, 4.5, "15,000 stalls of everything.", 1],
      ["Yaowarat (Chinatown) eats", "food", 13.7404, 100.5103, 4.7, "Neon street-food paradise.", 1],
    ],
  },
  {
    key: "singapore", name: "Singapore", country: "Singapore", lng: 103.8198, lat: 1.3521,
    summary: "A garden city-state — hawker feasts, futuristic skylines and spotless green everywhere.",
    tags: ["food", "nature", "shopping", "art"], costMult: 3.1, bestMonths: [2, 3, 4, 7, 8], lowC: 25, highC: 32,
    climate: "Equatorial and humid all year, with short tropical showers most afternoons.",
    bestFor: ["Hawker food", "Gardens", "Family", "Architecture"], language: "English, Malay, Mandarin, Tamil.",
    pois: [
      ["Gardens by the Bay", "nature", 1.2816, 103.8636, 4.8, "Supertrees and cooled domes.", 2],
      ["Marina Bay Sands & skyline", "relax", 1.2834, 103.8607, 4.6, "Iconic rooftop over the bay.", 2],
      ["Maxwell Hawker Centre", "food", 1.2803, 103.8447, 4.6, "Michelin-grade chicken rice for cheap.", 1],
      ["Chinatown & temples", "heritage", 1.2829, 103.8443, 4.4, "Shophouses and the Tooth Relic temple.", 0],
    ],
  },
  {
    key: "bali", name: "Bali (Ubud)", country: "Indonesia", lng: 115.2625, lat: -8.5069,
    summary: "Island of the gods — rice terraces, temple smoke, surf and slow wellness days.",
    tags: ["nature", "spiritual", "relax", "adventure"], costMult: 1.1, bestMonths: [4, 5, 6, 9, 10], lowC: 23, highC: 32,
    climate: "Tropical. Dry season Apr–Oct is ideal; wet but lush the rest of the year.",
    bestFor: ["Rice terraces", "Temples", "Wellness", "Surf"], language: "Indonesian; English in tourist spots.",
    pois: [
      ["Tegallalang Rice Terraces", "nature", -8.4312, 115.2776, 4.6, "Emerald stepped paddies.", 1],
      ["Sacred Monkey Forest", "nature", -8.5188, 115.2588, 4.4, "Jungle temples and cheeky macaques.", 1],
      ["Tirta Empul Temple", "spiritual", -8.4156, 115.3155, 4.6, "Holy spring purification baths.", 0],
      ["Ubud warungs", "food", -8.5069, 115.2625, 4.5, "Nasi campur and smoothie bowls.", 1],
    ],
  },
  {
    key: "hongkong", name: "Hong Kong", country: "China (SAR)", lng: 114.1694, lat: 22.3193,
    summary: "Vertical, electric and delicious — skyscraper canyons, dim sum and green peaks minutes away.",
    tags: ["food", "shopping", "nature", "nightlife"], costMult: 3.0, bestMonths: [10, 11, 12, 3], lowC: 16, highC: 29,
    climate: "Subtropical. Crisp autumn is best; hot humid summers with typhoons.",
    bestFor: ["Dim sum", "Skyline", "Hiking", "Shopping"], language: "Cantonese & English.",
    pois: [
      ["Victoria Peak", "nature", 22.2759, 114.1455, 4.7, "Tram to the city's signature view.", 1],
      ["Tian Tan Big Buddha", "spiritual", 22.2540, 113.9050, 4.6, "Giant bronze Buddha on Lantau.", 0],
      ["Temple Street Night Market", "shopping", 22.3079, 114.1715, 4.4, "Bargains, fortune tellers and noodles.", 1],
      ["Dim sum in Central", "food", 22.2820, 114.1588, 4.6, "Trolleys of dumplings and tea.", 1],
    ],
  },
  {
    key: "seoul", name: "Seoul", country: "South Korea", lng: 126.978, lat: 37.5665,
    summary: "Palaces beside pop culture — hanbok and hanok, K-beauty, and barbecue till late.",
    tags: ["food", "shopping", "heritage", "nightlife"], costMult: 2.4, bestMonths: [4, 5, 9, 10], lowC: 2, highC: 23,
    climate: "Four seasons. Mild blossom spring and golden autumn are best.",
    bestFor: ["Street food", "Palaces", "Shopping", "Cafés"], language: "Korean; English in tourist zones.",
    pois: [
      ["Gyeongbokgung Palace", "heritage", 37.5796, 126.977, 4.7, "Grand Joseon palace with guard change.", 0],
      ["Bukchon Hanok Village", "heritage", 37.5826, 126.9831, 4.5, "Tile-roofed lanes between palaces.", 0],
      ["Myeongdong street food", "food", 37.5636, 126.985, 4.5, "Tornado potatoes and tteokbokki.", 1],
      ["Namsan & N Seoul Tower", "nature", 37.5512, 126.9882, 4.6, "Cable car to the love-lock tower.", 1],
    ],
  },
  {
    key: "hanoi", name: "Hanoi", country: "Vietnam", lng: 105.8342, lat: 21.0278,
    summary: "Old-quarter chaos and charm — motorbike rivers, lakeside calm and the best pho around.",
    tags: ["food", "heritage", "nature"], costMult: 1.0, bestMonths: [10, 11, 12, 3, 4], lowC: 17, highC: 30,
    climate: "Humid subtropical. Autumn is crisp and lovely; summers hot and wet.",
    bestFor: ["Street food", "Old quarter", "History", "Day trips"], language: "Vietnamese; some English.",
    pois: [
      ["Hoan Kiem Lake", "nature", 21.0287, 105.8524, 4.6, "Legendary lake at the city's heart.", 0],
      ["Old Quarter", "heritage", 21.0333, 105.85, 4.6, "36 craft streets of chaos and charm.", 0],
      ["Temple of Literature", "heritage", 21.0274, 105.8354, 4.5, "Vietnam's first university, 1070.", 0],
      ["Pho & egg-coffee crawl", "food", 21.0311, 105.8517, 4.7, "The dishes Hanoi gave the world.", 1],
    ],
  },
  {
    key: "siemreap", name: "Siem Reap", country: "Cambodia", lng: 103.8555, lat: 13.3671,
    summary: "Gateway to Angkor — jungle-wrapped temples at sunrise and a buzzing night market.",
    tags: ["heritage", "spiritual", "adventure"], costMult: 1.0, bestMonths: [11, 12, 1, 2], lowC: 22, highC: 33,
    climate: "Tropical. Cool-dry season is best for temple-hopping.",
    bestFor: ["Temples", "Sunrise", "History", "Markets"], language: "Khmer; English in tourist areas.",
    pois: [
      ["Angkor Wat", "heritage", 13.4125, 103.867, 4.9, "The world's largest religious monument.", 2],
      ["Bayon (Angkor Thom)", "heritage", 13.4413, 103.859, 4.7, "Temple of serene stone faces.", 2],
      ["Ta Prohm", "nature", 13.4348, 103.8891, 4.7, "Temple in the grip of giant roots.", 2],
      ["Pub Street night market", "nightlife", 13.3548, 103.8555, 4.3, "Lanterns, street food and cheap beer.", 1],
    ],
  },
  {
    key: "kathmandu", name: "Kathmandu", country: "Nepal", lng: 85.324, lat: 27.7172,
    summary: "Himalayan crossroads — incense and prayer flags, ancient squares and a gateway to the peaks.",
    tags: ["spiritual", "heritage", "adventure"], costMult: 0.8, bestMonths: [10, 11, 3, 4], lowC: 4, highC: 28,
    climate: "Temperate. Clear autumn and spring skies are best for mountain views.",
    bestFor: ["Temples", "Trekking base", "Culture", "Markets"], language: "Nepali; English common.",
    pois: [
      ["Boudhanath Stupa", "spiritual", 27.7215, 85.362, 4.7, "Giant mandala stupa and kora walk.", 0],
      ["Pashupatinath", "spiritual", 27.7104, 85.3488, 4.6, "Sacred riverside Hindu complex.", 0],
      ["Kathmandu Durbar Square", "heritage", 27.7045, 85.3072, 4.5, "Royal palaces and pagoda temples.", 1],
      ["Thamel", "shopping", 27.7154, 85.3123, 4.3, "Trekking gear, cafés and bustle.", 1],
    ],
  },
  {
    key: "colombo", name: "Colombo", country: "Sri Lanka", lng: 79.8612, lat: 6.9271,
    summary: "Seaside capital of the spice island — colonial streets, temples and Indian-Ocean sunsets.",
    tags: ["food", "heritage", "relax"], costMult: 0.9, bestMonths: [1, 2, 3, 12], lowC: 24, highC: 31,
    climate: "Tropical. Drier and pleasant Dec–Mar; monsoon showers mid-year.",
    bestFor: ["Street food", "Colonial sights", "Sunsets", "Temples"], language: "Sinhala & Tamil; English common.",
    pois: [
      ["Gangaramaya Temple", "spiritual", 6.9166, 79.8564, 4.5, "Eclectic lakeside Buddhist temple.", 0],
      ["Galle Face Green", "relax", 6.9218, 79.8455, 4.4, "Ocean promenade of kites and snacks.", 0],
      ["Pettah Market", "shopping", 6.9377, 79.8527, 4.3, "Frenetic bazaar of everything.", 0],
      ["Ministry of Crab", "food", 6.9344, 79.8428, 4.7, "World-famous Sri Lankan crab.", 3],
    ],
  },
  {
    key: "male", name: "Maldives (Malé)", country: "Maldives", lng: 73.5093, lat: 4.1755,
    summary: "Turquoise atolls and overwater calm — the planet's most photogenic beaches.",
    tags: ["relax", "nature", "adventure"], costMult: 3.6, bestMonths: [11, 12, 1, 2, 3, 4], lowC: 26, highC: 31,
    climate: "Tropical. Dry season Nov–Apr is best; warm and humid year-round.",
    bestFor: ["Beaches", "Snorkelling", "Honeymoon", "Diving"], language: "Dhivehi; English widely spoken.",
    pois: [
      ["Maafushi sandbank", "nature", 3.9417, 73.49, 4.7, "Powder sand ringed by lagoon.", 2],
      ["Reef snorkel trip", "adventure", 4.1755, 73.5093, 4.8, "Coral gardens and manta rays.", 3],
      ["Hulhumalé Beach", "relax", 4.2105, 73.5413, 4.4, "Easy public beach near the airport.", 0],
      ["Malé Fish Market", "food", 4.1748, 73.509, 4.2, "Tuna, coconut and island bites.", 1],
    ],
  },
  {
    key: "dubai", name: "Dubai", country: "UAE", lng: 55.2708, lat: 25.2048,
    summary: "Superlatives in the desert — tallest tower, gold souks, dune safaris and brunch culture.",
    tags: ["shopping", "adventure", "nightlife", "food"], costMult: 3.0, bestMonths: [11, 12, 1, 2, 3], lowC: 19, highC: 33,
    climate: "Desert. Glorious winters; brutally hot May–Sep.",
    bestFor: ["Skyscrapers", "Shopping", "Desert", "Luxury"], language: "Arabic; English everywhere.",
    pois: [
      ["Burj Khalifa", "heritage", 25.1972, 55.2744, 4.7, "The world's tallest building, At The Top.", 3],
      ["Dubai Mall & Fountain", "shopping", 25.1975, 55.2796, 4.6, "Mega-mall, aquarium and water show.", 2],
      ["Desert dune safari", "adventure", 25.0, 55.5, 4.6, "Dune bashing, camels and a BBQ camp.", 2],
      ["Gold & Spice Souks", "shopping", 25.2697, 55.2972, 4.4, "Old Deira's glittering lanes.", 1],
    ],
  },
  {
    key: "abudhabi", name: "Abu Dhabi", country: "UAE", lng: 54.3773, lat: 24.4539,
    summary: "Capital of calm grandeur — a breathtaking mosque, the Louvre by the sea and corniche cool.",
    tags: ["heritage", "art", "relax", "adventure"], costMult: 2.9, bestMonths: [11, 12, 1, 2, 3], lowC: 18, highC: 34,
    climate: "Desert. Pleasant winters; very hot summers.",
    bestFor: ["Mosque", "Museums", "Corniche", "Family"], language: "Arabic; English everywhere.",
    pois: [
      ["Sheikh Zayed Grand Mosque", "spiritual", 24.4128, 54.475, 4.9, "82 domes of white-marble splendour.", 0],
      ["Louvre Abu Dhabi", "art", 24.5339, 54.398, 4.7, "Domed museum 'rain of light'.", 2],
      ["Corniche Beach", "relax", 24.4762, 54.3216, 4.5, "Palm-lined waterfront promenade.", 0],
      ["Qasr Al Watan", "heritage", 24.4608, 54.3046, 4.6, "Working presidential palace to tour.", 1],
    ],
  },
  {
    key: "doha", name: "Doha", country: "Qatar", lng: 51.531, lat: 25.2854,
    summary: "Gulf dazzle with depth — a striking skyline, world-class museums and a restored souq.",
    tags: ["heritage", "art", "shopping"], costMult: 2.8, bestMonths: [11, 12, 1, 2, 3], lowC: 18, highC: 33,
    climate: "Desert. Cool comfortable winters; intense summer heat.",
    bestFor: ["Museums", "Souq", "Skyline", "Desert"], language: "Arabic; English widely spoken.",
    pois: [
      ["Museum of Islamic Art", "art", 25.2952, 51.5394, 4.8, "I.M. Pei masterpiece on the bay.", 0],
      ["Souq Waqif", "shopping", 25.2876, 51.5333, 4.6, "Restored market of spice and shisha.", 1],
      ["The Pearl-Qatar", "relax", 25.3697, 51.5503, 4.4, "Marina of yachts and cafés.", 1],
      ["Corniche", "nature", 25.2987, 51.5316, 4.5, "Crescent promenade and skyline views.", 0],
    ],
  },

  // ─── India (more) ─────────────────────────────────────────────────────
  {
    key: "delhi", name: "Delhi", country: "India", lng: 77.1025, lat: 28.7041,
    summary: "Layered capital of empires — Mughal forts, Lutyens' avenues and old-city street food.",
    tags: ["heritage", "food", "shopping", "spiritual"], costMult: 1.0, bestMonths: [10, 11, 2, 3], lowC: 8, highC: 33,
    climate: "Hot summers, cool winters, brief monsoon. Oct–Mar is most pleasant.",
    bestFor: ["Monuments", "Street food", "Markets", "History"], language: "Hindi & English.",
    pois: [
      ["Red Fort", "heritage", 28.6562, 77.241, 4.5, "Mughal sandstone fortress of old Delhi.", 1],
      ["Humayun's Tomb", "heritage", 28.5933, 77.2507, 4.7, "Garden tomb that inspired the Taj.", 1],
      ["Qutub Minar", "heritage", 28.5245, 77.1855, 4.6, "73m victory tower in iron-age stone.", 1],
      ["Chandni Chowk eats", "food", 28.6506, 77.2303, 4.6, "Parathas, jalebi and old-city buzz.", 1],
    ],
  },
  {
    key: "mumbai", name: "Mumbai", country: "India", lng: 72.8777, lat: 19.076,
    summary: "Maximum city — colonial facades, Bollywood dreams, seaside promenades and relentless energy.",
    tags: ["heritage", "food", "nightlife", "shopping"], costMult: 1.1, bestMonths: [11, 12, 1, 2], lowC: 18, highC: 33,
    climate: "Tropical. Pleasant winters; heavy monsoon Jun–Sep.",
    bestFor: ["Architecture", "Street food", "Sea views", "Nightlife"], language: "Marathi, Hindi & English.",
    pois: [
      ["Gateway of India", "heritage", 18.922, 72.8347, 4.5, "Seafront arch and harbour boats.", 0],
      ["Marine Drive", "relax", 18.9437, 72.8233, 4.6, "The 'Queen's Necklace' at sunset.", 0],
      ["Chhatrapati Shivaji Terminus", "heritage", 18.9398, 72.8355, 4.6, "Gothic UNESCO railway palace.", 0],
      ["Mohammed Ali Road eats", "food", 18.9607, 72.8323, 4.5, "Ramadan-famous kebabs and sweets.", 1],
    ],
  },
  {
    key: "udaipur", name: "Udaipur", country: "India", lng: 73.7125, lat: 24.5854,
    summary: "City of lakes and palaces — Rajasthan's most romantic skyline mirrored in still water.",
    tags: ["heritage", "romance", "relax", "art"], costMult: 1.0, bestMonths: [10, 11, 2, 3], lowC: 11, highC: 30,
    climate: "Pleasant winters, hot summers; lakes brim after the monsoon.",
    bestFor: ["Palaces", "Lakes", "Couples", "Crafts"], language: "Hindi & English.",
    pois: [
      ["City Palace", "heritage", 24.5764, 73.6835, 4.7, "Hilltop maze of courtyards over the lake.", 1],
      ["Lake Pichola boat ride", "relax", 24.572, 73.68, 4.7, "Sunset glide past island palaces.", 1],
      ["Jagdish Temple", "spiritual", 24.5796, 73.6839, 4.5, "Carved Indo-Aryan temple of 1651.", 0],
      ["Bagore Ki Haveli", "art", 24.5808, 73.6817, 4.5, "Lakeside haveli with a folk-dance show.", 1],
    ],
  },
  {
    key: "agra", name: "Agra", country: "India", lng: 78.0081, lat: 27.1767,
    summary: "Home of the Taj Mahal — Mughal marble, riverside forts and a marble-inlay craft tradition.",
    tags: ["heritage", "spiritual", "shopping"], costMult: 0.9, bestMonths: [10, 11, 2, 3], lowC: 9, highC: 33,
    climate: "Extreme summers, cool winters; visit Oct–Mar for clear Taj views.",
    bestFor: ["Monuments", "Mughal history", "Crafts"], language: "Hindi & English.",
    pois: [
      ["Taj Mahal", "heritage", 27.1751, 78.0421, 4.9, "The marble monument to eternal love.", 2],
      ["Agra Fort", "heritage", 27.1795, 78.0211, 4.6, "Red-sandstone Mughal fortress.", 1],
      ["Mehtab Bagh", "nature", 27.1829, 78.0421, 4.5, "Riverside garden for sunset Taj views.", 0],
      ["Itimad-ud-Daulah (Baby Taj)", "heritage", 27.1928, 78.0306, 4.5, "Delicate inlaid 'jewel box' tomb.", 1],
    ],
  },
  {
    key: "varanasi", name: "Varanasi", country: "India", lng: 82.9739, lat: 25.3176,
    summary: "India's spiritual heart — dawn on the Ganges, riverside rituals and timeless ghats.",
    tags: ["spiritual", "heritage", "food"], costMult: 0.8, bestMonths: [10, 11, 12, 2, 3], lowC: 9, highC: 33,
    climate: "Hot summers, cool winters. Oct–Mar is comfortable for the ghats.",
    bestFor: ["Rituals", "Sunrise boats", "Temples", "Old lanes"], language: "Hindi & English.",
    pois: [
      ["Dashashwamedh Ghat aarti", "spiritual", 25.3076, 83.0104, 4.8, "Fire ceremony on the river at dusk.", 0],
      ["Sunrise boat on the Ganges", "relax", 25.3, 83.015, 4.8, "Golden light over the bathing ghats.", 1],
      ["Kashi Vishwanath Temple", "spiritual", 25.3109, 83.0107, 4.6, "One of the holiest Shiva shrines.", 0],
      ["Old city gullies", "food", 25.3088, 83.0078, 4.5, "Kachori, lassi and silk-weaver lanes.", 1],
    ],
  },
  {
    key: "kochi", name: "Kochi", country: "India", lng: 76.2673, lat: 9.9312,
    summary: "Kerala's spice port — Chinese fishing nets, colonial lanes and backwater calm.",
    tags: ["heritage", "nature", "food", "art"], costMult: 0.9, bestMonths: [10, 11, 12, 1, 2], lowC: 24, highC: 32,
    climate: "Tropical. Pleasant Oct–Feb; lush, wet monsoon mid-year.",
    bestFor: ["Backwaters", "Heritage", "Seafood", "Art"], language: "Malayalam & English.",
    pois: [
      ["Chinese Fishing Nets", "heritage", 9.9658, 76.2425, 4.4, "Cantilevered nets at Fort Kochi.", 0],
      ["Fort Kochi streets", "art", 9.9646, 76.2425, 4.6, "Murals, cafés and colonial churches.", 0],
      ["Mattancherry Palace", "heritage", 9.9577, 76.2592, 4.4, "Dutch palace of Kerala murals.", 0],
      ["Backwater houseboat", "nature", 9.9312, 76.2673, 4.7, "Glide the palm-lined canals.", 2],
    ],
  },
  {
    key: "rishikesh", name: "Rishikesh", country: "India", lng: 78.2676, lat: 30.0869,
    summary: "Yoga capital on the Ganges — Himalayan foothills, riverside ashrams and white-water thrills.",
    tags: ["spiritual", "adventure", "nature", "relax"], costMult: 0.8, bestMonths: [9, 10, 11, 3, 4], lowC: 9, highC: 32,
    climate: "Pleasant most of the year; avoid the peak monsoon for rafting.",
    bestFor: ["Yoga", "Rafting", "Temples", "Nature"], language: "Hindi & English.",
    pois: [
      ["Laxman Jhula", "heritage", 30.1262, 78.3296, 4.5, "Iconic suspension bridge over the river.", 0],
      ["Triveni Ghat aarti", "spiritual", 30.1083, 78.2922, 4.6, "Evening lamps on the Ganges.", 0],
      ["Ganges white-water rafting", "adventure", 30.0869, 78.2676, 4.7, "Grade III rapids through the gorge.", 1],
      ["Beatles Ashram", "art", 30.1117, 78.3209, 4.4, "Graffiti-covered meditation domes.", 1],
    ],
  },
  {
    key: "darjeeling", name: "Darjeeling", country: "India", lng: 88.2627, lat: 27.041,
    summary: "Queen of the Hills — tea gardens, a toy train and Kanchenjunga at first light.",
    tags: ["nature", "relax", "heritage"], costMult: 0.8, bestMonths: [3, 4, 5, 10, 11], lowC: 6, highC: 19,
    climate: "Cool hill climate. Clear spring and autumn skies for mountain views.",
    bestFor: ["Tea", "Mountain views", "Toy train", "Cool air"], language: "Nepali, Bengali & English.",
    pois: [
      ["Tiger Hill sunrise", "nature", 27.0, 88.27, 4.7, "Dawn over Kanchenjunga's snows.", 1],
      ["Darjeeling Himalayan Railway", "heritage", 27.041, 88.2627, 4.6, "UNESCO toy-train loop.", 1],
      ["Happy Valley Tea Estate", "nature", 27.0556, 88.2533, 4.4, "Walk the slopes and taste first flush.", 1],
      ["Batasia Loop", "relax", 27.025, 88.255, 4.4, "Spiral railway garden and views.", 0],
    ],
  },
  {
    key: "amritsar", name: "Amritsar", country: "India", lng: 74.8723, lat: 31.634,
    summary: "Home of the Golden Temple — Sikh devotion, langar kitchens and hearty Punjabi food.",
    tags: ["spiritual", "food", "heritage"], costMult: 0.8, bestMonths: [10, 11, 2, 3], lowC: 8, highC: 33,
    climate: "Hot summers, cool winters. Oct–Mar is most comfortable.",
    bestFor: ["Golden Temple", "Punjabi food", "History"], language: "Punjabi, Hindi & English.",
    pois: [
      ["Golden Temple (Harmandir Sahib)", "spiritual", 31.62, 74.8765, 4.9, "Gold shrine on a sacred pool.", 0],
      ["Jallianwala Bagh", "heritage", 31.6206, 74.8807, 4.6, "Poignant 1919 memorial garden.", 0],
      ["Wagah Border ceremony", "heritage", 31.6047, 74.5727, 4.6, "Theatrical sunset border drill.", 0],
      ["Punjabi dhaba feast", "food", 31.634, 74.8723, 4.6, "Kulcha, lassi and butter chicken.", 1],
    ],
  },
  {
    key: "hampi", name: "Hampi", country: "India", lng: 76.46, lat: 15.335,
    summary: "Boulder-strewn ruins of a lost empire — temples, bazaars and surreal sunset rocks.",
    tags: ["heritage", "nature", "spiritual"], costMult: 0.7, bestMonths: [10, 11, 12, 1, 2], lowC: 16, highC: 33,
    climate: "Hot and dry. Winter is the comfortable time to explore the ruins.",
    bestFor: ["Ancient ruins", "Boulders", "Temples", "Sunsets"], language: "Kannada, Hindi & English.",
    pois: [
      ["Virupaksha Temple", "spiritual", 15.335, 76.4571, 4.7, "Living temple from the Vijayanagara era.", 0],
      ["Vittala Temple (Stone Chariot)", "heritage", 15.342, 76.4753, 4.8, "Musical pillars and the iconic chariot.", 1],
      ["Matanga Hill sunset", "nature", 15.3375, 76.4667, 4.7, "Boulder-top panorama at dusk.", 0],
      ["Hampi Bazaar ruins", "heritage", 15.3352, 76.4602, 4.5, "Colonnaded market street of old.", 0],
    ],
  },
  {
    key: "shimla", name: "Shimla", country: "India", lng: 77.1734, lat: 31.1048,
    summary: "Colonial hill station — pine ridges, a toy train and the breezy Mall promenade.",
    tags: ["nature", "relax", "heritage"], costMult: 0.8, bestMonths: [3, 4, 5, 6, 10], lowC: 4, highC: 24,
    climate: "Cool hill climate. Spring/summer for green, December for snow.",
    bestFor: ["Mountains", "Toy train", "Walks", "Cool air"], language: "Hindi & English.",
    pois: [
      ["The Ridge & Mall Road", "relax", 31.1048, 77.1734, 4.4, "Open promenade with valley views.", 0],
      ["Kalka–Shimla toy train", "heritage", 31.1, 77.17, 4.7, "UNESCO mountain railway.", 1],
      ["Jakhu Temple", "spiritual", 31.1097, 77.18, 4.4, "Giant Hanuman statue on the peak.", 0],
      ["Christ Church", "heritage", 31.1033, 77.1722, 4.4, "Neo-gothic landmark on the Ridge.", 0],
    ],
  },
  {
    key: "leh", name: "Leh-Ladakh", country: "India", lng: 77.5771, lat: 34.1526,
    summary: "High-desert Himalaya — monasteries on cliffs, cobalt lakes and roads to the sky.",
    tags: ["adventure", "spiritual", "nature"], costMult: 1.0, bestMonths: [6, 7, 8, 9], lowC: 3, highC: 25,
    climate: "Cold high desert. Roads open roughly May–Oct; acclimatise to the altitude.",
    bestFor: ["Monasteries", "Road trips", "Lakes", "Trekking"], language: "Ladakhi, Hindi & English.",
    pois: [
      ["Pangong Lake", "nature", 33.7607, 78.6502, 4.8, "Colour-shifting lake at 4,350m.", 1],
      ["Thiksey Monastery", "spiritual", 34.0556, 77.667, 4.7, "Tiered gompa with a giant Buddha.", 0],
      ["Leh Palace", "heritage", 34.1658, 77.5853, 4.4, "Nine-storey royal ruin over the town.", 0],
      ["Nubra Valley", "adventure", 34.6868, 77.5619, 4.7, "Dunes, camels and high passes.", 2],
    ],
  },

  // ─── Americas ────────────────────────────────────────────────────────
  {
    key: "newyork", name: "New York", country: "USA", lng: -74.006, lat: 40.7128,
    summary: "The city that never sleeps — skyscraper canyons, world art, Broadway and every cuisine on Earth.",
    tags: ["art", "food", "shopping", "nightlife"], costMult: 3.6, bestMonths: [4, 5, 6, 9, 10], lowC: 2, highC: 24,
    climate: "Four seasons. Bright spring and crisp autumn are best; humid summers, cold winters.",
    bestFor: ["Museums", "Skyline", "Theatre", "Food"], language: "English.",
    pois: [
      ["Central Park", "nature", 40.7829, -73.9654, 4.8, "843 green acres in the city's middle.", 0],
      ["Statue of Liberty", "heritage", 40.6892, -74.0445, 4.7, "Ferry to the icon of arrival.", 2],
      ["The Met", "art", 40.7794, -73.9632, 4.8, "Five thousand years of art.", 2],
      ["Times Square & Broadway", "nightlife", 40.758, -73.9855, 4.4, "Neon canyon and a show.", 2],
    ],
  },
  {
    key: "sanfrancisco", name: "San Francisco", country: "USA", lng: -122.4194, lat: 37.7749,
    summary: "Fog, hills and innovation — the Golden Gate, cable cars and a bayfront full of character.",
    tags: ["nature", "food", "art", "heritage"], costMult: 3.5, bestMonths: [9, 10, 4, 5], lowC: 9, highC: 21,
    climate: "Mild and foggy. Warmest and clearest in early autumn.",
    bestFor: ["Golden Gate", "Bay views", "Food", "Tech"], language: "English.",
    pois: [
      ["Golden Gate Bridge", "heritage", 37.8199, -122.4783, 4.8, "The world's most photographed span.", 0],
      ["Alcatraz Island", "heritage", 37.827, -122.423, 4.7, "Ferry to the infamous island prison.", 2],
      ["Fisherman's Wharf", "food", 37.808, -122.4177, 4.3, "Sourdough, crab and sea lions.", 1],
      ["Lombard Street", "relax", 37.8021, -122.4187, 4.4, "The crookedest street in the world.", 0],
    ],
  },
  {
    key: "losangeles", name: "Los Angeles", country: "USA", lng: -118.2437, lat: 34.0522,
    summary: "Sun, screens and sprawl — Hollywood glamour, beaches and canyon hikes under palm trees.",
    tags: ["nightlife", "nature", "art", "shopping"], costMult: 3.3, bestMonths: [3, 4, 5, 9, 10, 11], lowC: 12, highC: 26,
    climate: "Mediterranean. Sunny almost year-round; spring and autumn are ideal.",
    bestFor: ["Beaches", "Hollywood", "Hikes", "Food"], language: "English; Spanish widely spoken.",
    pois: [
      ["Griffith Observatory", "nature", 34.1184, -118.3004, 4.7, "City + Hollywood-sign panorama.", 0],
      ["Santa Monica Pier", "relax", 34.0094, -118.4973, 4.5, "Ferris wheel over the Pacific.", 0],
      ["Getty Center", "art", 34.0777, -118.4741, 4.7, "Hilltop art and gardens, free.", 0],
      ["Venice Beach Boardwalk", "nightlife", 33.985, -118.4695, 4.3, "Skaters, murals and muscle beach.", 0],
    ],
  },
  {
    key: "cancun", name: "Cancún", country: "Mexico", lng: -86.8515, lat: 21.1619,
    summary: "Caribbean turquoise and Maya wonder — white sand, cenotes and ruins within reach.",
    tags: ["relax", "nature", "adventure", "nightlife"], costMult: 1.6, bestMonths: [12, 1, 2, 3, 4], lowC: 23, highC: 32,
    climate: "Tropical. Dry, breezy winters; humid summers with hurricane risk late season.",
    bestFor: ["Beaches", "Cenotes", "Maya ruins", "Snorkelling"], language: "Spanish; English in resorts.",
    pois: [
      ["Playa Delfines", "nature", 21.0476, -86.7794, 4.6, "Wide public beach with the Cancún sign.", 0],
      ["Chichén Itzá day trip", "heritage", 20.6843, -88.5678, 4.8, "Wonder-of-the-world Maya pyramid.", 2],
      ["Cenote Ik Kil", "adventure", 20.6622, -88.5689, 4.6, "Swim a jungle sinkhole.", 1],
      ["Isla Mujeres", "relax", 21.2311, -86.731, 4.6, "Ferry to a laid-back island beach.", 1],
    ],
  },
  {
    key: "riodejaneiro", name: "Rio de Janeiro", country: "Brazil", lng: -43.1729, lat: -22.9068,
    summary: "Mountains plunge to beaches — Christ above, samba below, and Copacabana between.",
    tags: ["nature", "nightlife", "relax", "adventure"], costMult: 1.5, bestMonths: [5, 6, 9, 10], lowC: 19, highC: 30,
    climate: "Tropical. Drier, milder May–Oct; hot, lively summer around Carnival.",
    bestFor: ["Beaches", "Views", "Samba", "Hikes"], language: "Portuguese; some English.",
    pois: [
      ["Christ the Redeemer", "spiritual", -22.9519, -43.2105, 4.8, "Art-deco icon atop Corcovado.", 2],
      ["Sugarloaf cable car", "nature", -22.9486, -43.1566, 4.7, "Two-stage ride to the bay panorama.", 2],
      ["Copacabana Beach", "relax", -22.9711, -43.1822, 4.5, "Mosaic promenade and golden sand.", 0],
      ["Selarón Steps", "art", -22.9152, -43.179, 4.5, "Tiled rainbow staircase in Lapa.", 0],
    ],
  },
  {
    key: "buenosaires", name: "Buenos Aires", country: "Argentina", lng: -58.3816, lat: -34.6037,
    summary: "The Paris of South America — tango, grand cafés, steak and colourful barrios.",
    tags: ["heritage", "food", "nightlife", "art"], costMult: 1.4, bestMonths: [3, 4, 5, 9, 10, 11], lowC: 9, highC: 28,
    climate: "Temperate. Pleasant spring and autumn; warm summers, mild winters.",
    bestFor: ["Tango", "Steak", "Cafés", "Architecture"], language: "Spanish; some English.",
    pois: [
      ["La Boca & Caminito", "art", -34.6345, -58.3631, 4.4, "Candy-coloured tango lane.", 0],
      ["Recoleta Cemetery", "heritage", -34.5875, -58.3925, 4.6, "City of marble mausoleums (Evita).", 0],
      ["Plaza de Mayo", "heritage", -34.6083, -58.3722, 4.4, "Pink House and the nation's heart.", 0],
      ["Parrilla steak dinner", "food", -34.6037, -58.3816, 4.7, "Asado and Malbec done right.", 2],
    ],
  },
  {
    key: "cusco", name: "Cusco", country: "Peru", lng: -71.9675, lat: -13.5319,
    summary: "Inca capital in the Andes — stone-walled lanes, vibrant markets and the gateway to Machu Picchu.",
    tags: ["heritage", "adventure", "spiritual", "food"], costMult: 1.2, bestMonths: [5, 6, 7, 8, 9], lowC: 1, highC: 20,
    climate: "High Andes. Dry season May–Sep is best; acclimatise to the altitude.",
    bestFor: ["Inca history", "Machu Picchu", "Markets", "Trekking"], language: "Spanish & Quechua.",
    pois: [
      ["Machu Picchu (day trip)", "heritage", -13.1631, -72.545, 4.9, "Lost Inca city in the clouds.", 3],
      ["Sacsayhuamán", "heritage", -13.5083, -71.9817, 4.7, "Megalithic Inca fortress walls.", 1],
      ["Plaza de Armas", "heritage", -13.5163, -71.9785, 4.6, "Colonial square on Inca foundations.", 0],
      ["San Pedro Market", "food", -13.5191, -71.9817, 4.4, "Andean produce and street eats.", 0],
    ],
  },
  {
    key: "toronto", name: "Toronto", country: "Canada", lng: -79.3832, lat: 43.6532,
    summary: "Cool, diverse and lakeside — a soaring tower, global food and islands off downtown.",
    tags: ["food", "art", "shopping", "nature"], costMult: 2.9, bestMonths: [5, 6, 9, 10], lowC: -3, highC: 25,
    climate: "Continental. Warm summers, snowy winters; late spring and autumn shine.",
    bestFor: ["Food", "Museums", "Lake", "Neighbourhoods"], language: "English; French.",
    pois: [
      ["CN Tower", "heritage", 43.6426, -79.3871, 4.6, "Glass-floor views over the lake.", 2],
      ["St. Lawrence Market", "food", 43.6487, -79.3716, 4.6, "Historic market hall of global eats.", 1],
      ["Toronto Islands", "nature", 43.6228, -79.3789, 4.6, "Car-free beaches and skyline views.", 1],
      ["Royal Ontario Museum", "art", 43.6677, -79.3948, 4.5, "Crystal-fronted natural + world history.", 2],
    ],
  },
  {
    key: "vancouver", name: "Vancouver", country: "Canada", lng: -123.1207, lat: 49.2827,
    summary: "Mountains meet ocean — rainforest parks, a seawall ride and sushi by the sea.",
    tags: ["nature", "food", "adventure", "relax"], costMult: 3.0, bestMonths: [6, 7, 8, 9], lowC: 3, highC: 22,
    climate: "Mild and rainy. Glorious dry summers; green, wet winters.",
    bestFor: ["Nature", "Seawall", "Food", "Skiing nearby"], language: "English.",
    pois: [
      ["Stanley Park seawall", "nature", 49.3017, -123.1417, 4.8, "Forest, beaches and totems by bike.", 0],
      ["Capilano Suspension Bridge", "adventure", 49.3429, -123.1149, 4.6, "Sway above a rainforest gorge.", 2],
      ["Granville Island Market", "food", 49.2713, -123.1348, 4.6, "Artisan food and craft stalls.", 1],
      ["Gastown", "heritage", 49.2839, -123.1086, 4.3, "Steam clock and cobbled boutiques.", 0],
    ],
  },
  {
    key: "mexicocity", name: "Mexico City", country: "Mexico", lng: -99.1332, lat: 19.4326,
    summary: "A high-altitude megacity of murals and mole — Aztec roots, grand plazas and a food scene on fire.",
    tags: ["heritage", "food", "art", "nightlife"], costMult: 1.3, bestMonths: [3, 4, 5, 10, 11], lowC: 8, highC: 26,
    climate: "Mild highland climate year-round; drier and bright outside the summer rains.",
    bestFor: ["Food", "Ruins", "Murals", "Markets"], language: "Spanish; some English.",
    pois: [
      ["Zócalo & Metropolitan Cathedral", "heritage", 19.4326, -99.1332, 4.6, "Vast plaza on the Aztec centre.", 0],
      ["Teotihuacán pyramids", "heritage", 19.6925, -98.8438, 4.8, "Climb the Avenue of the Dead.", 1],
      ["Frida Kahlo Museum", "art", 19.355, -99.1626, 4.6, "The cobalt 'Casa Azul'.", 1],
      ["Mercado tacos al pastor", "food", 19.4205, -99.1607, 4.7, "Spit-roast pork tacos, perfected.", 1],
    ],
  },

  // ─── Africa & Oceania ─────────────────────────────────────────────────
  {
    key: "capetown", name: "Cape Town", country: "South Africa", lng: 18.4241, lat: -33.9249,
    summary: "Where a flat-topped mountain meets two oceans — beaches, vineyards and penguins nearby.",
    tags: ["nature", "adventure", "food", "relax"], costMult: 1.4, bestMonths: [2, 3, 4, 10, 11], lowC: 9, highC: 26,
    climate: "Mediterranean. Warm dry summers (Nov–Mar); green, wetter winters.",
    bestFor: ["Mountains", "Beaches", "Wine", "Wildlife"], language: "English, Afrikaans, Xhosa.",
    pois: [
      ["Table Mountain", "nature", -33.9628, 18.4098, 4.8, "Cable car to the flat-topped summit.", 2],
      ["Cape of Good Hope", "nature", -34.3568, 18.4732, 4.7, "Dramatic cliffs at the peninsula's tip.", 1],
      ["Boulders Penguin Beach", "nature", -34.1973, 18.4517, 4.6, "African penguins on the sand.", 1],
      ["V&A Waterfront", "food", -33.9036, 18.4197, 4.5, "Harbour dining and markets.", 1],
    ],
  },
  {
    key: "marrakech", name: "Marrakech", country: "Morocco", lng: -7.9811, lat: 31.6295,
    summary: "The Red City — a labyrinth of souks, riad courtyards and a square that comes alive at dusk.",
    tags: ["heritage", "shopping", "food", "relax"], costMult: 1.2, bestMonths: [3, 4, 5, 10, 11], lowC: 8, highC: 28,
    climate: "Semi-arid. Hot summers; spring and autumn are warm and ideal.",
    bestFor: ["Souks", "Riads", "Gardens", "Food"], language: "Arabic & French; some English.",
    pois: [
      ["Jemaa el-Fnaa", "heritage", 31.6258, -7.989, 4.6, "Storytellers, snake-charmers and food carts.", 0],
      ["Bahia Palace", "heritage", 31.6216, -7.9826, 4.6, "Stucco, zellij and serene courtyards.", 1],
      ["Majorelle Garden", "nature", 31.6417, -8.0033, 4.6, "Cobalt-blue garden of YSL fame.", 1],
      ["Souk shopping", "shopping", 31.629, -7.9856, 4.5, "Lanterns, leather and spice.", 1],
    ],
  },
  {
    key: "cairo", name: "Cairo", country: "Egypt", lng: 31.2357, lat: 30.0444,
    summary: "Pyramids on the city's edge — millennia of wonder, a great museum and Nile-side bustle.",
    tags: ["heritage", "spiritual", "shopping"], costMult: 0.9, bestMonths: [10, 11, 12, 2, 3], lowC: 11, highC: 31,
    climate: "Desert. Hot summers; mild, pleasant winters for the sites.",
    bestFor: ["Pyramids", "Ancient history", "Museums", "Bazaars"], language: "Arabic; English near sights.",
    pois: [
      ["Pyramids of Giza & Sphinx", "heritage", 29.9792, 31.1342, 4.8, "The last ancient wonder standing.", 2],
      ["Grand Egyptian Museum", "art", 29.9936, 31.1191, 4.7, "Tutankhamun and a civilisation's treasure.", 2],
      ["Khan el-Khalili", "shopping", 30.0477, 31.2622, 4.5, "Medieval bazaar of brass and spice.", 0],
      ["Nile felucca sail", "relax", 30.0444, 31.2257, 4.5, "Sunset sail on the great river.", 1],
    ],
  },
  {
    key: "nairobi", name: "Nairobi", country: "Kenya", lng: 36.8219, lat: -1.2921,
    summary: "Safari capital with a wild edge — lions on the skyline horizon and elephants in the suburbs.",
    tags: ["nature", "adventure", "food"], costMult: 1.1, bestMonths: [1, 2, 6, 7, 8, 9], lowC: 13, highC: 26,
    climate: "Mild highland climate. Dry seasons are best for wildlife.",
    bestFor: ["Safari", "Wildlife", "Nature", "Culture"], language: "Swahili & English.",
    pois: [
      ["Nairobi National Park", "nature", -1.3667, 36.85, 4.7, "Big game with a city backdrop.", 2],
      ["Sheldrick Elephant Orphanage", "nature", -1.3833, 36.75, 4.8, "Rescued baby elephants at feeding.", 1],
      ["Giraffe Centre", "nature", -1.3741, 36.7445, 4.6, "Eye-to-eye with Rothschild giraffes.", 1],
      ["Karen Blixen Museum", "heritage", -1.3513, 36.7117, 4.4, "'Out of Africa' farmhouse.", 1],
    ],
  },
  {
    key: "zanzibar", name: "Zanzibar", country: "Tanzania", lng: 39.1979, lat: -6.1659,
    summary: "Spice island of the Indian Ocean — Stone Town's alleys and dazzling powder beaches.",
    tags: ["relax", "nature", "heritage", "food"], costMult: 1.2, bestMonths: [6, 7, 8, 9, 10], lowC: 23, highC: 31,
    climate: "Tropical. Dry, breezy June–Oct; warm year-round with two rainy spells.",
    bestFor: ["Beaches", "Stone Town", "Snorkelling", "Spice"], language: "Swahili & English.",
    pois: [
      ["Stone Town", "heritage", -6.1622, 39.1885, 4.6, "Carved doors and Swahili-Arab history.", 0],
      ["Nungwi Beach", "relax", -5.726, 39.296, 4.7, "Powder sand and dhow sunsets.", 1],
      ["Spice farm tour", "food", -6.13, 39.25, 4.5, "Clove, vanilla and nutmeg in the field.", 1],
      ["Prison Island snorkel", "nature", -6.1167, 39.1833, 4.5, "Giant tortoises and reef.", 1],
    ],
  },
  {
    key: "sydney", name: "Sydney", country: "Australia", lng: 151.2093, lat: -33.8688,
    summary: "Harbour-city sparkle — an opera house, surf beaches and a coastal walk to remember.",
    tags: ["nature", "food", "relax", "adventure"], costMult: 3.1, bestMonths: [9, 10, 11, 3, 4], lowC: 9, highC: 26,
    climate: "Temperate. Warm sunny summers; mild winters. Spring and autumn are ideal.",
    bestFor: ["Harbour", "Beaches", "Coastal walks", "Food"], language: "English.",
    pois: [
      ["Sydney Opera House", "heritage", -33.8568, 151.2153, 4.8, "The sails on the harbour.", 1],
      ["Bondi to Coogee walk", "nature", -33.8915, 151.2767, 4.8, "Clifftop coastal beach trail.", 0],
      ["Sydney Harbour Bridge", "adventure", -33.8523, 151.2108, 4.7, "Climb or stroll the 'coathanger'.", 2],
      ["The Rocks markets", "food", -33.8599, 151.2089, 4.4, "Historic lanes and weekend stalls.", 1],
    ],
  },
  {
    key: "melbourne", name: "Melbourne", country: "Australia", lng: 144.9631, lat: -37.8136,
    summary: "Australia's culture capital — laneway coffee, street art and a great-ocean road out of town.",
    tags: ["food", "art", "shopping", "nature"], costMult: 3.0, bestMonths: [3, 4, 11, 12], lowC: 8, highC: 25,
    climate: "Temperate, famously four-seasons-in-a-day. Autumn and spring are loveliest.",
    bestFor: ["Coffee", "Street art", "Food", "Day trips"], language: "English.",
    pois: [
      ["Laneways & street art", "art", -37.8159, 144.9667, 4.6, "Hosier Lane's ever-changing murals.", 0],
      ["Queen Victoria Market", "food", -37.8076, 144.9568, 4.5, "Historic produce and street eats.", 1],
      ["Royal Botanic Gardens", "nature", -37.8304, 144.9803, 4.6, "Lakeside lawns by the Yarra.", 0],
      ["Great Ocean Road (day trip)", "nature", -38.6667, 143.1044, 4.8, "Twelve Apostles cliffs.", 1],
    ],
  },
  {
    key: "queenstown", name: "Queenstown", country: "New Zealand", lng: 168.6626, lat: -45.0312,
    summary: "Adventure capital of the world — alpine lakes, bungy origins and Middle-earth scenery.",
    tags: ["adventure", "nature", "relax"], costMult: 2.8, bestMonths: [12, 1, 2, 3, 6, 7], lowC: 1, highC: 22,
    climate: "Alpine. Green-blue summers for adventure; snowy winters for skiing.",
    bestFor: ["Adventure", "Lakes", "Skiing", "Scenery"], language: "English.",
    pois: [
      ["Skyline Gondola", "nature", -45.0285, 168.6562, 4.7, "Luge and views over the lake.", 2],
      ["Lake Wakatipu", "relax", -45.05, 168.65, 4.7, "Z-shaped lake under the Remarkables.", 0],
      ["Kawarau Bungy Bridge", "adventure", -45.0086, 168.8014, 4.7, "The world's first commercial bungy.", 3],
      ["Milford Sound (day trip)", "nature", -44.6414, 167.8974, 4.9, "Fiord of waterfalls and peaks.", 2],
    ],
  },
  {
    key: "auckland", name: "Auckland", country: "New Zealand", lng: 174.7633, lat: -36.8485,
    summary: "City of sails on twin harbours — volcanic cones, island ferries and easy nature escapes.",
    tags: ["nature", "food", "adventure", "relax"], costMult: 2.7, bestMonths: [11, 12, 1, 2, 3], lowC: 8, highC: 24,
    climate: "Mild maritime. Warm summers; green, temperate winters.",
    bestFor: ["Harbour", "Islands", "Volcanoes", "Food"], language: "English & Māori.",
    pois: [
      ["Sky Tower", "heritage", -36.8485, 174.7621, 4.5, "Southern hemisphere's tallest tower.", 1],
      ["Waiheke Island", "relax", -36.8, 175.1, 4.7, "Ferry to vineyards and bays.", 2],
      ["Mount Eden", "nature", -36.8775, 174.7642, 4.6, "Volcanic crater with a city panorama.", 0],
      ["Viaduct Harbour", "food", -36.8419, 174.7596, 4.4, "Waterfront dining and marinas.", 1],
    ],
  },
];
