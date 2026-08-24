"use client";

import { useCallback, useState } from "react";

type Scalar = string | number | boolean;
type Query = Record<string, string | string[] | undefined>;

function parseValue(sample: Scalar, raw: string): Scalar {
  if (typeof sample === "boolean") return raw === "1" || raw === "true";
  if (typeof sample === "number") {
    const n = Number(raw);
    return Number.isFinite(n) ? n : sample;
  }
  return raw;
}

function fromQuery<T extends Record<string, Scalar>>(defaults: T, query?: Query): T {
  if (!query) return defaults;
  const next = { ...defaults };
  for (const key of Object.keys(defaults) as (keyof T)[]) {
    const raw = query[String(key)];
    const value = Array.isArray(raw) ? raw[0] : raw;
    if (value == null || value === "") continue;
    next[key] = parseValue(defaults[key], value) as T[keyof T];
  }
  return next;
}

function writeParams<T extends Record<string, Scalar>>(values: T) {
  if (typeof window === "undefined") return;
  const url = new URL(window.location.href);
  for (const [key, value] of Object.entries(values)) {
    url.searchParams.set(key, typeof value === "boolean" ? (value ? "1" : "0") : String(value));
  }
  window.history.replaceState(null, "", url);
}

export function useLabQuery<T extends Record<string, Scalar>>(defaults: T, query?: Query) {
  const [values, setValues] = useState<T>(() => fromQuery(defaults, query));

  const patch = useCallback((partial: Partial<T>) => {
    setValues((current) => {
      const next = { ...current, ...partial };
      writeParams(next);
      return next;
    });
  }, []);

  const reset = useCallback(() => {
    setValues(defaults);
    writeParams(defaults);
  }, [defaults]);

  return { values, patch, reset };
}
