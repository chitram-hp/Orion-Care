/**
 * Structured logging for the AI pipeline.
 */
const LOG_LEVEL = process.env.AI_LOG_LEVEL || "info";

function ts() {
  return new Date().toISOString();
}

export function createAgentLogger(requestId) {
  const prefix = `[ai:${requestId?.slice(0, 8) || "local"}]`;
  return {
    info: (...args) => console.log(ts(), prefix, ...args),
    warn: (...args) => console.warn(ts(), prefix, ...args),
    error: (...args) => console.error(ts(), prefix, ...args),
    step: (name, data) => {
      if (LOG_LEVEL === "debug" || LOG_LEVEL === "info") {
        console.log(ts(), prefix, `[step:${name}]`, typeof data === "object" ? JSON.stringify(data).slice(0, 500) : data);
      }
    },
  };
}

export function newRequestId() {
  return `req_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;
}
