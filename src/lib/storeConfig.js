import { useEffect, useState } from "react";
import { fetchStoreConfig } from "./api.js";

// Loaded once per page load and shared by every component that asks.
let pending = null;

export function useStoreConfig() {
  const [config, setConfig] = useState({ online_payment: false });
  useEffect(() => {
    let alive = true;
    pending ??= fetchStoreConfig();
    pending.then((c) => alive && setConfig(c));
    return () => {
      alive = false;
    };
  }, []);
  return config;
}
