import YAML from "yaml";
import { XMLBuilder } from "fast-xml-parser";

export type SupportedConverter = "xml" | "csv" | "yaml";

export interface ConversionResult {
  success: boolean;
  content: string;
  error?: string;
}

/**
 * Convert JSON string to formatted XML
 */
export function jsonToXml(jsonString: string, rootElement = "root"): ConversionResult {
  try {
    const parsed = JSON.parse(jsonString);

    const builder = new XMLBuilder({
      ignoreAttributes: false,
      format: true,
      indentBy: "  ",
      suppressEmptyNode: false,
    });

    // Ensure array elements produce valid W3C XML tags (<item>) instead of invalid digit tags (<0>)
    const dataToBuild = Array.isArray(parsed) ? { item: parsed } : parsed;
    const xmlBody = builder.build(dataToBuild);
    const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<${rootElement}>\n${xmlBody}\n</${rootElement}>`;

    return {
      success: true,
      content: xml,
    };
  } catch (err: unknown) {
    return {
      success: false,
      content: "",
      error: err instanceof Error ? err.message : "Failed to convert JSON to XML",
    };
  }
}

/**
 * Convert JSON to YAML
 */
export function jsonToYaml(jsonString: string): ConversionResult {
  try {
    const parsed = JSON.parse(jsonString);
    const doc = new YAML.Document();
    doc.contents = parsed;

    return {
      success: true,
      content: doc.toString(),
    };
  } catch (err: unknown) {
    return {
      success: false,
      content: "",
      error: err instanceof Error ? err.message : "Failed to convert JSON to YAML",
    };
  }
}

/**
 * Convert JSON to CSV. Handles arrays of objects or flat objects with deep key flattening.
 */
export function jsonToCsv(jsonString: string): ConversionResult {
  try {
    const parsed = JSON.parse(jsonString);
    let rows: unknown[] = [];

    if (Array.isArray(parsed)) {
      rows = parsed;
    } else if (parsed && typeof parsed === "object") {
      // If object has an array property with multiple items, check if we should convert that,
      // otherwise treat object as single row
      const firstArrayProp = Object.values(parsed).find((v) => Array.isArray(v));
      if (firstArrayProp && Array.isArray(firstArrayProp) && firstArrayProp.length > 0) {
        rows = firstArrayProp;
      } else {
        rows = [parsed];
      }
    } else {
      return {
        success: false,
        content: "",
        error: "JSON must be an array or object to convert to CSV",
      };
    }

    if (rows.length === 0) {
      return {
        success: true,
        content: "",
      };
    }

    // Flatten each row into key-value pairs
    const flattenedRows = rows.map((r) => flattenObject(r));

    // Extract all unique headers
    const headerSet = new Set<string>();
    flattenedRows.forEach((row) => {
      Object.keys(row).forEach((k) => headerSet.add(k));
    });

    const headers = Array.from(headerSet);
    if (headers.length === 0) {
      return {
        success: true,
        content: "",
      };
    }

    // Build CSV string
    const csvLines = [
      headers.map(escapeCsvValue).join(","),
      ...flattenedRows.map((row) =>
        headers.map((h) => escapeCsvValue(row[h] !== undefined ? row[h] : "")).join(",")
      ),
    ];

    return {
      success: true,
      content: csvLines.join("\n"),
    };
  } catch (err: unknown) {
    return {
      success: false,
      content: "",
      error: err instanceof Error ? err.message : "Failed to convert JSON to CSV",
    };
  }
}

function flattenObject(obj: unknown, prefix = ""): Record<string, unknown> {
  if (obj === null || typeof obj !== "object") {
    return { [prefix || "value"]: obj };
  }

  const flattened: Record<string, unknown> = {};

  for (const [key, value] of Object.entries(obj)) {
    const newKey = prefix ? `${prefix}.${key}` : key;
    if (value !== null && typeof value === "object" && !Array.isArray(value)) {
      Object.assign(flattened, flattenObject(value, newKey));
    } else if (Array.isArray(value)) {
      flattened[newKey] = JSON.stringify(value);
    } else {
      flattened[newKey] = value;
    }
  }

  return flattened;
}

function escapeCsvValue(val: unknown): string {
  if (val === null || val === undefined) return "";
  const str = String(val);
  if (str.includes(",") || str.includes('"') || str.includes("\n") || str.includes("\r")) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}
