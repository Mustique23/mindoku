"use client";

import { useCallback, useSyncExternalStore } from "react";

import {
  defaultPremiumEnvironment,
  getPremiumEnvironmentById,
  isPremiumEnvironmentId,
  premiumEnvironmentStorageKey,
  type PremiumEnvironmentId,
} from "@/lib/premium/environments";

const environmentChangeEvent = "mindoku-premium-environment-change";

export function usePremiumEnvironment(isPro: boolean) {
  const selectedEnvironmentId = useSyncExternalStore(
    subscribeToEnvironment,
    readStoredEnvironmentId,
    getDefaultEnvironmentId,
  );
  const hasHydrated = useSyncExternalStore(
    subscribeToHydration,
    getHydratedSnapshot,
    getServerHydratedSnapshot,
  );

  const setEnvironment = useCallback((environmentId: PremiumEnvironmentId) => {
    window.localStorage.setItem(premiumEnvironmentStorageKey, environmentId);
    window.dispatchEvent(new Event(environmentChangeEvent));
  }, []);

  const effectiveEnvironmentId = hasHydrated ? selectedEnvironmentId : "classic";
  const selectedEnvironment = isPro
    ? getPremiumEnvironmentById(effectiveEnvironmentId)
    : defaultPremiumEnvironment;

  return {
    hasHydrated,
    selectedEnvironment,
    selectedEnvironmentId: effectiveEnvironmentId,
    setEnvironment,
  };
}

function subscribeToEnvironment(onStoreChange: () => void) {
  function handleEnvironmentChange() {
    onStoreChange();
  }

  window.addEventListener(environmentChangeEvent, handleEnvironmentChange);
  window.addEventListener("storage", handleEnvironmentChange);

  return () => {
    window.removeEventListener(environmentChangeEvent, handleEnvironmentChange);
    window.removeEventListener("storage", handleEnvironmentChange);
  };
}

function subscribeToHydration(onStoreChange: () => void) {
  queueMicrotask(onStoreChange);

  return () => {};
}

function getDefaultEnvironmentId(): PremiumEnvironmentId {
  return "classic";
}

function getHydratedSnapshot() {
  return true;
}

function getServerHydratedSnapshot() {
  return false;
}

function readStoredEnvironmentId(): PremiumEnvironmentId {
  const rawValue = window.localStorage.getItem(premiumEnvironmentStorageKey);

  if (rawValue && isPremiumEnvironmentId(rawValue)) {
    return rawValue;
  }

  return "classic";
}
