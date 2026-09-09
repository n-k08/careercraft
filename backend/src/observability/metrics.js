import client from "prom-client";

client.collectDefaultMetrics({ prefix: "careercraft_" });

export const httpRequestDuration = new client.Histogram({
  name: "careercraft_http_request_duration_seconds",
  help: "HTTP request duration in seconds",
  labelNames: ["method", "route", "status_code"],
  buckets: [0.05, 0.1, 0.25, 0.5, 1, 2, 5]
});

export const metricsRegistry = client.register;
