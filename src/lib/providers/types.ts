export const PROVIDER_CAPABILITIES = ["send", "delivery-status"] as const;

export type ProviderCapability = (typeof PROVIDER_CAPABILITIES)[number];

export interface SimulatedProviderDefinition {
  id: string;
  name: string;
  description: string;
  capabilities: readonly ProviderCapability[];
}
