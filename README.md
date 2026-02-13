# 🌀 Tempestade Kristin - Mapa de Zonas Afetadas

Aplicação web para visualização e análise das zonas afetadas pela Tempestade Kristin (28 Janeiro 2026).

## Funcionalidades

- 📍 Visualização dos 60 concelhos em situação de calamidade (RCM 15-B/2026)
- 🌡️ Estações meteorológicas com registos de vento máximo
- 📁 Carregamento de ficheiros KMZ/KML para análise
- 📊 Análise automática de pontos dentro das zonas afetadas
- 🗺️ Toggle entre mapa normal e satélite

## Fontes de Dados

- **Concelhos:** Resolução do Conselho de Ministros n.º 15-B/2026 (Diário da República)
- **Estações:** IPMA - Nota Técnica "Vento Extremo na Tempestade Kristin" (4 Fev 2026)

## Desenvolvimento

```bash
npm install
npm run dev
```

## Deploy

A aplicação é automaticamente deployada para GitHub Pages quando há push para `main`.

**URL:** https://sncosta0.github.io/storm-kristin-map/

## Licença

MIT
