export type ThemeMode = 'dark' | 'light';

export type EditorLayoutMode =
  | 'split-horizontal'
  | 'split-vertical'
  | 'single-input'
  | 'single-output';

export type MainViewTab =
  | 'formatter'
  | 'validator'
  | 'viewer'
  | 'converters'
  | 'statistics';

export type IndentOption = '2-spaces' | '3-spaces' | '4-spaces' | 'tabs' | 'compact';

export interface BracketColorPalette {
  id: string;
  name: string;
  colors: string[];
}

export interface BracketColorizationConfig {
  enabled: boolean;
  showGuides: boolean;
  highlightActiveGuide: boolean;
  mode: 'nesting' | 'bracketType';
  bracketTypes: {
    curly: boolean;
    square: boolean;
    parentheses: boolean;
  };
  paletteId: string;
  customColors: string[];
}

export interface EditorSettings {
  theme: ThemeMode;
  fontSize: number;
  fontFamily: string;
  tabSize: number;
  indentType: 'spaces' | 'tabs';
  indentSpaces: number;
  wordWrap: 'on' | 'off';
  lineNumbers: 'on' | 'off' | 'relative';
  minimap: boolean;
  codeFolding: boolean;
  autoFormat: boolean;
  autoValidate: boolean;
  autoSave: boolean;
  layout: EditorLayoutMode;
  bracketColorization: BracketColorizationConfig;
}

export interface CursorPosition {
  lineNumber: number;
  column: number;
}

