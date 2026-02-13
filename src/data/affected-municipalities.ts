/**
 * List of 68 municipalities declared in state of calamity due to Storm Kristin
 * Source: Resolução do Conselho de Ministros n.º 15-B/2026 and subsequent extensions
 *
 * Initial 59 municipalities (Jan 28 - Feb 1, 2026):
 * Published in Diário da República, Jan 31, 2026
 *
 * Extended with 9 additional municipalities (Feb 1 - Feb 8, 2026):
 * Águeda, Albergaria-a-Velha, Alcácer do Sal, Aveiro, Estarreja, Ílhavo, Murtosa, Ovar, Sever do Vouga
 *
 * Calamity extended until Feb 15, 2026 for all 68 municipalities
 */
export const AFFECTED_MUNICIPALITIES: string[] = [
  // Initial declaration (59 municipalities)
  "Abrantes",
  "Alcanena",
  "Alcobaça",
  "Alvaiázere",
  "Ansião",
  "Batalha",
  "Bombarral",
  "Cadaval",
  "Caldas da Rainha",
  "Cantanhede",
  "Castanheira de Pera",
  "Castelo Branco",
  "Coimbra",
  "Condeixa-a-Nova",
  "Constância",
  "Covilhã",
  "Entroncamento",
  "Ferreira do Zêzere",
  "Figueira da Foz",
  "Figueiró dos Vinhos",
  "Fundão",
  "Góis",
  "Golegã",
  "Idanha-a-Nova",
  "Leiria",
  "Lourinhã",
  "Lousã",
  "Mação",
  "Marinha Grande",
  "Mealhada",
  "Mira",
  "Miranda do Corvo",
  "Montemor-o-Velho",
  "Nazaré",
  "Óbidos",
  "Oleiros",
  "Ourém",
  "Pampilhosa da Serra",
  "Pedrógão Grande",
  "Penacova",
  "Penamacor",
  "Penela",
  "Peniche",
  "Pombal",
  "Porto de Mós",
  "Proença-a-Nova",
  "Rio Maior",
  "Santarém",
  "Sardoal",
  "Sertã",
  "Soure",
  "Tomar",
  "Torres Novas",
  "Torres Vedras",
  "Vagos",
  "Vila de Rei",
  "Vila Nova da Barquinha",
  "Vila Nova de Poiares",
  "Vila Velha de Ródão",
  // Extended declaration (9 additional municipalities)
  "Águeda",
  "Albergaria-a-Velha",
  "Alcácer do Sal",
  "Aveiro",
  "Estarreja",
  "Ílhavo",
  "Murtosa",
  "Ovar",
  "Sever do Vouga",
];

/**
 * Normalized names for matching with GeoJSON data
 * Some GeoJSON sources use different casing or accent patterns
 */
export const AFFECTED_MUNICIPALITIES_NORMALIZED: Set<string> = new Set(
  AFFECTED_MUNICIPALITIES.map((m) => m.normalize("NFC").toLowerCase())
);

/**
 * Check if a municipality name matches the affected list
 * Handles different accent styles and casing
 */
export function isMunicipalityAffected(name: string): boolean {
  const normalized = name.normalize("NFC").toLowerCase().trim();
  if (AFFECTED_MUNICIPALITIES_NORMALIZED.has(normalized)) return true;
  // Also try NFKD normalization for accent-stripped comparisons
  const stripped = name
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();
  for (const m of AFFECTED_MUNICIPALITIES) {
    const mStripped = m
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase()
      .trim();
    if (mStripped === stripped) return true;
  }
  return false;
}
