type LogLevel = 'info' | 'warn' | 'error';

const SENSITIVE_KEY_PATTERN = /password|token|secret|apikey|api_key|authorization|cookie/i;

function sanitizeLogMeta(
  metadata?: Readonly<Record<string, unknown>>,
): Record<string, unknown> | undefined {
  if (metadata === undefined) {
    return undefined;
  }

  const sanitizedEntries: Record<string, unknown> = {};
  for (const [entryKey, entryValue] of Object.entries(metadata)) {
    sanitizedEntries[entryKey] = SENSITIVE_KEY_PATTERN.test(entryKey) ? '[REDACTED]' : entryValue;
  }
  return sanitizedEntries;
}

function writeLogLine(
  level: LogLevel,
  message: string,
  metadata?: Readonly<Record<string, unknown>>,
): void {
  const logPayload = {
    timestamp: new Date().toISOString(),
    level,
    message,
    ...(metadata !== undefined ? { meta: sanitizeLogMeta(metadata) } : {}),
  };

  const serializedLine = `${JSON.stringify(logPayload)}\n`;
  if (level === 'error') {
    process.stderr.write(serializedLine);
    return;
  }
  process.stdout.write(serializedLine);
}

export const logger = {
  info(message: string, metadata?: Readonly<Record<string, unknown>>): void {
    writeLogLine('info', message, metadata);
  },
  warn(message: string, metadata?: Readonly<Record<string, unknown>>): void {
    writeLogLine('warn', message, metadata);
  },
  error(message: string, metadata?: Readonly<Record<string, unknown>>): void {
    writeLogLine('error', message, metadata);
  },
};
