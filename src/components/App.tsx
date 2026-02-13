import { useState, useEffect, useCallback, useRef } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { fetchMunicipalityGeoJSON } from "../data/geojson-sources";
import { isMunicipalityAffected } from "../data/affected-municipalities";
import { WEATHER_STATIONS, getWindColor, getWindLabel } from "../data/weather-stations";
import { getMunicipalityName } from "../utils/spatial-analysis";
import { analyzeKmzAgainstMunicipalities } from "../utils/spatial-analysis";
import { parseKmz } from "../utils/kmz-parser";
import type { KmzLayer, AnalysisResult } from "../types";
import Sidebar from "./Sidebar";
import AnalysisPanel from "./AnalysisPanel";
import LoadingOverlay from "./LoadingOverlay";

// KMZ layer colors
const LAYER_COLORS = [
  "#2563EB", "#DC2626", "#059669", "#D97706", "#7C3AED",
  "#DB2777", "#0891B2", "#65A30D", "#EA580C", "#4F46E5",
];

export default function App() {
  const mapRef = useRef<L.Map | null>(null);
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const municipalityLayerRef = useRef<L.GeoJSON | null>(null);
  const stationLayerRef = useRef<L.LayerGroup | null>(null);
  const kmzLayerGroupsRef = useRef<Map<string, L.GeoJSON>>(new Map());
  const municipalityFeaturesRef = useRef<GeoJSON.Feature[]>([]);

  const [loading, setLoading] = useState(true);
  const [loadingMessage, setLoadingMessage] = useState("A carregar mapa...");
  const [error, setError] = useState<string | null>(null);
  const [showAffectedOnly, setShowAffectedOnly] = useState(true);
  const [showStations, setShowStations] = useState(true);
  const [showLabels, setShowLabels] = useState(false);
  const [kmzLayers, setKmzLayers] = useState<KmzLayer[]>([]);
  const [analysisResults, setAnalysisResults] = useState<AnalysisResult[]>([]);
  const [showAnalysis, setShowAnalysis] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [geojsonLoaded, setGeojsonLoaded] = useState(false);
  const labelLayerRef = useRef<L.LayerGroup | null>(null);

  // Initialize map
  useEffect(() => {
    if (!mapContainerRef.current || mapRef.current) return;

    const map = L.map(mapContainerRef.current, {
      center: [39.6, -8.2],
      zoom: 8,
      zoomControl: false,
    });

    // Add zoom control to top-right
    L.control.zoom({ position: "topright" }).addTo(map);

    // Base layers
    const osmLayer = L.tileLayer(
      "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png",
      {
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
        maxZoom: 19,
      }
    );

    const satelliteLayer = L.tileLayer(
      "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}",
      {
        attribution: '&copy; <a href="https://www.esri.com">Esri</a>',
        maxZoom: 19,
      }
    );

    const topoLayer = L.tileLayer(
      "https://{s}.tile.opentopomap.org/{z}/{x}/{y}.png",
      {
        attribution: '&copy; <a href="https://opentopomap.org">OpenTopoMap</a>',
        maxZoom: 17,
      }
    );

    osmLayer.addTo(map);

    const baseLayers = {
      "Mapa Normal": osmLayer,
      "Satélite": satelliteLayer,
      "Topográfico": topoLayer,
    };

    L.control.layers(baseLayers, {}, { position: "topright" }).addTo(map);

    // Add scale
    L.control.scale({ imperial: false, position: "bottomright" }).addTo(map);

    mapRef.current = map;

    return () => {
      map.remove();
      mapRef.current = null;
    };
  }, []);

  // Load municipality data
  useEffect(() => {
    if (!mapRef.current) return;

    let cancelled = false;

    async function loadData() {
      setLoading(true);
      setLoadingMessage("A carregar limites dos concelhos...");
      try {
        const geojson = await fetchMunicipalityGeoJSON();
        if (cancelled) return;

        municipalityFeaturesRef.current = geojson.features;
        setGeojsonLoaded(true);

        const layer = L.geoJSON(geojson, {
          style: (feature) => {
            if (!feature?.properties) return { weight: 1, color: "#666", fillOpacity: 0 };
            const name = getMunicipalityName(feature.properties as Record<string, unknown>);
            const affected = isMunicipalityAffected(name);
            return {
              weight: affected ? 2 : 1,
              color: affected ? "#DC2626" : "#6B7280",
              fillColor: affected ? "#FCA5A5" : "transparent",
              fillOpacity: affected ? 0.35 : 0,
              dashArray: affected ? "" : "3",
            };
          },
          onEachFeature: (feature, layer) => {
            if (!feature.properties) return;
            const name = getMunicipalityName(feature.properties as Record<string, unknown>);
            const affected = isMunicipalityAffected(name);
            const distrito =
              feature.properties.Distrito ||
              feature.properties.distrito ||
              feature.properties.NAME_1 ||
              feature.properties.dis_name ||
              "";

            layer.bindPopup(`
              <div style="font-family: sans-serif; min-width: 180px;">
                <h3 style="margin: 0 0 4px; font-size: 14px; font-weight: 600;">${name || "Desconhecido"}</h3>
                ${distrito ? `<p style="margin: 0 0 6px; color: #666; font-size: 12px;">${distrito}</p>` : ""}
                <p style="margin: 0; font-size: 13px; font-weight: 500; color: ${affected ? "#DC2626" : "#059669"};">
                  ${affected ? "⚠ Zona afetada — Situação de Calamidade" : "✓ Fora da zona de calamidade"}
                </p>
              </div>
            `);

            layer.on("mouseover", function (this: L.Path) {
              this.setStyle({ weight: 3, fillOpacity: affected ? 0.5 : 0.15 });
            });
            layer.on("mouseout", function () {
              municipalityLayerRef.current?.resetStyle(layer as L.GeoJSON);
            });
          },
        });

        if (mapRef.current) {
          layer.addTo(mapRef.current);
          municipalityLayerRef.current = layer;
        }
        setLoading(false);
      } catch (e) {
        if (!cancelled) {
          setError(e instanceof Error ? e.message : "Erro ao carregar dados");
          setLoading(false);
        }
      }
    }

    loadData();
    return () => { cancelled = true; };
  }, []);

  // Add station markers
  useEffect(() => {
    if (!mapRef.current) return;

    const stationGroup = L.layerGroup();

    for (const station of WEATHER_STATIONS) {
      const color = getWindColor(station.maxGust_kmh);
      const label = getWindLabel(station.maxGust_kmh);
      const radius = Math.max(8, Math.min(20, station.maxGust_kmh / 10));

      const marker = L.circleMarker([station.lat, station.lng], {
        radius,
        fillColor: color,
        color: "#333",
        weight: 2,
        fillOpacity: 0.85,
      });

      marker.bindPopup(`
        <div style="font-family: sans-serif; min-width: 220px;">
          <h3 style="margin: 0 0 2px; font-size: 14px; font-weight: 600;">${station.name}</h3>
          <p style="margin: 0 0 8px; color: #666; font-size: 11px;">Estação ${station.source}</p>
          <div style="background: ${color}; color: white; padding: 6px 10px; border-radius: 6px; text-align: center; margin-bottom: 6px;">
            <div style="font-size: 22px; font-weight: 700;">${station.maxGust_kmh} km/h</div>
            <div style="font-size: 11px;">${station.maxGust_ms} m/s — ${label}</div>
          </div>
          <p style="margin: 0 0 2px; font-size: 12px;">
            <strong>Hora:</strong> ${station.time} (28/01/2026)
          </p>
          ${station.note ? `<p style="margin: 4px 0 0; font-size: 11px; color: #666; font-style: italic;">${station.note}</p>` : ""}
        </div>
      `);

      // Add wind speed label
      const divIcon = L.divIcon({
        className: "wind-label",
        html: `<span style="
          background: ${color};
          color: white;
          font-size: 10px;
          font-weight: 700;
          padding: 1px 4px;
          border-radius: 3px;
          white-space: nowrap;
          border: 1px solid rgba(0,0,0,0.3);
          font-family: sans-serif;
        ">${station.maxGust_kmh}</span>`,
        iconSize: [0, 0],
        iconAnchor: [-radius - 2, 5],
      });

      const labelMarker = L.marker([station.lat, station.lng], { icon: divIcon, interactive: false });

      stationGroup.addLayer(marker);
      stationGroup.addLayer(labelMarker);
    }

    if (showStations) {
      stationGroup.addTo(mapRef.current);
    }

    stationLayerRef.current = stationGroup;

    return () => {
      stationGroup.remove();
    };
  }, []);

  // Toggle station visibility
  useEffect(() => {
    if (!stationLayerRef.current || !mapRef.current) return;
    if (showStations) {
      stationLayerRef.current.addTo(mapRef.current);
    } else {
      stationLayerRef.current.remove();
    }
  }, [showStations]);

  // Toggle affected-only view
  useEffect(() => {
    if (!municipalityLayerRef.current) return;
    municipalityLayerRef.current.setStyle((feature) => {
      if (!feature?.properties) return { weight: 1, color: "#666", fillOpacity: 0 };
      const name = getMunicipalityName(feature.properties as Record<string, unknown>);
      const affected = isMunicipalityAffected(name);
      if (showAffectedOnly) {
        return {
          weight: affected ? 2 : 0.5,
          color: affected ? "#DC2626" : "#9CA3AF",
          fillColor: affected ? "#FCA5A5" : "transparent",
          fillOpacity: affected ? 0.35 : 0,
          dashArray: affected ? "" : "3",
          opacity: affected ? 1 : 0.3,
        };
      }
      return {
        weight: affected ? 2 : 1,
        color: affected ? "#DC2626" : "#6B7280",
        fillColor: affected ? "#FCA5A5" : "transparent",
        fillOpacity: affected ? 0.35 : 0,
        dashArray: affected ? "" : "3",
        opacity: 1,
      };
    });
  }, [showAffectedOnly]);

  // Toggle labels
  useEffect(() => {
    if (!mapRef.current || !municipalityLayerRef.current) return;

    if (labelLayerRef.current) {
      labelLayerRef.current.remove();
      labelLayerRef.current = null;
    }

    if (showLabels) {
      const labelGroup = L.layerGroup();
      municipalityLayerRef.current.eachLayer((layer: L.Layer) => {
        const geoLayer = layer as L.GeoJSON;
        const feature = (geoLayer as unknown as { feature: GeoJSON.Feature }).feature;
        if (!feature?.properties) return;
        const name = getMunicipalityName(feature.properties as Record<string, unknown>);
        const affected = isMunicipalityAffected(name);
        if (!name || (showAffectedOnly && !affected)) return;

        const bounds = (geoLayer as unknown as L.Polygon).getBounds();
        const center = bounds.getCenter();

        const icon = L.divIcon({
          className: "municipality-label",
          html: `<span style="
            font-size: 10px;
            font-weight: ${affected ? "600" : "400"};
            color: ${affected ? "#991B1B" : "#374151"};
            white-space: nowrap;
            text-shadow: 1px 1px 2px white, -1px -1px 2px white, 1px -1px 2px white, -1px 1px 2px white;
            font-family: sans-serif;
          ">${name}</span>`,
          iconSize: [0, 0],
          iconAnchor: [0, 0],
        });

        labelGroup.addLayer(L.marker(center, { icon, interactive: false }));
      });

      labelGroup.addTo(mapRef.current);
      labelLayerRef.current = labelGroup;
    }
  }, [showLabels, showAffectedOnly, geojsonLoaded]);

  // Handle KMZ file upload
  const handleKmzUpload = useCallback(async (files: FileList) => {
    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      setLoadingMessage(`A processar ${file.name}...`);
      setLoading(true);

      try {
        const geojson = await parseKmz(file);
        const id = `kmz-${Date.now()}-${i}`;
        const color = LAYER_COLORS[kmzLayers.length % LAYER_COLORS.length];

        const newLayer: KmzLayer = {
          id,
          name: file.name.replace(/\.(kmz|kml)$/i, ""),
          visible: true,
          geojson,
          color,
        };

        // Add to map
        if (mapRef.current) {
          const leafletLayer = L.geoJSON(geojson, {
            style: {
              color,
              weight: 3,
              opacity: 0.8,
              fillColor: color,
              fillOpacity: 0.2,
            },
            pointToLayer: (_feature, latlng) => {
              return L.circleMarker(latlng, {
                radius: 6,
                fillColor: color,
                color: "#333",
                weight: 2,
                fillOpacity: 0.9,
              });
            },
            onEachFeature: (feature, layer) => {
              const name = feature.properties?.name || "Sem nome";
              const desc = feature.properties?.description || "";
              layer.bindPopup(`
                <div style="font-family: sans-serif;">
                  <h3 style="margin: 0 0 4px; font-size: 14px; font-weight: 600;">${name}</h3>
                  ${desc ? `<p style="margin: 0; font-size: 12px; color: #666;">${desc}</p>` : ""}
                  <p style="margin: 4px 0 0; font-size: 12px; color: ${color};">
                    <strong>Camada:</strong> ${newLayer.name}
                  </p>
                </div>
              `);
            },
          });

          leafletLayer.addTo(mapRef.current);
          kmzLayerGroupsRef.current.set(id, leafletLayer);

          // Fit map to show uploaded layer
          const bounds = leafletLayer.getBounds();
          if (bounds.isValid()) {
            mapRef.current.fitBounds(bounds, { padding: [50, 50], maxZoom: 12 });
          }
        }

        setKmzLayers((prev) => [...prev, newLayer]);
      } catch (e) {
        alert(`Erro ao processar ${file.name}: ${e instanceof Error ? e.message : "Erro desconhecido"}`);
      }

      setLoading(false);
    }
  }, [kmzLayers.length]);

  // Handle manual GeoJSON upload for municipalities
  const handleGeoJsonUpload = useCallback(async (file: File) => {
    setLoadingMessage("A processar GeoJSON dos concelhos...");
    setLoading(true);

    try {
      const text = await file.text();
      const geojson = JSON.parse(text) as GeoJSON.FeatureCollection;

      if (!geojson.features) {
        throw new Error("Invalid GeoJSON: no features found");
      }

      municipalityFeaturesRef.current = geojson.features;
      setGeojsonLoaded(true);

      // Remove old layer
      if (municipalityLayerRef.current && mapRef.current) {
        municipalityLayerRef.current.remove();
      }

      const layer = L.geoJSON(geojson, {
        style: (feature) => {
          if (!feature?.properties) return { weight: 1, color: "#666", fillOpacity: 0 };
          const name = getMunicipalityName(feature.properties as Record<string, unknown>);
          const affected = isMunicipalityAffected(name);
          return {
            weight: affected ? 2 : 1,
            color: affected ? "#DC2626" : "#6B7280",
            fillColor: affected ? "#FCA5A5" : "transparent",
            fillOpacity: affected ? 0.35 : 0,
            dashArray: affected ? "" : "3",
          };
        },
        onEachFeature: (feature, layer) => {
          if (!feature.properties) return;
          const name = getMunicipalityName(feature.properties as Record<string, unknown>);
          const affected = isMunicipalityAffected(name);
          layer.bindPopup(`
            <div style="font-family: sans-serif; min-width: 180px;">
              <h3 style="margin: 0 0 4px; font-size: 14px; font-weight: 600;">${name || "Desconhecido"}</h3>
              <p style="margin: 0; font-size: 13px; font-weight: 500; color: ${affected ? "#DC2626" : "#059669"};">
                ${affected ? "⚠ Zona afetada — Situação de Calamidade" : "✓ Fora da zona de calamidade"}
              </p>
            </div>
          `);
        },
      });

      if (mapRef.current) {
        layer.addTo(mapRef.current);
        municipalityLayerRef.current = layer;

        const bounds = layer.getBounds();
        if (bounds.isValid()) {
          mapRef.current.fitBounds(bounds);
        }
      }

      setError(null);
    } catch (e) {
      alert(`Erro ao processar GeoJSON: ${e instanceof Error ? e.message : "Erro desconhecido"}`);
    }

    setLoading(false);
  }, []);

  // Toggle KMZ layer visibility
  const toggleKmzLayer = useCallback((layerId: string) => {
    setKmzLayers((prev) =>
      prev.map((l) => {
        if (l.id === layerId) {
          const leafletLayer = kmzLayerGroupsRef.current.get(layerId);
          if (leafletLayer && mapRef.current) {
            if (l.visible) {
              leafletLayer.remove();
            } else {
              leafletLayer.addTo(mapRef.current);
            }
          }
          return { ...l, visible: !l.visible };
        }
        return l;
      })
    );
  }, []);

  // Remove KMZ layer
  const removeKmzLayer = useCallback((layerId: string) => {
    const leafletLayer = kmzLayerGroupsRef.current.get(layerId);
    if (leafletLayer) {
      leafletLayer.remove();
      kmzLayerGroupsRef.current.delete(layerId);
    }
    setKmzLayers((prev) => prev.filter((l) => l.id !== layerId));
    setAnalysisResults((prev) => {
      const layer = kmzLayers.find((l) => l.id === layerId);
      if (layer) {
        return prev.filter((r) => r.layerName !== layer.name);
      }
      return prev;
    });
  }, [kmzLayers]);

  // Zoom to KMZ layer
  const zoomToKmzLayer = useCallback((layerId: string) => {
    const leafletLayer = kmzLayerGroupsRef.current.get(layerId);
    if (leafletLayer && mapRef.current) {
      const bounds = leafletLayer.getBounds();
      if (bounds.isValid()) {
        mapRef.current.fitBounds(bounds, { padding: [50, 50] });
      }
    }
  }, []);

  // Run analysis
  const runAnalysis = useCallback(() => {
    if (kmzLayers.length === 0) {
      alert("Carregue pelo menos um ficheiro KMZ/KML para executar a análise.");
      return;
    }
    if (municipalityFeaturesRef.current.length === 0) {
      alert("Os limites dos concelhos não foram carregados. A análise não pode ser executada.");
      return;
    }

    setLoadingMessage("A analisar semiporticos...");
    setLoading(true);

    // Use setTimeout to allow UI to update
    setTimeout(() => {
      const results = analyzeKmzAgainstMunicipalities(
        kmzLayers,
        municipalityFeaturesRef.current
      );
      setAnalysisResults(results);
      setShowAnalysis(true);
      setLoading(false);
    }, 100);
  }, [kmzLayers]);

  // Zoom to point on map
  const zoomToPoint = useCallback((lat: number, lng: number) => {
    if (mapRef.current) {
      mapRef.current.setView([lat, lng], 14);
    }
  }, []);

  return (
    <div className="h-screen w-screen flex overflow-hidden bg-gray-100">
      {/* Sidebar */}
      <Sidebar
        isOpen={sidebarOpen}
        onToggle={() => setSidebarOpen(!sidebarOpen)}
        showAffectedOnly={showAffectedOnly}
        onToggleAffected={() => setShowAffectedOnly(!showAffectedOnly)}
        showStations={showStations}
        onToggleStations={() => setShowStations(!showStations)}
        showLabels={showLabels}
        onToggleLabels={() => setShowLabels(!showLabels)}
        kmzLayers={kmzLayers}
        onKmzUpload={handleKmzUpload}
        onToggleKmzLayer={toggleKmzLayer}
        onRemoveKmzLayer={removeKmzLayer}
        onZoomToKmzLayer={zoomToKmzLayer}
        onRunAnalysis={runAnalysis}
        analysisResults={analysisResults}
        onGeoJsonUpload={handleGeoJsonUpload}
        error={error}
      />

      {/* Map container */}
      <div className="flex-1 relative">
        <div ref={mapContainerRef} className="absolute inset-0" />

        {/* Toggle sidebar button */}
        {!sidebarOpen && (
          <button
            onClick={() => setSidebarOpen(true)}
            className="absolute top-4 left-4 z-[1000] bg-white rounded-lg shadow-lg p-2 hover:bg-gray-50"
            title="Abrir painel"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
            </svg>
          </button>
        )}

        {/* Loading overlay */}
        {loading && <LoadingOverlay message={loadingMessage} />}

        {/* Analysis panel */}
        {showAnalysis && (
          <AnalysisPanel
            results={analysisResults}
            onClose={() => setShowAnalysis(false)}
            onZoomTo={zoomToPoint}
          />
        )}

        {/* Legend */}
        <div className="absolute bottom-8 left-4 z-[1000] bg-white rounded-lg shadow-lg p-3 text-xs max-w-[200px]">
          <h4 className="font-semibold mb-2 text-gray-800">Legenda</h4>
          <div className="flex items-center gap-2 mb-1">
            <div className="w-4 h-3 rounded-sm" style={{ backgroundColor: "#FCA5A5", border: "2px solid #DC2626" }} />
            <span>Concelho afetado</span>
          </div>
          <div className="flex items-center gap-2 mb-1">
            <div className="w-4 h-3 rounded-sm" style={{ border: "1px dashed #6B7280" }} />
            <span>Concelho não afetado</span>
          </div>
          <hr className="my-2 border-gray-200" />
          <div className="text-[10px] text-gray-500 mb-1 font-medium">Vento máximo (km/h)</div>
          {[
            { color: "#7B0051", label: "> 180 Extremo" },
            { color: "#CC0000", label: "150-180 Muito forte" },
            { color: "#FF3300", label: "130-150 Forte" },
            { color: "#FF6600", label: "110-130 Elevado" },
            { color: "#FFAA00", label: "90-110 Mod.-alto" },
          ].map((item) => (
            <div key={item.color} className="flex items-center gap-2 mb-0.5">
              <div className="w-3 h-3 rounded-full" style={{ backgroundColor: item.color, border: "1px solid #333" }} />
              <span>{item.label}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
