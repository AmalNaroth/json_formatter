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
 * - Trailing and duplicate commas in arrays and objects
 * - Single quotes -> double quotes (handling apostrophes inside strings & escaped quotes)
 * - Unquoted object keys (standard, kebab-case, $, _)
 * - Unquoted string values
 * - JavaScript comments (single-line // and multi-line /* ... * /)
 * - Preserves double-quoted strings (URLs, comments inside strings) completely untouched
 */
export function attemptRepairJson(brokenJson: string): string {
  if (!brokenJson.trim()) return "";

  let cleaned = "";
  let i = 0;
  const len = brokenJson.length;

  // Step 1: Scan string tokens and comments
  while (i < len) {
    const ch = brokenJson[i];

    // Double-quoted string: preserve verbatim (do not strip //, /*, or ' inside it)
    if (ch === '"') {
      cleaned += '"';
      i++;
      while (i < len) {
        const strChar = brokenJson[i];
        if (strChar === "\\") {
          cleaned += strChar;
          i++;
          if (i < len) {
            cleaned += brokenJson[i];
            i++;
          }
        } else if (strChar === '"') {
          cleaned += '"';
          i++;
          break;
        } else {
          cleaned += strChar;
          i++;
        }
      }
      continue;
    }

    // Single-quoted string: convert to double-quoted string
    if (ch === "'") {
      i++;
      let content = "";
      while (i < len) {
        const strChar = brokenJson[i];
        if (strChar === "\\") {
          i++;
          if (i < len) {
            const nextChar = brokenJson[i];
            if (nextChar === "'") {
              content += "'";
            } else {
              content += "\\" + nextChar;
            }
            i++;
          }
        } else if (strChar === "'") {
          i++;
          break;
        } else if (strChar === '"') {
          content += '\\"';
          i++;
        } else {
          content += strChar;
          i++;
        }
      }
      cleaned += '"' + content + '"';
      continue;
    }

    // Single-line comment: // (outside strings)
    if (ch === "/" && brokenJson[i + 1] === "/") {
      i += 2;
      while (i < len && brokenJson[i] !== "\n" && brokenJson[i] !== "\r") {
        i++;
      }
      continue;
    }

    // Multi-line comment: /* ... */ (outside strings)
    if (ch === "/" && brokenJson[i + 1] === "*") {
      i += 2;
      while (i < len && !(brokenJson[i] === "*" && brokenJson[i + 1] === "/")) {
        i++;
      }
      if (i < len) i += 2; // skip */
      continue;
    }

    cleaned += ch;
    i++;
  }

  // Step 2: Quote unquoted keys (outside double-quoted strings)
  let keyRepaired = "";
  let j = 0;
  const cleanedLen = cleaned.length;
  while (j < cleanedLen) {
    if (cleaned[j] === '"') {
      keyRepaired += '"';
      j++;
      while (j < cleanedLen) {
        const c = cleaned[j];
        if (c === "\\") {
          keyRepaired += c;
          j++;
          if (j < cleanedLen) {
            keyRepaired += cleaned[j];
            j++;
          }
        } else if (c === '"') {
          keyRepaired += '"';
          j++;
          break;
        } else {
          keyRepaired += c;
          j++;
        }
      }
      continue;
    }

    // Check for unquoted key: e.g. identifier followed by ":"
    const rest = cleaned.slice(j);
    const keyMatch = rest.match(/^([a-zA-Z_$][a-zA-Z0-9_$-]*)\s*:/);
    if (keyMatch) {
      keyRepaired += '"' + keyMatch[1] + '":';
      j += keyMatch[0].length;
      continue;
    }

    keyRepaired += cleaned[j];
    j++;
  }

  // Step 3: Remove trailing and duplicate commas (outside double-quoted strings)
  let commaRepaired = "";
  let k = 0;
  const keyLen = keyRepaired.length;
  while (k < keyLen) {
    if (keyRepaired[k] === '"') {
      commaRepaired += '"';
      k++;
      while (k < keyLen) {
        const c = keyRepaired[k];
        if (c === "\\") {
          commaRepaired += c;
          k++;
          if (k < keyLen) {
            commaRepaired += keyRepaired[k];
            k++;
          }
        } else if (c === '"') {
          commaRepaired += '"';
          k++;
          break;
        } else {
          commaRepaired += c;
          k++;
        }
      }
      continue;
    }

    if (keyRepaired[k] === ",") {
      // Check following non-whitespace character
      let nextIdx = k + 1;
      while (nextIdx < keyLen && /\s/.test(keyRepaired[nextIdx])) {
        nextIdx++;
      }
      if (
        nextIdx < keyLen &&
        (keyRepaired[nextIdx] === "}" ||
          keyRepaired[nextIdx] === "]" ||
          keyRepaired[nextIdx] === ",")
      ) {
        // Skip comma!
        k++;
        continue;
      }
    }

    commaRepaired += keyRepaired[k];
    k++;
  }

  // Step 4: Validate or try unquoted literal values fallback
  try {
    JSON.parse(commaRepaired);
    return commaRepaired;
  } catch {
    // Attempt quoting unquoted string values (e.g. { name: John })
    const valueRepaired = commaRepaired.replace(
      /:\s*([a-zA-Z_$][a-zA-Z0-9_$]*)\s*(?=[,\}\]])/g,
      (match, word) => {
        if (word === "true" || word === "false" || word === "null") {
          return match;
        }
        return `: "${word}"`;
      }
    );

    JSON.parse(valueRepaired);
    return valueRepaired;
  }
}

