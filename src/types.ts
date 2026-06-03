export type ActiveScreen = 'normal' | 'secret-override' | 'secret-matrix' | 'secret-spy';

export interface CalculatorState {
  displayValue: string;
  previousValue: string | null;
  operation: string | null;
  isNewInput: boolean;
  history: string[];
}

export interface TerminalLine {
  text: string;
  type: 'system' | 'success' | 'warning' | 'error' | 'input' | 'classified';
  timestamp: string;
}

export interface SecretFile {
  name: string;
  title: string;
  content: string;
  clearanceLevel: string;
}
