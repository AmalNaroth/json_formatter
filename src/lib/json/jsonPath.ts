import { getLocation, findNodeAtOffset, parseTree } from "jsonc-parser";
import type { Node as JsoncNode } from "jsonc-parser";

export interface JsonPathSegment {
  key: string | number;
  formatted: string;
  isIndex: boolean;
}

export interface JsonPathInfo {
  path: (string | number)[];
  dotPath: string;
  jsonPathQuery: string;
  segments: JsonPathSegment[];
  nodeType?: string;
  nodeOffset?: number;
  nodeLength?: number;
}

/**
 * Given JSON text and character offset (or line/col), calculates the exact JSON Path
 */
export function getJsonPathAtOffset(text: string, offset: number): JsonPathInfo {
  if (!text || offset < 0 || offset > text.length) {
    return {
      path: [],
      dotPath: "root",
      jsonPathQuery: "$",
      segments: [{ key: "root", formatted: "root", isIndex: false }],
    };
  }

  const location = getLocation(text, offset);
  const rawPath = location.path;

  if (rawPath.length === 0) {
    return {
      path: [],
      dotPath: "root",
      jsonPathQuery: "$",
      segments: [{ key: "root", formatted: "root", isIndex: false }],
    };
  }

  const segments: JsonPathSegment[] = [];
  let dotPath = "";
  let jsonPathQuery = "$";

  for (let i = 0; i < rawPath.length; i++) {
    const item = rawPath[i];
    const isIndex = typeof item === "number";

    segments.push({
      key: item,
      formatted: isIndex ? `[${item}]` : String(item),
      isIndex,
    });

    if (isIndex) {
      dotPath += `[${item}]`;
      jsonPathQuery += `[${item}]`;
    } else {
      dotPath += dotPath ? `.${item}` : `${item}`;
      jsonPathQuery += `.${item}`;
    }
  }

  // Find node details if possible
  const root = parseTree(text);
  let nodeType: string | undefined;
  let nodeOffset: number | undefined;
  let nodeLength: number | undefined;

  if (root) {
    const node = findNodeAtOffset(root, offset);
    if (node) {
      nodeType = node.type;
      nodeOffset = node.offset;
      nodeLength = node.length;
    }
  }

  return {
    path: rawPath,
    dotPath: dotPath || "root",
    jsonPathQuery,
    segments,
    nodeType,
    nodeOffset,
    nodeLength,
  };
}

/**
 * Given text and a line/column, compute character offset
 */
export function offsetFromLineAndCol(text: string, lineNumber: number, column: number): number {
  const lines = text.split("\n");
  let offset = 0;
  for (let i = 0; i < lineNumber - 1 && i < lines.length; i++) {
    offset += lines[i].length + 1; // +1 for '\n'
  }
  return Math.min(text.length, offset + Math.max(0, column - 1));
}

/**
 * Find line and column for a given JSON path in the text
 */
export function findPositionForPath(
  text: string,
  targetPath: (string | number)[]
): { line: number; column: number; offset: number } | null {
  const root = parseTree(text);
  if (!root) return null;

  let currentNode: JsoncNode | undefined = root;

  for (const segment of targetPath) {
    if (!currentNode || !currentNode.children) return null;

    if (typeof segment === "number") {
      // Array index
      currentNode = currentNode.children[segment];
    } else {
      // Object property
      const propNode: JsoncNode | undefined = currentNode.children.find((child) => {
        if (child.type === "property" && child.children && child.children.length > 0) {
          return child.children[0].value === segment;
        }
        return false;
      });

      if (propNode && propNode.children && propNode.children.length > 1) {
        currentNode = propNode.children[1]; // the value node
      } else if (propNode && propNode.children && propNode.children.length > 0) {
        currentNode = propNode.children[0]; // fallback to key node
      } else {
        currentNode = undefined;
      }
    }
  }

  if (currentNode) {
    const offset = currentNode.offset;
    const lines = text.slice(0, offset).split("\n");
    return {
      line: lines.length,
      column: lines[lines.length - 1].length + 1,
      offset,
    };
  }

  return null;
}
