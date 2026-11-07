import type { JsonValidationError } from "@/types/json";
import { parseTree, printParseErrorCode, type ParseError } from "jsonc-parser";

export interface ValidationResult {
  isValid: boolean;
  error: JsonValidationError | null;
  hint?: string;
}

/**
 * Validates JSON and calculates line, column, offset, and contextual snippet
 */
export function validateJson(rawText: string): ValidationResult {
  const trimmed = rawText.trim();
  if (!trimmed) {
    return {
      isValid: true,
      error: null,
    };
  }

  try {
    JSON.parse(rawText);
    return {
      isValid: true,
      error: null,
    };
  } catch (nativeErr: unknown) {
    const errorMsg = nativeErr instanceof Error ? nativeErr.message : "Invalid JSON syntax";
    const error = extractErrorDetails(rawText, errorMsg);
    const hint = detectCommonJsonIssues(rawText, error);

    return {
      isValid: false,
      error,
      hint,
    };
  }
}

function extractErrorDetails(text: string, message: string): JsonValidationError {
  let line = 1;
  let column = 1;
  let offset = 0;

  // Try extracting line/column or position from native error message
  // E.g.: "at line 3 column 5" or "position 124"
  const lineColMatch = message.match(/line (\d+) column (\d+)/i);
  const posMatch = message.match(/position (\d+)/i);

  if (lineColMatch) {
    line = parseInt(lineColMatch[1], 10);
    column = parseInt(lineColMatch[2], 10);
    // calculate offset
    offset = getOffsetFromLineCol(text, line, column);
  } else if (posMatch) {
    offset = parseInt(posMatch[1], 10);
    const pos = getLineColFromOffset(text, offset);
    line = pos.line;
    column = pos.column;
  } else {
    // Fallback: use jsonc-parser error reporting
    const errors: ParseError[] = [];
    parseTree(text, errors);
    if (errors.length > 0) {
      offset = errors[0].offset;
      const pos = getLineColFromOffset(text, offset);
      line = pos.line;
      column = pos.column;
      message = printParseErrorCode(errors[0].error);
    }
  }

  // Get code snippet around error
  const lines = text.split("\n");
  const errorLine = lines[line - 1] || "";
  const snippet = errorLine.trim().slice(0, 80);

  return {
    line,
    column,
    offset,
    message: cleanErrorMessage(message),
    snippet,
  };
}

function cleanErrorMessage(msg: string): string {
  return msg
    .replace(/^JSON\.parse:\s*/i, "")
    .replace(/^Unexpected token\s*/i, "Unexpected token ")
    .replace(/in JSON at position \d+/i, "")
    .trim();
}

function getLineColFromOffset(text: string, offset: number): { line: number; column: number } {
  let line = 1;
  let column = 1;
  const safeOffset = Math.min(offset, text.length);

  for (let i = 0; i < safeOffset; i++) {
    if (text[i] === "\n") {
      line++;
      column = 1;
    } else {
      column++;
    }
  }

  return { line, column };
}

function getOffsetFromLineCol(text: string, line: number, column: number): number {
  const lines = text.split("\n");
  let offset = 0;

  for (let i = 0; i < line - 1 && i < lines.length; i++) {
    offset += lines[i].length + 1; // +1 for \n
  }

  return offset + Math.max(0, column - 1);
}

function detectCommonJsonIssues(text: string, error: JsonValidationError): string | undefined {
  const windowStart = Math.max(0, error.offset - 40);
  const windowEnd = Math.min(text.length, error.offset + 40);
  const slice = text.slice(windowStart, windowEnd);

  // 1. Trailing comma check around error offset
  const beforeError = text.slice(Math.max(0, error.offset - 20), error.offset).trim();
  if (beforeError.endsWith(",") || /,\s*$/.test(beforeError)) {
    return "Trailing comma detected before a closing bracket or brace. Trailing commas are invalid in JSON.";
  }
  if (/,\s*([}\]])/.test(slice) || /,\s*([}\]])/.test(text.slice(0, error.offset + 5))) {
    return "Trailing comma detected before a closing bracket or brace. Trailing commas are invalid in JSON.";
  }

  // 2. Single quotes check near error offset
  if (error.snippet?.includes("'") || slice.includes("'")) {
    if (
      /'\s*:/.test(slice) ||
      /:\s*'/.test(slice) ||
      /^\s*'/.test(slice) ||
      /,\s*'/.test(slice) ||
      /\[\s*'/.test(slice) ||
      /{\s*'/.test(slice) ||
      error.message.includes("Unexpected token '")
    ) {
      return "Check for single quotes. Standard JSON requires double quotes for keys and strings.";
    }
  }

  // 3. Unquoted key check
  if (
    /([{,]\s*)([a-zA-Z0-9_$-]+)\s*:/.test(slice) ||
    error.message.includes("PropertyNameExpected")
  ) {
    return "Unquoted key detected. JSON keys must be wrapped in double quotes.";
  }

  // 4. Comments check
  if (slice.includes("//") || slice.includes("/*")) {
    const httpIdx = slice.indexOf("://");
    const commentIdx = slice.indexOf("//");
    if (commentIdx !== -1 && (httpIdx === -1 || commentIdx !== httpIdx + 1)) {
      return "Comments detected. Standard JSON does not support JavaScript comments.";
    }
    if (slice.includes("/*")) {
      return "Comments detected. Standard JSON does not support JavaScript comments.";
    }
  }

  return undefined;
}
