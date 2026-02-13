/**
 * GeoJSON data sources for Portuguese municipality boundaries
 * The app tries multiple sources in order, using the first that succeeds
 */
export const GEOJSON_SOURCES = [
  // OpenDataSoft - simplified geometries, good for web
  "https://public.opendatasoft.com/api/explore/v2.1/catalog/datasets/georef-portugal-concelho/exports/geojson",
  // GADM simplified data
  "https://geodata.ucdavis.edu/gadm/gadm4.1/json/gadm41_PRT_2.json",
  // Fallback: raw GeoJSON from caop_GeoJSON repo
  "https://raw.githubusercontent.com/nmota/caop_GeoJSON/master/concelhos.geojson",
];

export async function fetchMunicipalityGeoJSON(): Promise<GeoJSON.FeatureCollection> {
  const errors: string[] = [];

  for (const url of GEOJSON_SOURCES) {
    try {
      const response = await fetch(url, {
        signal: AbortSignal.timeout(30000),
      });
      if (!response.ok) {
        errors.push(`${url}: HTTP ${response.status}`);
        continue;
      }
      const data = await response.json();

      // Handle different GeoJSON structures
      if (data.type === "FeatureCollection") {
        return data as GeoJSON.FeatureCollection;
      }
      // Some sources wrap features differently
      if (data.features) {
        return {
          type: "FeatureCollection",
          features: data.features,
        } as GeoJSON.FeatureCollection;
      }

      errors.push(`${url}: Invalid GeoJSON structure`);
    } catch (e) {
      errors.push(`${url}: ${e instanceof Error ? e.message : "Unknown error"}`);
    }
  }

  throw new Error(
    `Failed to load municipality boundaries from any source.\n\nTried:\n${errors.join("\n")}\n\nYou can manually provide a GeoJSON file using the upload button.`
  );
}
