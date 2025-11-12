/**
 * ═══════════════════════════════════════════════════════════════════════════
 * Frontend Logger Utility for Loki + Grafana Monitoring
 * ═══════════════════════════════════════════════════════════════════════════
 *
 * Comprehensive structured logging utility for frontend monitoring.
 * Ships logs to Loki for visualization in Grafana.
 *
 * Features:
 * - Multi-level logging (debug, info, warn, error)
 * - Automatic error and promise rejection handling
 * - System and browser metadata collection
 * - Session-based tracking
 * - Network status monitoring
 * - Grafana-optimized JSON format with "level" field
 *
 * @version 2.1.0
 */

// ═══════════════════════════════════════════════════════════════════════════
// TYPE DEFINITIONS
// ═══════════════════════════════════════════════════════════════════════════

interface SystemInfo {
  ram: string;
  cpu: string;
  browser: string;
  platform: string;
  language: string;
  userAgent: string;
}

interface LogDetails {
  [key: string]: unknown;
}

type LogLevel = 'debug' | 'info' | 'warn' | 'error';

interface LokiStream {
  stream: {
    app: string;
    level: LogLevel;
    environment: string;
    session_id: string;
  };
  values: [string, string][];
}

interface LokiPayload {
  streams: LokiStream[];
}

// ═══════════════════════════════════════════════════════════════════════════
// CONFIGURATION
// ═══════════════════════════════════════════════════════════════════════════

const CONFIG = {
  APP_NAME: 'administration-dashboard-frontend',
  ENVIRONMENT: import.meta.env.MODE || 'development',
  LOKI_URL: import.meta.env.VITE_LOKI_URL || 'http://localhost:3100',
  SESSION_ID: crypto.randomUUID(),
  IS_DEV: import.meta.env.DEV,
} as const;

// ═══════════════════════════════════════════════════════════════════════════
// SYSTEM INFORMATION COLLECTOR
// ═══════════════════════════════════════════════════════════════════════════

/**
 * Collects comprehensive system and browser information for debugging.
 */
function collectSystemInfo(): SystemInfo {
  const userAgentData = (navigator as any).userAgentData;
  const deviceMemory = (navigator as { deviceMemory?: number }).deviceMemory;

  return {
    ram: deviceMemory ? `${deviceMemory} GB` : 'unknown',
    cpu: `${navigator.hardwareConcurrency || 'unknown'} cores`,
    browser:
      userAgentData?.brands?.map((b: any) => b.brand).join(', ') ||
      navigator.userAgent,
    // eslint-disable-next-line deprecation/deprecation
    platform: userAgentData?.platform ?? (navigator as any).platform ?? 'unknown',
    language: navigator.language,
    userAgent: navigator.userAgent,
  };
}

// ═══════════════════════════════════════════════════════════════════════════
// LOKI TRANSPORT
// ═══════════════════════════════════════════════════════════════════════════

/**
 * Sends log entry to Loki server for ingestion.
 * JSON structure includes `level` field for Grafana filtering and queries.
 */
async function pushLogToLoki(
  level: LogLevel,
  message: string,
  details?: LogDetails
): Promise<void> {
  const systemInfo = collectSystemInfo();

  const logPayload: LokiPayload = {
    streams: [
      {
        stream: {
          app: CONFIG.APP_NAME,
          level,
          environment: CONFIG.ENVIRONMENT,
          session_id: CONFIG.SESSION_ID,
        },
        values: [
          [
            `${Date.now() * 1e6}`, // Nanosecond precision timestamp
            JSON.stringify(
              {
                level,
                message,
                timestamp: new Date().toISOString(),
                url: getWindowUrl(),
                ...systemInfo,
                ...details,
              },
              null,
              0
            ),
          ],
        ],
      },
    ],
  };

  try {
    await fetch(`${CONFIG.LOKI_URL}/loki/api/v1/push`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(logPayload),
      keepalive: true, // ensures logs send even on page unload
    });
  } catch (error) {
    if (CONFIG.IS_DEV) {
      console.warn('⚠️ Failed to send log to Loki:', error);
    }
  }
}

