import booleanPointInPolygon from "@turf/boolean-point-in-polygon";
import { point as turfPoint } from "@turf/helpers";
import type { AnalysisResult, KmzLayer } from "../types";
import { isMunicipalityAffected } from "../data/affected-municipalities";

/**
 * Analyze which features from KMZ layers fall within affected municipality polygons
 */
export function analyzeKmzAgainstMunicipalities(
  kmzLayers: KmzLayer[],
  municipalityFeatures: GeoJSON.Feature[]
): AnalysisResult[] {
  const results: AnalysisResult[] = [];
  const affectedPolygons = municipalityFeatures.filter((f) => {
    const name =
      f.properties?.Concelho ||
      f.properties?.concelho ||
      f.properties?.CONCELHO ||
      f.properties?.Municipio ||
      f.properties?.municipio ||
      f.properties?.NAME ||
      f.properties?.name ||
      f.properties?.NAME_2 ||
      f.properties?.con_name ||
      f.properties?.Designação ||
      f.properties?.designacao ||
      "";
    return isMunicipalityAffected(name);
  });

  for (const layer of kmzLayers) {
    for (const feature of layer.geojson.features) {
      const name =
        feature.properties?.name || feature.properties?.Name || "Sem nome";

      // Get the point to check
      let lat: number;
      let lng: number;

      if (feature.geometry.type === "Point") {
        lng = (feature.geometry as GeoJSON.Point).coordinates[0];
        lat = (feature.geometry as GeoJSON.Point).coordinates[1];
      } else if (feature.geometry.type === "LineString") {
        // Use the midpoint of the line
        const coords = (feature.geometry as GeoJSON.LineString).coordinates;
        const mid = Math.floor(coords.length / 2);
        lng = coords[mid][0];
        lat = coords[mid][1];
      } else if (feature.geometry.type === "Polygon") {
        // Use centroid approximation (first coordinate)
        const coords = (feature.geometry as GeoJSON.Polygon).coordinates[0];
        const sumLng = coords.reduce((s, c) => s + c[0], 0);
        const sumLat = coords.reduce((s, c) => s + c[1], 0);
        lng = sumLng / coords.length;
        lat = sumLat / coords.length;
      } else {
        continue;
      }

      const pt = turfPoint([lng, lat]);
      let insideAffectedZone = false;
      let municipalityName: string | null = null;

      for (const polygon of affectedPolygons) {
        if (
          polygon.geometry.type === "Polygon" ||
          polygon.geometry.type === "MultiPolygon"
        ) {
          try {
            if (booleanPointInPolygon(pt, polygon as never)) {
              insideAffectedZone = true;
              municipalityName =
                polygon.properties?.Concelho ||
                polygon.properties?.concelho ||
                polygon.properties?.CONCELHO ||
                polygon.properties?.Municipio ||
                polygon.properties?.municipio ||
                polygon.properties?.NAME ||
                polygon.properties?.name ||
                polygon.properties?.NAME_2 ||
                polygon.properties?.con_name ||
                polygon.properties?.Designação ||
                polygon.properties?.designacao ||
                "Desconhecido";
              break;
            }
          } catch {
            // Skip invalid geometries
          }
        }
      }

      results.push({
        layerName: layer.name,
        featureName: name,
        lat,
        lng,
        insideAffectedZone,
        municipality: municipalityName,
      });
    }
  }

  return results;
}

/**
 * Get the municipality name from a GeoJSON feature properties
 * Tries multiple common property names
 */
export function getMunicipalityName(properties: Record<string, unknown>): string {
  return (
    (properties?.Concelho as string) ||
    (properties?.concelho as string) ||
    (properties?.CONCELHO as string) ||
    (properties?.Municipio as string) ||
    (properties?.municipio as string) ||
    (properties?.NAME as string) ||
    (properties?.name as string) ||
    (properties?.NAME_2 as string) ||
    (properties?.con_name as string) ||
    (properties?.Designação as string) ||
    (properties?.designacao as string) ||
    (properties?.Des_Simpli as string) ||
    ""
  );
}
