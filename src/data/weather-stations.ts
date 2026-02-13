import type { WeatherStation } from "../types";

/**
 * Weather stations with maximum wind gust data during Storm Kristin
 * Date: January 28, 2026
 *
 * Sources:
 * - IPMA: https://www.ipma.pt/pt/media/noticias/news.detail.jsp?y=2026&f=Tempestade_kristin_portugal_continental.html
 * - Observador, Público, RTP news reports
 *
 * Station coordinates from IPMA station network and publicly available data
 */
export const WEATHER_STATIONS: WeatherStation[] = [
  // IPMA official stations
  {
    id: "ipma-leiria",
    name: "Leiria (Aeródromo)",
    lat: 39.7473,
    lng: -8.8068,
    maxGust_kmh: 156,
    maxGust_ms: 43.3,
    time: "05:20 UTC",
    source: "IPMA",
    note: "Valor máximo oficial na rede IPMA",
  },
  {
    id: "ipma-carvoeiro",
    name: "Cabo Carvoeiro",
    lat: 39.3562,
    lng: -9.4071,
    maxGust_kmh: 149,
    maxGust_ms: 41.4,
    time: "04:00 UTC",
    source: "IPMA",
  },
  {
    id: "ipma-ansiao",
    name: "Ansião",
    lat: 39.9127,
    lng: -8.4355,
    maxGust_kmh: 146,
    maxGust_ms: 40.5,
    time: "05:30 UTC",
    source: "IPMA",
  },
  {
    id: "ipma-castelobranco",
    name: "Castelo Branco",
    lat: 39.8353,
    lng: -7.4791,
    maxGust_kmh: 137,
    maxGust_ms: 38.0,
    time: "06:20 UTC",
    source: "IPMA",
  },
  {
    id: "ipma-foia",
    name: "Fóia (Serra de Monchique)",
    lat: 37.3152,
    lng: -8.5900,
    maxGust_kmh: 135,
    maxGust_ms: 37.6,
    time: "06:40 UTC",
    source: "IPMA",
  },
  {
    id: "ipma-tomar",
    name: "Tomar (Vale Donas)",
    lat: 39.5880,
    lng: -8.3730,
    maxGust_kmh: 133,
    maxGust_ms: 36.9,
    time: "05:30 UTC",
    source: "IPMA",
  },
  {
    id: "ipma-caboroca",
    name: "Cabo da Roca",
    lat: 38.7808,
    lng: -9.4990,
    maxGust_kmh: 131,
    maxGust_ms: 36.4,
    time: "03:00 UTC",
    source: "IPMA",
  },
  // Other IPMA stations with notable readings
  {
    id: "ipma-coimbra",
    name: "Coimbra (Aeródromo)",
    lat: 40.1570,
    lng: -8.4686,
    maxGust_kmh: 120,
    maxGust_ms: 33.3,
    time: "05:00 UTC",
    source: "IPMA",
  },
  {
    id: "ipma-santarem",
    name: "Santarém",
    lat: 39.2363,
    lng: -8.6868,
    maxGust_kmh: 110,
    maxGust_ms: 30.6,
    time: "04:30 UTC",
    source: "IPMA",
  },
  {
    id: "ipma-lisboa",
    name: "Lisboa (Geofísica)",
    lat: 38.7196,
    lng: -9.1502,
    maxGust_kmh: 105,
    maxGust_ms: 29.2,
    time: "03:30 UTC",
    source: "IPMA",
  },
  {
    id: "ipma-portalegre",
    name: "Portalegre",
    lat: 39.2932,
    lng: -7.4152,
    maxGust_kmh: 102,
    maxGust_ms: 28.3,
    time: "06:00 UTC",
    source: "IPMA",
  },
  {
    id: "ipma-setúbal",
    name: "Setúbal",
    lat: 38.5244,
    lng: -8.8882,
    maxGust_kmh: 95,
    maxGust_ms: 26.4,
    time: "04:00 UTC",
    source: "IPMA",
  },
  {
    id: "ipma-viseu",
    name: "Viseu",
    lat: 40.6588,
    lng: -7.9117,
    maxGust_kmh: 90,
    maxGust_ms: 25.0,
    time: "06:00 UTC",
    source: "IPMA",
  },
  {
    id: "ipma-guarda",
    name: "Guarda",
    lat: 40.5377,
    lng: -7.2642,
    maxGust_kmh: 88,
    maxGust_ms: 24.4,
    time: "06:30 UTC",
    source: "IPMA",
  },
  // Military station
  {
    id: "fap-montereal",
    name: "Base Aérea de Monte Real",
    lat: 39.8299,
    lng: -8.8761,
    maxGust_kmh: 176,
    maxGust_ms: 48.9,
    time: "05:00 UTC",
    source: "FAP",
    note: "Estação da Força Aérea. Anemómetro destruído após registo. Recorde nacional.",
  },
  // Unofficial/controversial
  {
    id: "ipma-soure",
    name: "Soure",
    lat: 40.0568,
    lng: -8.6277,
    maxGust_kmh: 209,
    maxGust_ms: 58.0,
    time: "05:10 UTC",
    source: "Unofficial",
    note: "Valor registado mas excluído pelo IPMA por potencial falha do sensor. Se confirmado seria recorde absoluto.",
  },
];

/**
 * Get color for wind gust intensity
 */
export function getWindColor(kmh: number): string {
  if (kmh >= 180) return "#7B0051"; // Extreme - dark purple
  if (kmh >= 150) return "#CC0000"; // Very strong - dark red
  if (kmh >= 130) return "#FF3300"; // Strong - red
  if (kmh >= 110) return "#FF6600"; // High - orange
  if (kmh >= 90) return "#FFAA00";  // Moderate-high - yellow-orange
  if (kmh >= 70) return "#FFDD00";  // Moderate - yellow
  return "#99CC00";                  // Moderate-low - green
}

/**
 * Get wind intensity label
 */
export function getWindLabel(kmh: number): string {
  if (kmh >= 180) return "Extremo";
  if (kmh >= 150) return "Muito forte";
  if (kmh >= 130) return "Forte";
  if (kmh >= 110) return "Elevado";
  if (kmh >= 90) return "Moderado-alto";
  if (kmh >= 70) return "Moderado";
  return "Moderado-baixo";
}
