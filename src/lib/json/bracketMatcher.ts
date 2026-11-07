import type { BracketColorPalette } from "@/types/editor";

export const PREDEFINED_PALETTES: BracketColorPalette[] = [
  {
    id: "vscode-default",
    name: "VS Code Classic",
    colors: [
      "#ffd700", // Gold / Yellow
      "#da70d6", // Orchid / Magenta
      "#179fff", // Sky Blue
      "#00bc8c", // Teal
      "#ff9900", // Amber
      "#ff6b6b", // Coral
    ],
  },
  {
    id: "vibrant-modern",
    name: "Modern Vibrant",
    colors: [
      "#38bdf8", // Sky Blue
      "#a855f7", // Violet
      "#f59e0b", // Amber
      "#10b981", // Emerald
      "#ec4899", // Pink
      "#6366f1", // Indigo
    ],
  },
  {
    id: "neon-cyberpunk",
    name: "Neon Cyberpunk",
    colors: [
      "#00f5d4", // Neon Mint
      "#7b2cbf", // Deep Neon Violet
      "#fee440", // Laser Yellow
      "#f72585", // Neon Magenta
      "#4cc9f0", // Cyan
      "#b5179e", // Purple
    ],
  },
  {
    id: "pastel-soft",
    name: "Pastel Elegance",
    colors: [
      "#7dd3fc", // Pastel Sky
      "#c084fc", // Pastel Purple
      "#fde047", // Pastel Yellow
      "#86efac", // Pastel Green
      "#f472b6", // Pastel Rose
      "#fdba74", // Pastel Orange
    ],
  },
  {
    id: "high-contrast",
    name: "High Contrast",
    colors: [
      "#ffffff", // Crisp White
      "#f43f5e", // Bright Red
      "#22c55e", // Bright Green
      "#eab308", // Bright Yellow
      "#06b6d4", // Bright Cyan
      "#d946ef", // Bright Fuchsia
    ],
  },
];

export interface BracketToken {
  char: "{" | "}" | "[" | "]" | "(" | ")";
  type: "curly" | "square" | "parenthesis";
  isOpen: boolean;
  offset: number;
  line: number;
  column: number;
  level: number;
  matchedWith?: BracketToken;
  isUnmatched?: boolean;
}

export interface BracketMatchResult {
  pairs: Array<{
    open: BracketToken;
    close: BracketToken;
    level: number;
  }>;
  unmatched: BracketToken[];
  allTokens: BracketToken[];
}

export interface EnclosingScope {
  open: BracketToken;
  close: BracketToken;
  level: number;
  snippet?: string;
}

/**
 * Robust JSON Bracket Scanner & Matcher
 * Handles:
 * - Nested objects and arrays
 * - Disregards brackets inside JSON strings
 * - Handles escaped quotes (\") and escaped backslashes (\\)
 * - Detects unmatched opening brackets and unmatched closing brackets
 * - Assigns exact 1-based nesting level with intelligent cycling
 */
export function scanAndMatchBrackets(
  text: string,
  options: {
    curly?: boolean;
    square?: boolean;
    parentheses?: boolean;
  } = { curly: true, square: true, parentheses: true }
): BracketMatchResult {
  const checkCurly = options.curly ?? true;
  const checkSquare = options.square ?? true;
  const checkParens = options.parentheses ?? true;

  const stack: BracketToken[] = [];
  const pairs: Array<{ open: BracketToken; close: BracketToken; level: number }> = [];
  const unmatched: BracketToken[] = [];
  const allTokens: BracketToken[] = [];

  let inString = false;
  let stringDelimiter: '"' | "'" | null = null;
  let isEscaped = false;
  let line = 1;
  let column = 1;

  const len = text.length;

  for (let i = 0; i < len; i++) {
    const ch = text[i];

    if (ch === "\n") {
      line++;
      column = 1;
      isEscaped = false;
      continue;
    }

    if (inString) {
      if (isEscaped) {
        isEscaped = false;
      } else if (ch === "\\") {
        isEscaped = true;
      } else if (ch === stringDelimiter) {
        inString = false;
        stringDelimiter = null;
      }
      column++;
      continue;
    }

    // Outside string
    if (ch === '"' || ch === "'") {
      inString = true;
      stringDelimiter = ch;
      isEscaped = false;
      column++;
      continue;
    }

    let token: BracketToken | null = null;

    if (checkCurly && (ch === "{" || ch === "}")) {
      token = {
        char: ch,
        type: "curly",
        isOpen: ch === "{",
        offset: i,
        line,
        column,
        level: 1,
      };
    } else if (checkSquare && (ch === "[" || ch === "]")) {
      token = {
        char: ch,
        type: "square",
        isOpen: ch === "[",
        offset: i,
        line,
        column,
        level: 1,
      };
    } else if (checkParens && (ch === "(" || ch === ")")) {
      token = {
        char: ch,
        type: "parenthesis",
        isOpen: ch === "(",
        offset: i,
        line,
        column,
        level: 1,
      };
    }

    if (token) {
      if (token.isOpen) {
        // Level is current stack depth + 1
        token.level = stack.length + 1;
        stack.push(token);
        allTokens.push(token);
      } else {
        // Closing bracket: check against top of stack
        const expectedType = token.type;
        const top = stack.length > 0 ? stack[stack.length - 1] : null;

        if (top && top.type === expectedType) {
          // Found matching pair!
          const openToken = stack.pop()!;
          token.level = openToken.level;
          token.matchedWith = openToken;
          openToken.matchedWith = token;
          pairs.push({
            open: openToken,
            close: token,
            level: openToken.level,
          });
          allTokens.push(token);
        } else {
          // Unmatched closing bracket
          token.isUnmatched = true;
          token.level = stack.length + 1;
          unmatched.push(token);
          allTokens.push(token);
        }
      }
    }

    column++;
  }

  // Any remaining in stack are unmatched opening brackets
  while (stack.length > 0) {
    const unclosed = stack.pop()!;
    unclosed.isUnmatched = true;
    unmatched.push(unclosed);
  }

  return { pairs, unmatched, allTokens };
}

/**
 * Given a cursor line/column or offset, find bracket at cursor or enclosing bracket scope
 */
export function findBracketAtPosition(
  allTokens: BracketToken[],
  line: number,
  column: number
): BracketToken | null {
  for (const token of allTokens) {
    if (token.line === line && (token.column === column || token.column === column - 1)) {
      return token;
    }
  }
  return null;
}

/**
 * Find innermost enclosing bracket scope around cursor offset
 */
export function findEnclosingScope(
  pairs: Array<{ open: BracketToken; close: BracketToken; level: number }>,
  offset: number
): EnclosingScope | null {
  let innermost: { open: BracketToken; close: BracketToken; level: number } | null = null;
  let smallestSpan = Infinity;

  for (const pair of pairs) {
    if (pair.open.offset <= offset && pair.close.offset >= offset) {
      const span = pair.close.offset - pair.open.offset;
      if (span < smallestSpan) {
        smallestSpan = span;
        innermost = pair;
      }
    }
  }

  if (innermost) {
    return {
      open: innermost.open,
      close: innermost.close,
      level: innermost.level,
    };
  }

  return null;
}
