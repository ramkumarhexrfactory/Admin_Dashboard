// backend/src/metrics.ts
import client from 'prom-client';

const register = new client.Registry();

// Collect default metrics
client.collectDefaultMetrics({ register });

// === Histogram for HTTP request duration ===
export const httpRequestDuration = new client.Histogram({
  name: 'http_request_duration_seconds',
  help: 'Duration of HTTP requests in seconds',
  labelNames: ['method', 'route', 'status_code'],
  buckets: [0.1, 0.3, 0.5, 1, 3, 5],
});
register.registerMetric(httpRequestDuration);

// === Counter: login attempts ===
export const loginAttempts = new client.Counter({
  name: 'login_attempts_total',
  help: 'Total login attempts',
  labelNames: ['status'],
});
register.registerMetric(loginAttempts);

// === Counter: user operations ===
export const userOperations = new client.Counter({
  name: 'user_operations_total',
  help: 'User operations performed (create/delete)',
  labelNames: ['operation', 'role'],
});
register.registerMetric(userOperations);

// === Counter: resource operations ===
export const resourceOperations = new client.Counter({
  name: 'resource_operations_total',
  help: 'Resource create/delete operations',
  labelNames: ['operation', 'type'],
});
register.registerMetric(resourceOperations);

// === Counter: feedback operations ===
export const feedbackOperations = new client.Counter({
  name: 'feedback_operations_total',
  help: 'Feedback submitted or deleted',
  labelNames: ['operation'],
});
register.registerMetric(feedbackOperations);

// Export register (for /metrics endpoint)
export { register };
