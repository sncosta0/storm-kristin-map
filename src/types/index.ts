import type { GeoJSON } from "leaflet";

export interface WeatherStation {
  id: string;
  name: string;
  lat: number;
  lng: number;
  maxGust_kmh: number;
  maxGust_ms: number;
  time: string;
  source: "IPMA" | "FAP" | "Unofficial";
  note?: string;
}

export interface KmzLayer {
  id: string;
  name: string;
  visible: boolean;
  geojson: GeoJSON.FeatureCollection;
  color: string;
}

export interface AnalysisResult {
  layerName: string;
  featureName: string;
  lat: number;
  lng: number;
  insideAffectedZone: boolean;
  municipality: string | null;
}

export interface AppState {
  showAffectedOnly: boolean;
  selectedMunicipalities: Set<string>;
  kmzLayers: KmzLayer[];
  analysisResults: AnalysisResult[];
  showStations: boolean;
  showAnalysisPanel: boolean;
}
