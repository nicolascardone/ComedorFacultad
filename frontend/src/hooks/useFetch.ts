import { useEffect, useRef, useState, useCallback } from "react";
import { BASE_API_URL } from "@/config/app-query-client";
import { useToken } from "@/services/TokenContext";

export type HttpMethod = "GET" | "POST" | "PUT" | "PATCH" | "DELETE";

type UseFetchOptions<TBody = unknown> = {
  method?: HttpMethod;
  body?: TBody;
  headers?: Record<string, string>;
  immediate?: boolean;
  deps?: unknown[];
  mapResponse?: (json: any) => any;
};

type UseFetchState<TData> = {
  data: TData | null;
  loading: boolean;
  error: string | null;
  refetch: () => Promise<void>;
};

function buildUrl(url: string) {
  if (/^https?:\/\//i.test(url)) return url;
  return `${BASE_API_URL?.replace(/\/$/, "")}/${url.replace(/^\//, "")}`;
}

export default function useFetch<TData = any, TBody = unknown>(
  url: string,
  {
    method = "GET",
    body,
    headers,
    immediate = true,
    deps = [],
    mapResponse,
  }: UseFetchOptions<TBody> = {}
): UseFetchState<TData> {
  const [data, setData] = useState<TData | null>(null);
  const [loading, setLoading] = useState<boolean>(immediate);
  const [error, setError] = useState<string | null>(null);

  const abortRef = useRef<AbortController | null>(null);

  const [tokenState] = useToken();

  const doFetch = useCallback(async () => {
    if (!url) return;

    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    setLoading(true);
    setError(null);

    try {
      const finalUrl = buildUrl(url);

      const authHeader =
        tokenState.state === "LOGGED_IN"
          ? { Authorization: `Bearer ${tokenState.tokens.accessToken}` }
          : {};

      const response = await fetch(finalUrl, {
        method,
        headers: {
          Accept: "application/json",
          "Content-Type": body ? "application/json" : "application/json",
          ...authHeader,
          ...(headers || {}),
        },
        body: body ? JSON.stringify(body) : undefined,
        signal: controller.signal,
      });

      // Simular delay de red (p. ej. 1.5 segundos)
      await new Promise((res) => setTimeout(res, 1500));

      if (!response.ok) {
        const text = await response.text();
        throw new Error(text || `HTTP ${response.status}`);
      } //DELAY

      if (!response.ok) {
        const text = await response.text();
        throw new Error(text || `HTTP ${response.status}`);
      }

      const isNoContent = response.status === 204;
      const json = isNoContent ? null : await response.json();

      setData(mapResponse ? mapResponse(json) : json);
    } catch (err: any) {
      if (err.name === "AbortError") return;
      setError(err?.message || "Error de red");
      setData(null);
    } finally {
      setLoading(false);
    }
  }, [url, method, JSON.stringify(body ?? null), JSON.stringify(headers ?? {}), mapResponse, tokenState, ...deps]);

  useEffect(() => {
    if (immediate) {
      doFetch();
    }
    return () => abortRef.current?.abort();
  }, [doFetch, immediate]);

  return { data, loading, error, refetch: doFetch };
}
