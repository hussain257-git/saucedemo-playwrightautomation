/**
 * Structured Logger for Playwright Test Execution
 * Provides timestamped, leveled log outputs for debugging and test reporting.
 */
export enum LogLevel {
  INFO = 'INFO',
  WARN = 'WARN',
  ERROR = 'ERROR',
  STEP = 'STEP',
}

export class Logger {
  private readonly context: string;
  private readonly messages: string[] = [];

  constructor(context: string = 'Test') {
    this.context = context;
  }

  private formatMessage(level: LogLevel, message: string): string {
    const timestamp = new Date().toISOString();
    const formatted = `[${timestamp}] [${level}] [${this.context}]: ${message}`;
    this.messages.push(formatted);
    return formatted;
  }

  toText(): string {
    return this.messages.join('\n');
  }

  info(message: string): void {
    console.log(this.formatMessage(LogLevel.INFO, message));
  }

  warn(message: string): void {
    console.warn(this.formatMessage(LogLevel.WARN, message));
  }

  error(message: string, error?: unknown): void {
    console.error(this.formatMessage(LogLevel.ERROR, message));
    if (error) {
      console.error(error);
    }
  }

  step(stepNumber: number, description: string): void {
    console.log(this.formatMessage(LogLevel.STEP, `Step ${stepNumber}: ${description}`));
  }
}

export const logger = new Logger('Global');
