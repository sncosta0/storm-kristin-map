import { useRef } from "react";
import type { KmzLayer, AnalysisResult } from "../types";
import { AFFECTED_MUNICIPALITIES } from "../data/affected-municipalities";
import { WEATHER_STATIONS } from "../data/weather-stations";

interface SidebarProps {
  isOpen: boolean;
  onToggle: () => void;
  showAffectedOnly: boolean;
  onToggleAffected: () => void;
  showStations: boolean;
  onToggleStations: () => void;
  showLabels: boolean;
  onToggleLabels: () => void;
  kmzLayers: KmzLayer[];
  onKmzUpload: (files: FileList) => void;
  onToggleKmzLayer: (id: string) => void;
  onRemoveKmzLayer: (id: string) => void;
  onZoomToKmzLayer: (id: string) => void;
  onRunAnalysis: () => void;
  analysisResults: AnalysisResult[];
  onGeoJsonUpload: (file: File) => void;
  error: string | null;
}

export default function Sidebar({
  isOpen,
  onToggle,
  showAffectedOnly,
  onToggleAffected,
  showStations,
  onToggleStations,
  showLabels,
  onToggleLabels,
  kmzLayers,
  onKmzUpload,
  onToggleKmzLayer,
  onRemoveKmzLayer,
  onZoomToKmzLayer,
  onRunAnalysis,
  analysisResults,
  onGeoJsonUpload,
  error,
}: SidebarProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const geoJsonInputRef = useRef<HTMLInputElement>(null);

  const insideCount = analysisResults.filter((r) => r.insideAffectedZone).length;
  const outsideCount = analysisResults.filter((r) => !r.insideAffectedZone).length;

  if (!isOpen) return null;

  return (
    <div className="w-[380px] h-full bg-white shadow-xl z-[1001] flex flex-col overflow-hidden border-r border-gray-200">
      {/* Header */}
      <div className="p-4 bg-gradient-to-r from-red-700 to-red-600 text-white flex-shrink-0">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-lg font-bold leading-tight">Tempestade Kristin</h1>
            <p className="text-red-200 text-xs mt-0.5">Mapeamento de Danos — 28 Jan 2026</p>
          </div>
          <button
            onClick={onToggle}
            className="p-1.5 rounded hover:bg-red-800/50 transition-colors"
            title="Fechar painel"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto">
        {/* Error banner */}
        {error && (
          <div className="mx-4 mt-3 p-3 bg-amber-50 border border-amber-200 rounded-lg text-xs">
            <p className="font-semibold text-amber-800 mb-1">Aviso: Limites dos concelhos</p>
            <p className="text-amber-700 whitespace-pre-line">{error}</p>
            <button
              onClick={() => geoJsonInputRef.current?.click()}
              className="mt-2 px-3 py-1.5 bg-amber-600 text-white rounded text-xs hover:bg-amber-700"
            >
              Carregar GeoJSON manualmente
            </button>
            <input
              ref={geoJsonInputRef}
              type="file"
              accept=".geojson,.json"
              className="hidden"
              onChange={(e) => {
                if (e.target.files?.[0]) onGeoJsonUpload(e.target.files[0]);
                e.target.value = "";
              }}
            />
          </div>
        )}

        {/* Map Controls */}
        <div className="p-4 border-b border-gray-100">
          <h2 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">Controlos do Mapa</h2>

          <label className="flex items-center gap-3 cursor-pointer mb-2.5">
            <div className="relative">
              <input
                type="checkbox"
                checked={showAffectedOnly}
                onChange={onToggleAffected}
                className="sr-only peer"
              />
              <div className="w-9 h-5 bg-gray-200 rounded-full peer-checked:bg-red-600 transition-colors" />
              <div className="absolute top-0.5 left-0.5 w-4 h-4 bg-white rounded-full shadow transition-transform peer-checked:translate-x-4" />
            </div>
            <span className="text-sm text-gray-700">Destacar concelhos afetados</span>
          </label>

          <label className="flex items-center gap-3 cursor-pointer mb-2.5">
            <div className="relative">
              <input
                type="checkbox"
                checked={showStations}
                onChange={onToggleStations}
                className="sr-only peer"
              />
              <div className="w-9 h-5 bg-gray-200 rounded-full peer-checked:bg-blue-600 transition-colors" />
              <div className="absolute top-0.5 left-0.5 w-4 h-4 bg-white rounded-full shadow transition-transform peer-checked:translate-x-4" />
            </div>
            <span className="text-sm text-gray-700">Estações meteorológicas</span>
          </label>

          <label className="flex items-center gap-3 cursor-pointer">
            <div className="relative">
              <input
                type="checkbox"
                checked={showLabels}
                onChange={onToggleLabels}
                className="sr-only peer"
              />
              <div className="w-9 h-5 bg-gray-200 rounded-full peer-checked:bg-green-600 transition-colors" />
              <div className="absolute top-0.5 left-0.5 w-4 h-4 bg-white rounded-full shadow transition-transform peer-checked:translate-x-4" />
            </div>
            <span className="text-sm text-gray-700">Nomes dos concelhos</span>
          </label>
        </div>

        {/* KMZ Upload */}
        <div className="p-4 border-b border-gray-100">
          <h2 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">Ficheiros KMZ / KML</h2>
          <p className="text-xs text-gray-500 mb-3">
            Carregue ficheiros KMZ/KML com semiporticos ou outras estruturas para análise.
          </p>

          <input
            ref={fileInputRef}
            type="file"
            accept=".kmz,.kml"
            multiple
            className="hidden"
            onChange={(e) => {
              if (e.target.files) onKmzUpload(e.target.files);
              e.target.value = "";
            }}
          />

          <button
            onClick={() => fileInputRef.current?.click()}
            className="w-full py-2.5 px-4 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700 transition-colors flex items-center justify-center gap-2"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
            </svg>
            Carregar KMZ / KML
          </button>

          {/* Loaded layers */}
          {kmzLayers.length > 0 && (
            <div className="mt-3 space-y-2">
              {kmzLayers.map((layer) => (
                <div
                  key={layer.id}
                  className="flex items-center gap-2 p-2 bg-gray-50 rounded-lg group"
                >
                  <div
                    className="w-3 h-3 rounded-full flex-shrink-0"
                    style={{ backgroundColor: layer.color }}
                  />
                  <span className="text-sm text-gray-700 flex-1 truncate">{layer.name}</span>
                  <span className="text-xs text-gray-400">{layer.geojson.features.length}</span>
                  <button
                    onClick={() => onZoomToKmzLayer(layer.id)}
                    className="p-1 text-gray-400 hover:text-blue-600 opacity-0 group-hover:opacity-100 transition-opacity"
                    title="Zoom"
                  >
                    <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0zM10 7v3m0 0v3m0-3h3m-3 0H7" />
                    </svg>
                  </button>
                  <button
                    onClick={() => onToggleKmzLayer(layer.id)}
                    className={`p-1 transition-colors ${layer.visible ? "text-green-600" : "text-gray-400"}`}
                    title={layer.visible ? "Ocultar" : "Mostrar"}
                  >
                    <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      {layer.visible ? (
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                      ) : (
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.878 9.878L6.7 6.7m3.178 3.178L6.7 6.7M6.7 6.7L3 3m3.7 3.7l10.6 10.6M17.3 17.3L21 21" />
                      )}
                    </svg>
                  </button>
                  <button
                    onClick={() => onRemoveKmzLayer(layer.id)}
                    className="p-1 text-gray-400 hover:text-red-600 opacity-0 group-hover:opacity-100 transition-opacity"
                    title="Remover"
                  >
                    <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                    </svg>
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Analysis */}
        <div className="p-4 border-b border-gray-100">
          <h2 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">Análise Espacial</h2>
          <p className="text-xs text-gray-500 mb-3">
            Identifique quais os semiporticos que se encontram dentro dos concelhos afetados pela tempestade.
          </p>

          <button
            onClick={onRunAnalysis}
            disabled={kmzLayers.length === 0}
            className="w-full py-2.5 px-4 bg-red-600 text-white rounded-lg text-sm font-medium hover:bg-red-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors flex items-center justify-center gap-2"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
            </svg>
            Executar Análise
          </button>

          {analysisResults.length > 0 && (
            <div className="mt-3 p-3 bg-gray-50 rounded-lg">
              <div className="grid grid-cols-2 gap-2 text-center">
                <div className="p-2 bg-red-50 rounded">
                  <div className="text-xl font-bold text-red-700">{insideCount}</div>
                  <div className="text-[10px] text-red-600">Dentro da zona afetada</div>
                </div>
                <div className="p-2 bg-green-50 rounded">
                  <div className="text-xl font-bold text-green-700">{outsideCount}</div>
                  <div className="text-[10px] text-green-600">Fora da zona afetada</div>
                </div>
              </div>
              <p className="mt-2 text-[10px] text-gray-500 text-center">
                Total: {analysisResults.length} estruturas analisadas
              </p>
            </div>
          )}
        </div>

        {/* Info */}
        <div className="p-4 border-b border-gray-100">
          <h2 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">Informação</h2>

          <div className="space-y-2 text-xs text-gray-600">
            <div className="flex justify-between">
              <span>Concelhos afetados:</span>
              <span className="font-semibold text-red-700">{AFFECTED_MUNICIPALITIES.length}</span>
            </div>
            <div className="flex justify-between">
              <span>Estações com dados:</span>
              <span className="font-semibold text-blue-700">{WEATHER_STATIONS.length}</span>
            </div>
            <div className="flex justify-between">
              <span>Rajada máx. oficial:</span>
              <span className="font-semibold text-red-700">156 km/h (Leiria)</span>
            </div>
            <div className="flex justify-between">
              <span>Rajada máx. FAP:</span>
              <span className="font-semibold text-purple-700">176 km/h (Monte Real)</span>
            </div>
          </div>
        </div>

        {/* Weather stations list */}
        <div className="p-4">
          <h2 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">Estações Meteorológicas</h2>
          <div className="space-y-1.5">
            {[...WEATHER_STATIONS]
              .sort((a, b) => b.maxGust_kmh - a.maxGust_kmh)
              .map((station) => (
                <div
                  key={station.id}
                  className="flex items-center gap-2 text-xs p-1.5 rounded hover:bg-gray-50"
                >
                  <div
                    className="w-2.5 h-2.5 rounded-full flex-shrink-0"
                    style={{ backgroundColor: `${station.source === "Unofficial" ? "#999" : station.source === "FAP" ? "#7C3AED" : "#2563EB"}` }}
                  />
                  <span className="flex-1 text-gray-700 truncate">{station.name}</span>
                  <span className="font-mono font-semibold text-gray-900">{station.maxGust_kmh}</span>
                  <span className="text-gray-400 text-[10px]">km/h</span>
                </div>
              ))}
          </div>
        </div>
      </div>

      {/* Footer */}
      <div className="p-3 bg-gray-50 border-t border-gray-200 text-[10px] text-gray-400 text-center flex-shrink-0">
        Dados: IPMA, Diário da República • Tempestade Kristin, 28 Jan 2026
      </div>
    </div>
  );
}
