import client from "./client";

export async function fetchAnalyticsSummary() {
  const { data } = await client.get("/analytics/summary");
  return data;
}
