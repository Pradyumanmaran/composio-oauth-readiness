import type { DirectoryEntry, Guide } from "./types";

async function request<T>(url: string, options?: RequestInit): Promise<T> {
  const response = await fetch(url, { ...options, headers: { "Content-Type": "application/json", ...options?.headers } });
  const raw = await response.text();
  let body: { error?: string } & T;
  try { body = JSON.parse(raw) as { error?: string } & T; }
  catch { throw new Error(`The guide service returned an unreadable response (HTTP ${response.status}). Please retry.`); }
  if (!response.ok) throw new Error(body.error || "Something went wrong. Please try again.");
  return body as T;
}
export const getGuides = (query = "") => request<Guide[]>(`/api/apps?q=${encodeURIComponent(query)}`);
export const getGuide = (id: string) => request<Guide>(`/api/guides/${encodeURIComponent(id)}`);
export const searchDirectory = (query: string) => request<DirectoryEntry[]>(`/api/directory?q=${encodeURIComponent(query)}`);
export const researchApp = (app: string, purpose: string, audience: string) => request<Guide>("/api/research", { method: "POST", body: JSON.stringify({ app, purpose, audience }) });
