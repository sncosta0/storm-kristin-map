import JSZip from "jszip";

/**
 * Parse KMZ/KML files into GeoJSON
 */

interface KmlPlacemark {
  name: string;
  description: string;
  coordinates: [number, number, number?][];
  type: "Point" | "LineString" | "Polygon";
}

function parseCoordinates(coordStr: string): [number, number, number?][] {
  return coordStr
    .trim()
    .split(/\s+/)
    .filter((s) => s.length > 0)
    .map((s) => {
      const parts = s.split(",").map(Number);
      return parts as [number, number, number?];
    });
}

function getTextContent(element: Element, tagName: string): string {
  const el = element.getElementsByTagName(tagName)[0];
  return el?.textContent?.trim() || "";
}

function parsePlacemarks(doc: Document): KmlPlacemark[] {
  const placemarks: KmlPlacemark[] = [];
  const elements = doc.getElementsByTagName("Placemark");

  for (let i = 0; i < elements.length; i++) {
    const pm = elements[i];
    const name = getTextContent(pm, "name");
    const description = getTextContent(pm, "description");

    // Check for Point
    const point = pm.getElementsByTagName("Point")[0];
    if (point) {
      const coordStr = getTextContent(point, "coordinates");
      const coords = parseCoordinates(coordStr);
      if (coords.length > 0) {
        placemarks.push({ name, description, coordinates: coords, type: "Point" });
      }
      continue;
    }

    // Check for LineString
    const lineString = pm.getElementsByTagName("LineString")[0];
    if (lineString) {
      const coordStr = getTextContent(lineString, "coordinates");
      const coords = parseCoordinates(coordStr);
      if (coords.length > 0) {
        placemarks.push({ name, description, coordinates: coords, type: "LineString" });
      }
      continue;
    }

    // Check for Polygon
    const polygon = pm.getElementsByTagName("Polygon")[0];
    if (polygon) {
      const outerRing = polygon.getElementsByTagName("outerBoundaryIs")[0];
      if (outerRing) {
        const coordStr = getTextContent(outerRing, "coordinates");
        const coords = parseCoordinates(coordStr);
        if (coords.length > 0) {
          placemarks.push({ name, description, coordinates: coords, type: "Polygon" });
        }
      }
      continue;
    }

    // Check for MultiGeometry
    const multiGeo = pm.getElementsByTagName("MultiGeometry")[0];
    if (multiGeo) {
      const subPoints = multiGeo.getElementsByTagName("Point");
      const subLines = multiGeo.getElementsByTagName("LineString");
      const subPolygons = multiGeo.getElementsByTagName("Polygon");

      for (let j = 0; j < subPoints.length; j++) {
        const coordStr = getTextContent(subPoints[j], "coordinates");
        const coords = parseCoordinates(coordStr);
        if (coords.length > 0) {
          placemarks.push({ name, description, coordinates: coords, type: "Point" });
        }
      }
      for (let j = 0; j < subLines.length; j++) {
        const coordStr = getTextContent(subLines[j], "coordinates");
        const coords = parseCoordinates(coordStr);
        if (coords.length > 0) {
          placemarks.push({ name, description, coordinates: coords, type: "LineString" });
        }
      }
      for (let j = 0; j < subPolygons.length; j++) {
        const outerRing = subPolygons[j].getElementsByTagName("outerBoundaryIs")[0];
        if (outerRing) {
          const coordStr = getTextContent(outerRing, "coordinates");
          const coords = parseCoordinates(coordStr);
          if (coords.length > 0) {
            placemarks.push({ name, description, coordinates: coords, type: "Polygon" });
          }
        }
      }
    }
  }

  return placemarks;
}

function placemarkToFeature(pm: KmlPlacemark): GeoJSON.Feature {
  const properties: Record<string, string> = {
    name: pm.name,
    description: pm.description,
  };

  switch (pm.type) {
    case "Point":
      return {
        type: "Feature",
        properties,
        geometry: {
          type: "Point",
          coordinates: [pm.coordinates[0][0], pm.coordinates[0][1]],
        },
      };
    case "LineString":
      return {
        type: "Feature",
        properties,
        geometry: {
          type: "LineString",
          coordinates: pm.coordinates.map((c) => [c[0], c[1]]),
        },
      };
    case "Polygon":
      return {
        type: "Feature",
        properties,
        geometry: {
          type: "Polygon",
          coordinates: [pm.coordinates.map((c) => [c[0], c[1]])],
        },
      };
  }
}

export async function parseKmz(file: File): Promise<GeoJSON.FeatureCollection> {
  let kmlText: string;

  if (file.name.toLowerCase().endsWith(".kmz")) {
    const zip = await JSZip.loadAsync(file);
    const kmlFile = Object.keys(zip.files).find((name) =>
      name.toLowerCase().endsWith(".kml")
    );
    if (!kmlFile) {
      throw new Error("No KML file found inside KMZ archive");
    }
    kmlText = await zip.files[kmlFile].async("string");
  } else if (file.name.toLowerCase().endsWith(".kml")) {
    kmlText = await file.text();
  } else {
    throw new Error("Unsupported file format. Please use KMZ or KML files.");
  }

  const parser = new DOMParser();
  const doc = parser.parseFromString(kmlText, "text/xml");

  const parserError = doc.querySelector("parsererror");
  if (parserError) {
    throw new Error("Invalid KML/XML format");
  }

  const placemarks = parsePlacemarks(doc);
  const features = placemarks.map(placemarkToFeature);

  return {
    type: "FeatureCollection",
    features,
  };
}
