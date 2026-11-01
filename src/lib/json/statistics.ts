import type { JsonStatistics } from "@/types/json";

export function computeJsonStatistics(rawJson: string): JsonStatistics | null {
  if (!rawJson.trim()) return null;

  try {
    const parsed = JSON.parse(rawJson);
    const minified = JSON.stringify(parsed);
    const charCount = rawJson.length;
    const lineCount = rawJson.split("\n").length;
    const byteSize = new TextEncoder().encode(rawJson).length;
    const minifiedByteSize = new TextEncoder().encode(minified).length;
    const compressionRatio =
      byteSize > 0 ? Math.max(0, Math.round(((byteSize - minifiedByteSize) / byteSize) * 100)) : 0;

    let objectsCount = 0;
    let arraysCount = 0;
    let keysCount = 0;
    let valuesCount = 0;
    let maxDepth = 0;

    function traverse(node: unknown, currentDepth: number) {
      if (currentDepth > maxDepth) {
        maxDepth = currentDepth;
      }

      if (Array.isArray(node)) {
        arraysCount++;
        for (const item of node) {
          traverse(item, currentDepth + 1);
        }
      } else if (node !== null && typeof node === "object") {
        objectsCount++;
        const record = node as Record<string, unknown>;
        const keys = Object.keys(record);
        keysCount += keys.length;
        for (const key of keys) {
          traverse(record[key], currentDepth + 1);
        }
      } else {
        // Primitive value
        valuesCount++;
      }
    }

    traverse(parsed, 1);

    return {
      objectsCount,
      arraysCount,
      keysCount,
      valuesCount,
      maxDepth,
      characterCount: charCount,
      lineCount,
      byteSize,
      minifiedByteSize,
      compressionRatio,
    };
  } catch {
    return null;
  }
}
