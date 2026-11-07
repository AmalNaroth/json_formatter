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
 * - Missing commas between properties and array items
 * - Missing or mismatched closing brackets and braces ({ }, [ ])
 * - Single quotes -> double quotes (handling apostrophes inside strings & escaped quotes)
 * - Unclosed string literals before newlines
 * - Unquoted object keys (standard, numbers, kebab-case, $, _, @, #)
 * - Unquoted string values
 * - Python literals (True -> true, False -> false, None -> null)
 * - JavaScript literals (undefined -> null, NaN -> null)
 * - Strips Markdown code fences (```json ... ```)
 * - Strips variable declarations (const x =, var x =) and trailing semicolons
 * - JavaScript comments (single-line // and multi-line /* ... * /)
 * - Preserves double-quoted strings (URLs, comments inside strings) completely untouched
 */
export function attemptRepairJson(brokenJson: string): string {
  if (!brokenJson.trim()) return "";

  let cleaned = brokenJson.trim();

  // 1. Strip Markdown code fences: ```json ... ``` or ``` ... ```
  cleaned = cleaned.replace(/^```[a-zA-Z0-9_-]*\s*\n?/i, "");
  cleaned = cleaned.replace(/\n?```\s*$/i, "");
  cleaned = cleaned.trim();

  // 2. Strip JavaScript variable wrappers and trailing semicolons:
  // e.g. "const data = { ... };" or "var config = [ ... ];" or trailing ";"
  cleaned = cleaned.replace(
    /^(?:(?:const|let|var)\s+[a-zA-Z0-9_$]+|window\.[a-zA-Z0-9_$]+|[a-zA-Z0-9_$]+)\s*=\s*/,
    ""
  );
  cleaned = cleaned.replace(/;\s*$/, "").trim();

  // 3. First pass: Handle strings and comments, normalize string escapes
  let pass1 = "";
  let i = 0;
  const len = cleaned.length;

  while (i < len) {
    const ch = cleaned[i];

    // Double-quoted string: preserve verbatim
    if (ch === '"') {
      pass1 += '"';
      i++;
      let closed = false;
      while (i < len) {
        const strChar = cleaned[i];
        if (strChar === "\\") {
          pass1 += strChar;
          i++;
          if (i < len) {
            pass1 += cleaned[i];
            i++;
          }
        } else if (strChar === '"') {
          pass1 += '"';
          i++;
          closed = true;
          break;
        } else if (strChar === "\n") {
          // Unclosed string on this line: close it automatically before newline
          pass1 += '"';
          closed = true;
          break;
        } else {
          pass1 += strChar;
          i++;
        }
      }
      if (!closed) {
        pass1 += '"';
      }
      continue;
    }

    // Single-quoted string: convert to double-quoted string
    if (ch === "'") {
      i++;
      let content = "";
      while (i < len) {
        const strChar = cleaned[i];
        if (strChar === "\\") {
          i++;
          if (i < len) {
            const nextChar = cleaned[i];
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
        } else if (strChar === "\n") {
          break;
        } else {
          content += strChar;
          i++;
        }
      }
      pass1 += '"' + content + '"';
      continue;
    }

    // Single-line comment: // (outside strings)
    if (ch === "/" && cleaned[i + 1] === "/") {
      i += 2;
      while (i < len && cleaned[i] !== "\n" && cleaned[i] !== "\r") {
        i++;
      }
      continue;
    }

    // Multi-line comment: /* ... */ (outside strings)
    if (ch === "/" && cleaned[i + 1] === "*") {
      i += 2;
      while (i < len && !(cleaned[i] === "*" && cleaned[i + 1] === "/")) {
        i++;
      }
      if (i < len) i += 2; // skip */
      continue;
    }

    pass1 += ch;
    i++;
  }

  // 4. Second pass: Normalize Python and JS constants, and quote unquoted keys
  let pass2 = "";
  let j = 0;
  const p1Len = pass1.length;

  while (j < p1Len) {
    if (pass1[j] === '"') {
      pass2 += '"';
      j++;
      while (j < p1Len) {
        const c = pass1[j];
        if (c === "\\") {
          pass2 += c;
          j++;
          if (j < p1Len) {
            pass2 += pass1[j];
            j++;
          }
        } else if (c === '"') {
          pass2 += '"';
          j++;
          break;
        } else {
          pass2 += c;
          j++;
        }
      }
      continue;
    }

    const rest = pass1.slice(j);

    // Python / JS literal constants
    if (/^True\b/.test(rest)) {
      pass2 += "true";
      j += 4;
      continue;
    }
    if (/^False\b/.test(rest)) {
      pass2 += "false";
      j += 5;
      continue;
    }
    if (/^None\b/.test(rest)) {
      pass2 += "null";
      j += 4;
      continue;
    }
    if (/^undefined\b/.test(rest)) {
      pass2 += "null";
      j += 9;
      continue;
    }
    if (/^NaN\b/.test(rest)) {
      pass2 += "null";
      j += 3;
      continue;
    }

    // Quote unquoted keys: e.g. identifier followed by ":"
    const keyMatch = rest.match(/^([a-zA-Z0-9_$@#.-]+)\s*:/);
    if (keyMatch) {
      pass2 += '"' + keyMatch[1] + '":';
      j += keyMatch[0].length;
      continue;
    }

    pass2 += pass1[j];
    j++;
  }

  // 5. Third pass: Insert missing commas between lines
  let pass3 = "";
  const lines = pass2.split("\n");
  for (let l = 0; l < lines.length; l++) {
    let line = lines[l];
    const trimmed = line.trim();

    if (l < lines.length - 1 && trimmed.length > 0) {
      const endsWithValue =
        !trimmed.endsWith(",") &&
        !trimmed.endsWith("{") &&
        !trimmed.endsWith("[") &&
        !trimmed.endsWith(":") &&
        (trimmed.endsWith('"') ||
          /\b(true|false|null|\d+)\b$/.test(trimmed) ||
          trimmed.endsWith("}") ||
          trimmed.endsWith("]"));

      if (endsWithValue) {
        let nextLine = "";
        for (let m = l + 1; m < lines.length; m++) {
          if (lines[m].trim().length > 0) {
            nextLine = lines[m].trim();
            break;
          }
        }
        if (
          nextLine &&
          !nextLine.startsWith("}") &&
          !nextLine.startsWith("]") &&
          !nextLine.startsWith(",") &&
          (nextLine.startsWith('"') ||
            /^[a-zA-Z0-9_$]/.test(nextLine) ||
            nextLine.startsWith("{") ||
            nextLine.startsWith("["))
        ) {
          line += ",";
        }
      }
    }
    pass3 += (l > 0 ? "\n" : "") + line;
  }

  // 6. Fourth pass: Remove trailing and duplicate commas (outside strings)
  let pass4 = "";
  let k = 0;
  const p3Len = pass3.length;
  while (k < p3Len) {
    if (pass3[k] === '"') {
      pass4 += '"';
      k++;
      while (k < p3Len) {
        const c = pass3[k];
        if (c === "\\") {
          pass4 += c;
          k++;
          if (k < p3Len) {
            pass4 += pass3[k];
            k++;
          }
        } else if (c === '"') {
          pass4 += '"';
          k++;
          break;
        } else {
          pass4 += c;
          k++;
        }
      }
      continue;
    }

    if (pass3[k] === ",") {
      let nextIdx = k + 1;
      while (nextIdx < p3Len && /\s/.test(pass3[nextIdx])) {
        nextIdx++;
      }
      if (
        nextIdx < p3Len &&
        (pass3[nextIdx] === "}" || pass3[nextIdx] === "]" || pass3[nextIdx] === ",")
      ) {
        k++;
        continue;
      }
    }

    pass4 += pass3[k];
    k++;
  }

  // 7. Fifth pass: Balance unclosed brackets and braces
  let balanced = "";
  const bracketStack: string[] = [];
  let n = 0;
  const p4Len = pass4.length;

  while (n < p4Len) {
    const c = pass4[n];
    if (c === '"') {
      balanced += '"';
      n++;
      while (n < p4Len) {
        const sc = pass4[n];
        if (sc === "\\") {
          balanced += sc;
          n++;
          if (n < p4Len) {
            balanced += pass4[n];
            n++;
          }
        } else if (sc === '"') {
          balanced += '"';
          n++;
          break;
        } else {
          balanced += sc;
          n++;
        }
      }
      continue;
    }

    if (c === "{") {
      bracketStack.push("}");
      balanced += "{";
    } else if (c === "[") {
      bracketStack.push("]");
      balanced += "[";
    } else if (c === "}" || c === "]") {
      const matchIdx = bracketStack.lastIndexOf(c);
      if (matchIdx !== -1) {
        while (bracketStack.length > matchIdx + 1) {
          const innerMissing = bracketStack.pop();
          balanced += innerMissing + " ";
        }
        bracketStack.pop();
        balanced += c;
      } else {
        // Extra closing bracket: omit
      }
    } else {
      balanced += c;
    }
    n++;
  }

  // Append any remaining unclosed brackets in reverse stack order
  while (bracketStack.length > 0) {
    const missing = bracketStack.pop();
    balanced += "\n" + missing;
  }

  // 8. Sixth pass: Attempt parsing; if unquoted string values remain, quote them
  try {
    const parsed = JSON.parse(balanced);
    return JSON.stringify(parsed, null, 2);
  } catch {
    // Attempt quoting unquoted word values (e.g. { name: John })
    const valueRepaired = balanced.replace(
      /:\s*([a-zA-Z_$][a-zA-Z0-9_$]*)\s*(?=[,\}\]])/g,
      (match, word) => {
        if (word === "true" || word === "false" || word === "null") {
          return match;
        }
        return `: "${word}"`;
      }
    );

    const parsed = JSON.parse(valueRepaired);
    return JSON.stringify(parsed, null, 2);
  }
}