function getWindowUrl(): string {
  return typeof globalThis.window === 'object'
    ? globalThis.window.location.href
    : 'unknown';
}

// ═══════════════════════════════════════════════════════════════════════════
// LOGGER CLASS
// ═══════════════════════════════════════════════════════════════════════════

class Logger {
  info(message: string, details?: LogDetails): void {
    console.info(`ℹ️ [INFO] ${message}`, details || '');
    void pushLogToLoki('info', message, details);
  }

  warn(message: string, details?: LogDetails): void {
    console.warn(`⚠️ [WARN] ${message}`, details || '');
    void pushLogToLoki('warn', message, details);
  }

  error(message: string, error?: unknown, details?: LogDetails): void {
    let err: Error;
    if (error instanceof Error) {
      err = error;
    } else if (typeof error === 'string') {
      err = new Error(error);
    } else {
      err = new Error(JSON.stringify(error ?? 'Unknown error'));
    }

    const errorDetails: LogDetails = {
      error_message: err.message,
      error_name: err.name,
      stack_trace: err.stack,
      ...details,
    };

    console.error(`❌ [ERROR] ${message}`, err);
    void pushLogToLoki('error', message, errorDetails);
  }

  debug(message: string, details?: LogDetails): void {
    if (CONFIG.IS_DEV) {
      console.debug(`🔍 [DEBUG] ${message}`, details || '');
      void pushLogToLoki('debug', message, details);
    }
  }
}

// ═══════════════════════════════════════════════════════════════════════════
// SINGLETON EXPORT
// ═══════════════════════════════════════════════════════════════════════════

export const logger = new Logger();

// ═══════════════════════════════════════════════════════════════════════════
// GLOBAL EVENT LISTENERS (Browser Only)
// ═══════════════════════════════════════════════════════════════════════════

if (typeof globalThis.window === 'object') {
  (globalThis.window as { logger?: Logger }).logger = logger;

  // ─ Unhandled JavaScript Errors
  globalThis.window.addEventListener('error', (event: ErrorEvent) => {
    logger.error('Unhandled JavaScript Error', event.error, {
      filename: event.filename,
      lineno: event.lineno,
      colno: event.colno,
      type: 'javascript_error',
    });
  });

  // ─ Unhandled Promise Rejections
  globalThis.window.addEventListener(
    'unhandledrejection',
    (event: PromiseRejectionEvent) => {
      logger.error('Unhandled Promise Rejection', event.reason, {
        type: 'promise_rejection',
        promise_type: event.promise?.constructor?.name || 'Promise',
      });
    }
  );

  // ─ Page Load Event
  const logPageLoad = (): void => {
    const navEntry = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming | undefined;

    logger.info('Page loaded', {
      url: globalThis.window.location.href,
      referrer: document.referrer || 'none',
      viewport: `${globalThis.window.innerWidth}x${globalThis.window.innerHeight}`,
      performance: {
        loadTime: performance.now(),
        navigationType: navEntry?.type ?? 'unknown',
      },
    });
  };

  if (document.readyState === 'complete') {
    logPageLoad();
  } else {
    globalThis.window.addEventListener('load', logPageLoad);
  }

  // ─ Network Status Monitoring
  globalThis.window.addEventListener('offline', () => {
    logger.warn('Network offline', {
      timestamp: new Date().toISOString(),
      connection: navigator.onLine,
    });
  });

  globalThis.window.addEventListener('online', () => {
    logger.info('Network online', {
      timestamp: new Date().toISOString(),
      connection: navigator.onLine,
    });
  });

  // ─ Optional: Page Visibility Tracking (disabled by default for SonarLint cleanliness)
  // document.addEventListener('visibilitychange', () => {
  //   const visibility = document.visibilityState;
  //   logger.debug(`Tab ${visibility === 'hidden' ? 'hidden' : 'visible'}`, {
  //     visibility,
  //   });
  // });
}
