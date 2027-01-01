"use client";

import { useEffect, useState } from "react";

const STORAGE_KEY = "gdp_favorites_v1";

export function useFavorites() {
  const [favorites, setFavorites] = useState<string[]>([]);
  const [hasLoaded, setHasLoaded] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw !== null) {
        const parsed: unknown = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          setFavorites(
            parsed
              .filter((id): id is string | number => typeof id === "string" || typeof id === "number")
              .map(String),
          );
        }
      }
    } catch (err) {
      console.error("Failed to read favorites from localStorage", err);
    } finally {
      setHasLoaded(true);
    }
  }, []);

  useEffect(() => {
    if (!hasLoaded) return;

    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(favorites));
    } catch (err) {
      console.error("Failed to write favorites to localStorage", err);
    }
  }, [favorites, hasLoaded]);

  function toggleFavorite(id: number | string, _title?: string) {
    const sid = String(id);
    setFavorites((prev) => {
      if (prev.includes(sid)) return prev.filter((p) => p !== sid);
      return [...prev, sid];
    });
  }

  function isFavorite(id: number | string) {
    return favorites.includes(String(id));
  }

  return { favorites, toggleFavorite, isFavorite } as const;
}
