const API_URL = import.meta.env.VITE_API_URL || "http://127.0.0.1:8000";

let apiKey = "";

export function setApiKey(key) {
  apiKey = key.trim();
}

export function hasApiKey() {
  return Boolean(apiKey);
}

export function clearApiKey() {
  apiKey = "";
}

export async function fetchAPI(endpoint) {
  const response = await fetch(`${API_URL}${endpoint}`, {
    method: "GET",
    headers: {
      Accept: "application/json",
      ...(apiKey ? { "X-API-Key": apiKey } : {}),
    },
  });

  const data = await response.json().catch(() => null);

  if (!response.ok) {
    throw new Error(
      data?.message || data?.detail || `Request failed: ${response.status}`,
    );
  }

  return data;
}

export const api = {
  health: () => fetchAPI("/health"),

  getS3: () => fetchAPI("/api/inventory/s3"),

  getEC2: () => fetchAPI("/api/inventory/ec2"),

  getEBS: () => fetchAPI("/api/inventory/ebs"),

  getMonthlyCost: () => fetchAPI("/api/cost/monthly"),

  getServiceCosts: () => fetchAPI("/api/cost/services"),

  getCostHistory: () => fetchAPI("/api/cost/history"),

  getMetrics: () => fetchAPI("/api/metrics/ec2"),

  getRecommendations: () => fetchAPI("/api/recommendations"),
};
