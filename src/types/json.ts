export interface JsonValidationError {
  line: number;
  column: number;
  message: string;
  offset: number;
  length?: number;
  snippet?: string;
}

export interface JsonStatistics {
  objectsCount: number;
  arraysCount: number;
  keysCount: number;
  valuesCount: number;
  maxDepth: number;
  characterCount: number;
  lineCount: number;
  byteSize: number;
  minifiedByteSize: number;
  compressionRatio: number; // percentage saved by minifying
}

export type JsonValueType =
  | 'string'
  | 'number'
  | 'boolean'
  | 'null'
  | 'object'
  | 'array';

export interface JsonTreeNodeData {
  id: string;
  key: string | number;
  path: (string | number)[];
  pathString: string;
  value: unknown;
  type: JsonValueType;
  childrenCount?: number;
  startLine?: number;
  startColumn?: number;
  endLine?: number;
  endColumn?: number;
}

