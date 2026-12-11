import type {
  FailureCategory,
  ProviderConfig,
  SimulationRequest,
  SimulationScenario,
} from "@/lib/simulation/types";

const MAX_PROVIDERS = 20;
const MAX_PROVIDER_NAME_LENGTH = 100;
const PROVIDER_ID_PATTERN = /^[a-z0-9][a-z0-9-]{0,63}$/;

const OUTCOME_CATEGORIES: Record<string, readonly FailureCategory[]> = {
  success: ["none"],
  failure: ["network", "rate-limit", "provider-error"],
  unavailable: ["unavailable"],
  timeout: ["timeout"],
  ambiguous: ["unknown"],
};

export class SimulationConfigurationError extends Error {
  readonly issues: readonly string[];

  constructor(issues: readonly string[]) {
    super(`Invalid simulation configuration: ${issues.join("; ")}`);
    this.name = "SimulationConfigurationError";
    this.issues = issues;
  }
}

export function validateSimulationRequest(request: SimulationRequest): string[] {
  const issues: string[] = [];
  validateProviders(request.providers, issues);
  validateScenario(request.scenario, issues);

  const enabledCount = request.providers.filter((provider) => provider.enabled).length;
  if (enabledCount > request.scenario.outcomes.length) {
    issues.push("The selected scenario does not define enough outcomes for all enabled providers.");
  }

  return issues;
}

function validateProviders(providers: readonly ProviderConfig[], issues: string[]): void {
  if (providers.length === 0 || providers.length > MAX_PROVIDERS) {
    issues.push(`Provider count must be between 1 and ${MAX_PROVIDERS}.`);
  }

  const ids = new Set<string>();
  const priorities = new Set<number>();

  for (const provider of providers) {
    if (!PROVIDER_ID_PATTERN.test(provider.id)) {
      issues.push(`Provider id "${provider.id}" is invalid.`);
    }
    if (ids.has(provider.id)) {
      issues.push(`Provider id "${provider.id}" is duplicated.`);
    }
    ids.add(provider.id);

    if (provider.name.trim().length === 0 || provider.name.length > MAX_PROVIDER_NAME_LENGTH) {
      issues.push(
        `Provider "${provider.id}" must have a name of 1-${MAX_PROVIDER_NAME_LENGTH} characters.`,
      );
    }
    if (!Number.isInteger(provider.priority) || provider.priority < 1 || provider.priority > 999) {
      issues.push(`Provider "${provider.id}" must have an integer priority from 1 to 999.`);
    }
    if (priorities.has(provider.priority)) {
      issues.push(`Priority ${provider.priority} is duplicated.`);
    }
    priorities.add(provider.priority);

    if (!provider.capabilities.includes("send")) {
      issues.push(`Provider "${provider.id}" must support the simulated send capability.`);
    }
  }
}

function validateScenario(scenario: SimulationScenario, issues: string[]): void {
  if (!scenario.id.trim()) {
    issues.push("Scenario id must not be empty.");
  }
  if (scenario.outcomes.length === 0) {
    issues.push("Scenario must define at least one outcome.");
  }

  for (const [index, outcome] of scenario.outcomes.entries()) {
    const allowedCategories = OUTCOME_CATEGORIES[outcome.outcome];
    if (!allowedCategories || !allowedCategories.includes(outcome.failureCategory)) {
      issues.push(`Scenario outcome ${index + 1} has an incompatible failure category.`);
    }
    if (!outcome.message.trim()) {
      issues.push(`Scenario outcome ${index + 1} must include an explanation.`);
    }
  }
}
