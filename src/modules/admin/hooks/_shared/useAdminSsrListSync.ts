"use client";

import { useCallback, useEffect, useState } from "react";

export function useAdminSsrListSync<T>(initialItems: T[], fetchItems: () => Promise<T[]>) {
  const [items, setItems] = useState(initialItems);

  useEffect(() => {
    setItems(initialItems);
  }, [initialItems]);

  const syncList = useCallback(async () => {
    const next = await fetchItems();
    setItems(next);
  }, [fetchItems]);

  return { items, syncList };
}
