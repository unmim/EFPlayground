import type { ProviderConfig } from "@/lib/simulation/types";
import type { SimulatedProviderDefinition } from "@/lib/providers/types";

export const SIMULATED_PROVIDERS = [
  {
    id: "northstar",
    name: "Northstar Mail",
    description: "The first simulated provider in the default route.",
    capabilities: ["send", "delivery-status"],
  },
  {
    id: "beacon",
    name: "Beacon Send",
    description: "A simulated secondary provider used for fallback.",
    capabilities: ["send"],
  },
  {
    id: "cobalt",
    name: "Cobalt Relay",
    description: "A simulated final fallback provider.",
    capabilities: ["send"],
  },
] as const satisfies readonly SimulatedProviderDefinition[];

export function createDefaultProviderConfigs(): ProviderConfig[] {
  return SIMULATED_PROVIDERS.map((provider, index) => ({
    id: provider.id,
    name: provider.name,
    description: provider.description,
    enabled: true,
    priority: index + 1,
    capabilities: provider.capabilities,
  }));
}
