export type IndentStyle = '2-spaces' | '3-spaces' | '4-spaces' | 'tabs' | number;

export interface FormatOptions {
  indent: IndentStyle;
  sortKeys?: boolean;
}

/**
 * Format JSON with configurable indentation
 */
export function formatJson(jsonString: string, options: FormatOptions): string {
  if (!jsonString.trim()) return "";

  const parsed = JSON.parse(jsonString);

  let space: string | number = 2;
  if (options.indent === "tabs") {
    space = "\t";
  } else if (options.indent === "2-spaces") {
    space = 2;
  } else if (options.indent === "3-spaces") {
    space = 3;
  } else if (options.indent === "4-spaces") {
    space = 4;
  } else if (typeof options.indent === "number") {
    space = options.indent;
  }

  if (options.sortKeys) {
    return JSON.stringify(sortObjectKeys(parsed), null, space);
  }

  return JSON.stringify(parsed, null, space);
}

/**
 * Minify JSON into compact single line
 */
export function minifyJson(jsonString: string): string {
  if (!jsonString.trim()) return "";
  const parsed = JSON.parse(jsonString);
  return JSON.stringify(parsed);
}

/**
 * Recursively sort keys of an object alphabetically
 */
export function sortObjectKeys(obj: unknown): unknown {
  if (Array.isArray(obj)) {
    return obj.map(sortObjectKeys);
  }
  if (obj !== null && typeof obj === "object") {
    const record = obj as Record<string, unknown>;
    return Object.keys(record)
      .sort((a, b) => a.localeCompare(b))
      .reduce<Record<string, unknown>>((acc, key) => {
        acc[key] = sortObjectKeys(record[key]);
        return acc;
      }, {});
  }
  return obj;
}

/**
 * Intelligent JSON repair utility for common syntax errors:
 * - Trailing commas in arrays and objects
 * - Single quotes -> double quotes
 * - Unquoted object keys
 * - Comments (single-line // and multi-line /* ... * /)
 */
export function attemptRepairJson(brokenJson: string): string {
  let cleaned = brokenJson;

  // Remove single line comments // ...
  cleaned = cleaned.replace(/\/\/[^\n\r]*/g, "");

  // Remove multi-line comments /* ... */
  cleaned = cleaned.replace(/\/\*[\s\S]*?\*\//g, "");

  // Replace single quotes around strings with double quotes
  // Note: careful with escaped quotes
  cleaned = cleaned.replace(/'([^'\\]*(?:\\.[^'\\]*)*)'/g, (_match, group) => {
    return `"${group.replace(/"/g, '\\"')}"`;
  });

  // Quote unquoted keys: { key: 123 } -> { "key": 123 }
  cleaned = cleaned.replace(/([{,]\s*)([a-zA-Z0-9_$]+)\s*:/g, '$1"$2":');

  // Remove trailing commas: , } -> } and , ] -> ]
  cleaned = cleaned.replace(/,\s*([}\]])/g, "$1");

  // Validate repaired result
  JSON.parse(cleaned);
  return cleaned;
}

