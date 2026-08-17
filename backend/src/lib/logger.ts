type LogContext = Record<string, unknown>;

function writeLog(
  method: 'info' | 'error',
  message: string,
  context?: LogContext
) {
  const serializedContext = context ? ` ${JSON.stringify(context)}` : '';
  const timestamp = new Date().toISOString();

  console[method](`[${timestamp}] ${message}${serializedContext}`);
}

export const logger = {
  info(message: string, context?: LogContext) {
    writeLog('info', message, context);
  },
  error(message: string, context?: LogContext) {
    writeLog('error', message, context);
  }
};
