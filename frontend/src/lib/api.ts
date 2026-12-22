import type {
  DictionarySearchResponse,
  HealthResponse,
  Lang,
  LookupTextResponse,
  RadicalsResponse,
  WordDetailResponse,
  WordOfDayResponse,
} from "@/types/linguamaster";

const SERVER_BACKEND = process.env.BACKEND_URL || "http://127.0.0.1:8765";

function apiUrl(path: string): string {
  // Server Components need an absolute URL; Client Components use Next.js rewrites (/api/*)
  return typeof window === "undefined" ? `${SERVER_BACKEND}${path}` : path;
}

export async function fetchHealth(): Promise<HealthResponse | null> {
  try {
    const res = await fetch(apiUrl("/api/health"), { cache: "no-store" });
    if (!res.ok) return null;
    return (await res.json()) as HealthResponse;
  } catch {
    return null;
  }
}

export async function fetchWordOfDay(lang: Lang): Promise<WordOfDayResponse | null> {
  try {
    const res = await fetch(apiUrl(`/api/word-of-day?lang=${lang}`), { cache: "no-store" });
    if (!res.ok) return null;
    return (await res.json()) as WordOfDayResponse;
  } catch {
    return null;
  }
}

export async function searchDictionary(
  lang: Lang,
  q = "",
  page = 1,
  limit = 24,
  level = ""
): Promise<DictionarySearchResponse> {
  const params = new URLSearchParams({ lang, q, page: String(page), limit: String(limit) });
  if (level) params.set("level", level);
  const res = await fetch(apiUrl(`/api/dictionary?${params.toString()}`), { cache: "no-store" });
  if (!res.ok) throw new Error(`Dictionary error: HTTP ${res.status}`);
  return (await res.json()) as DictionarySearchResponse;
}

export async function fetchWordDetail(lang: Lang, word: string): Promise<WordDetailResponse | null> {
  try {
    const params = new URLSearchParams({ lang, word });
    const res = await fetch(apiUrl(`/api/word-detail?${params.toString()}`), { cache: "no-store" });
    if (!res.ok) return null;
    return (await res.json()) as WordDetailResponse;
  } catch {
    return null;
  }
}

export async function lookupText(lang: Lang, text: string): Promise<LookupTextResponse> {
  const res = await fetch(apiUrl("/api/lookup-text"), {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ lang, text }),
  });
  if (!res.ok) throw new Error(`Lookup error: HTTP ${res.status}`);
  return (await res.json()) as LookupTextResponse;
}

export async function fetchRadicals(radical = ""): Promise<RadicalsResponse> {
  const qs = radical ? `?radical=${encodeURIComponent(radical)}` : "";
  const res = await fetch(apiUrl(`/api/radicals${qs}`), { cache: "no-store" });
  if (!res.ok) throw new Error(`Radicals error: HTTP ${res.status}`);
  return (await res.json()) as RadicalsResponse;
}

export interface AuthResponse {
  ok: boolean;
  token: string;
  user: { id: number; username: string; display_name: string };
}

export async function authRegister(username: string, password: string, displayName: string): Promise<AuthResponse> {
  const res = await fetch(apiUrl("/api/auth/register"), {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ username, password, displayName }),
  });
  const data = (await res.json()) as AuthResponse & { error?: string };
  if (!res.ok) throw new Error(data.error || `HTTP ${res.status}`);
  return data;
}

export async function authLogin(username: string, password: string): Promise<AuthResponse> {
  const res = await fetch(apiUrl("/api/auth/login"), {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ username, password }),
  });
  const data = (await res.json()) as AuthResponse & { error?: string };
  if (!res.ok) throw new Error(data.error || `HTTP ${res.status}`);
  return data;
}

export async function authLogout(token: string): Promise<void> {
  await fetch(apiUrl("/api/auth/logout"), {
    method: "POST",
    headers: { Authorization: `Bearer ${token}` },
  }).catch(() => undefined);
}

export async function fetchState(token: string): Promise<{ ok: boolean; state: Record<string, unknown> | null; updatedAt: string | null }> {
  const res = await fetch(apiUrl("/api/state"), {
    headers: { Authorization: `Bearer ${token}` },
    cache: "no-store",
  });
  const data = (await res.json()) as { ok: boolean; state: Record<string, unknown> | null; updatedAt: string | null; error?: string };
  if (!res.ok) throw new Error(data.error || `HTTP ${res.status}`);
  return data;
}

export async function pushState(token: string, state: Record<string, unknown>): Promise<{ ok: boolean; updatedAt: string }> {
  const res = await fetch(apiUrl("/api/state"), {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ state }),
  });
  const data = (await res.json()) as { ok: boolean; updatedAt: string; error?: string };
  if (!res.ok) throw new Error(data.error || `HTTP ${res.status}`);
  return data;
}
