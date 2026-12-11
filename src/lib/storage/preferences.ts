import { SIMULATED_PROVIDERS } from "@/lib/providers/catalog";
import { isSimulationScenarioId } from "@/lib/simulation/scenarios";

export const PREFERENCES_STORAGE_KEY = "efplayground.preferences.v1";
const MAX_PREFERENCES_LENGTH = 16_384;

export interface StoredProviderPreference {
  id: string;
  enabled: boolean;
  priority: number;
}

export interface PlaygroundPreferences {
  version: 1;
  scenarioId: string;
  providers: readonly StoredProviderPreference[];
}

export function parsePreferences(raw: string): PlaygroundPreferences | null {
  if (raw.length === 0 || raw.length > MAX_PREFERENCES_LENGTH) {
    return null;
  }

  try {
    const value: unknown = JSON.parse(raw);
    if (!isPreferenceRecord(value)) {
      return null;
    }
    if (value.version !== 1 || !isSimulationScenarioId(value.scenarioId)) {
      return null;
    }
    if (!Array.isArray(value.providers) || value.providers.length !== SIMULATED_PROVIDERS.length) {
      return null;
    }

    const providers: StoredProviderPreference[] = [];
    const ids = new Set<string>();
    const priorities = new Set<number>();

    for (const provider of value.providers) {
      if (!isProviderPreference(provider) || !isKnownProvider(provider.id)) {
        return null;
      }
      if (ids.has(provider.id) || priorities.has(provider.priority)) {
        return null;
      }
      ids.add(provider.id);
      priorities.add(provider.priority);
      providers.push({
        id: provider.id,
        enabled: provider.enabled,
        priority: provider.priority,
      });
    }

    if (ids.size !== SIMULATED_PROVIDERS.length) {
      return null;
    }

    return {
      version: 1,
      scenarioId: value.scenarioId,
      providers,
    };
  } catch {
    return null;
  }
}

export function readPreferences(storage: Storage): PlaygroundPreferences | null {
  try {
    const raw = storage.getItem(PREFERENCES_STORAGE_KEY);
    return raw === null ? null : parsePreferences(raw);
  } catch {
    return null;
  }
}

export function writePreferences(storage: Storage, preferences: PlaygroundPreferences): boolean {
  try {
    storage.setItem(PREFERENCES_STORAGE_KEY, JSON.stringify(preferences));
    return true;
  } catch {
    return false;
  }
}

export function clearPreferences(storage: Storage): boolean {
  try {
    storage.removeItem(PREFERENCES_STORAGE_KEY);
    return true;
  } catch {
    return false;
  }
}

function isPreferenceRecord(value: unknown): value is Record<string, unknown> & {
  version: unknown;
  scenarioId: string;
  providers: unknown;
} {
  if (typeof value !== "object" || value === null) {
    return false;
  }

  const candidate = value as Record<string, unknown>;
  return (
    typeof candidate.scenarioId === "string" && "version" in candidate && "providers" in candidate
  );
}

function isProviderPreference(value: unknown): value is StoredProviderPreference {
  if (typeof value !== "object" || value === null) {
    return false;
  }

  const provider = value as Record<string, unknown>;
  return (
    typeof provider.id === "string" &&
    typeof provider.enabled === "boolean" &&
    typeof provider.priority === "number" &&
    Number.isInteger(provider.priority) &&
    provider.priority >= 1 &&
    provider.priority <= 999
  );
}

function isKnownProvider(id: string): boolean {
  return SIMULATED_PROVIDERS.some((provider) => provider.id === id);
}
