import { useState, useMemo } from "react";
import type { AnalysisResult } from "../types";

interface AnalysisPanelProps {
  results: AnalysisResult[];
  onClose: () => void;
  onZoomTo: (lat: number, lng: number) => void;
}

type FilterMode = "all" | "inside" | "outside";

export default function AnalysisPanel({ results, onClose, onZoomTo }: AnalysisPanelProps) {
  const [filter, setFilter] = useState<FilterMode>("all");
  const [search, setSearch] = useState("");
  const [groupByLayer, setGroupByLayer] = useState(true);

  const filteredResults = useMemo(() => {
    let filtered = results;

    if (filter === "inside") {
      filtered = filtered.filter((r) => r.insideAffectedZone);
    } else if (filter === "outside") {
      filtered = filtered.filter((r) => !r.insideAffectedZone);
    }

    if (search) {
      const s = search.toLowerCase();
      filtered = filtered.filter(
        (r) =>
          r.featureName.toLowerCase().includes(s) ||
          r.layerName.toLowerCase().includes(s) ||
          (r.municipality && r.municipality.toLowerCase().includes(s))
      );
    }

    return filtered;
  }, [results, filter, search]);

  const grouped = useMemo(() => {
    if (!groupByLayer) return { Todos: filteredResults };

    const groups: Record<string, AnalysisResult[]> = {};
    for (const r of filteredResults) {
      if (!groups[r.layerName]) groups[r.layerName] = [];
      groups[r.layerName].push(r);
    }
    return groups;
  }, [filteredResults, groupByLayer]);

  const insideCount = results.filter((r) => r.insideAffectedZone).length;
  const outsideCount = results.filter((r) => !r.insideAffectedZone).length;

  const handleExportCSV = () => {
    const header = "Camada;Nome;Latitude;Longitude;Dentro Zona Afetada;Concelho\n";
    const rows = results
      .map(
        (r) =>
          `${r.layerName};${r.featureName};${r.lat.toFixed(6)};${r.lng.toFixed(6)};${r.insideAffectedZone ? "Sim" : "Não"};${r.municipality || "N/A"}`
      )
      .join("\n");

    const csv = "\uFEFF" + header + rows; // BOM for Excel UTF-8
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `analise_kristin_${new Date().toISOString().split("T")[0]}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="absolute top-4 right-16 z-[1000] w-[440px] max-h-[calc(100vh-32px)] bg-white rounded-xl shadow-2xl flex flex-col overflow-hidden border border-gray-200">
      {/* Header */}
      <div className="p-4 bg-gradient-to-r from-gray-800 to-gray-700 text-white flex-shrink-0">
        <div className="flex items-center justify-between mb-2">
          <h2 className="text-base font-bold">Resultado da Análise</h2>
          <button
            onClick={onClose}
            className="p-1 rounded hover:bg-gray-600 transition-colors"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Summary */}
        <div className="grid grid-cols-3 gap-2 text-center">
          <div className="p-1.5 bg-white/10 rounded">
            <div className="text-lg font-bold">{results.length}</div>
            <div className="text-[10px] text-gray-300">Total</div>
          </div>
          <div className="p-1.5 bg-red-500/30 rounded">
            <div className="text-lg font-bold text-red-200">{insideCount}</div>
            <div className="text-[10px] text-red-300">Na zona afetada</div>
          </div>
          <div className="p-1.5 bg-green-500/30 rounded">
            <div className="text-lg font-bold text-green-200">{outsideCount}</div>
            <div className="text-[10px] text-green-300">Fora da zona</div>
          </div>
        </div>
      </div>

      {/* Controls */}
      <div className="p-3 border-b border-gray-200 flex-shrink-0 space-y-2">
        {/* Search */}
        <input
          type="text"
          placeholder="Pesquisar por nome, camada ou concelho..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full px-3 py-1.5 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
        />

        <div className="flex items-center gap-2">
          {/* Filter buttons */}
          <div className="flex gap-1 flex-1">
            {(["all", "inside", "outside"] as const).map((mode) => (
              <button
                key={mode}
                onClick={() => setFilter(mode)}
                className={`px-2.5 py-1 text-xs rounded-full transition-colors ${
                  filter === mode
                    ? mode === "inside"
                      ? "bg-red-100 text-red-800 font-semibold"
                      : mode === "outside"
                      ? "bg-green-100 text-green-800 font-semibold"
                      : "bg-gray-200 text-gray-800 font-semibold"
                    : "bg-gray-100 text-gray-500 hover:bg-gray-200"
                }`}
              >
                {mode === "all" ? `Todos (${results.length})` : mode === "inside" ? `Afetados (${insideCount})` : `Não afetados (${outsideCount})`}
              </button>
            ))}
          </div>

          <button
            onClick={() => setGroupByLayer(!groupByLayer)}
            className={`px-2.5 py-1 text-xs rounded-full transition-colors ${groupByLayer ? "bg-blue-100 text-blue-800" : "bg-gray-100 text-gray-500"}`}
          >
            Agrupar
          </button>

          <button
            onClick={handleExportCSV}
            className="px-2.5 py-1 text-xs rounded-full bg-gray-100 text-gray-600 hover:bg-gray-200 transition-colors"
            title="Exportar CSV"
          >
            CSV
          </button>
        </div>
      </div>

      {/* Results */}
      <div className="flex-1 overflow-y-auto">
        {Object.entries(grouped).map(([groupName, groupResults]) => (
          <div key={groupName}>
            {groupByLayer && (
              <div className="sticky top-0 px-3 py-1.5 bg-gray-50 border-b border-gray-200 text-xs font-semibold text-gray-600">
                {groupName}
                <span className="ml-2 text-gray-400 font-normal">({groupResults.length})</span>
              </div>
            )}
            {groupResults.map((result, idx) => (
              <button
                key={`${result.layerName}-${result.featureName}-${idx}`}
                onClick={() => onZoomTo(result.lat, result.lng)}
                className="w-full px-3 py-2 text-left hover:bg-gray-50 border-b border-gray-100 flex items-center gap-2 transition-colors"
              >
                <div
                  className={`w-2 h-2 rounded-full flex-shrink-0 ${
                    result.insideAffectedZone ? "bg-red-500" : "bg-green-500"
                  }`}
                />
                <div className="flex-1 min-w-0">
                  <div className="text-xs font-medium text-gray-800 truncate">
                    {result.featureName}
                  </div>
                  <div className="text-[10px] text-gray-400">
                    {result.insideAffectedZone
                      ? `${result.municipality || "?"} — Inspeção necessária`
                      : "Fora da zona de calamidade"}
                  </div>
                </div>
                <svg className="w-3.5 h-3.5 text-gray-300 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
              </button>
            ))}
          </div>
        ))}

        {filteredResults.length === 0 && (
          <div className="p-8 text-center text-gray-400 text-sm">
            Nenhum resultado encontrado.
          </div>
        )}
      </div>
    </div>
  );
}
