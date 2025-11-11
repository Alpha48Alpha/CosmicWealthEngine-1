/**
 * PatternGrammar DSL - Cosmic Proposal Syntax Validator
 * 
 * Defines a structured language for MetaTron DAO governance proposals
 * with automatic validation, type checking, and cosmic law enforcement.
 */

import { z } from "zod";

// Supported proposal action types
export type ProposalAction = 
  | "CHANGE_PARAMETER"
  | "ADD_COSMIC_EVENT"
  | "TRIBUTE"
  | "ADJUST_CYCLE"
  | "UPDATE_FORMULA";

// Cosmic parameter registry - only these can be modified
export const COSMIC_PARAMETERS = {
  soul_formula_multiplier: { min: 30, max: 50, default: 40, type: "number" as const },
  soul_formula_base: { min: 20, max: 40, default: 29, type: "number" as const },
  redistribution_cycle_days: { min: 10, max: 20, default: 13.3, type: "number" as const },
  contribution_weight_meditation: { min: 0, max: 2, default: 1.0, type: "number" as const },
  contribution_weight_wisdom: { min: 0, max: 2, default: 1.2, type: "number" as const },
  contribution_weight_healing: { min: 0, max: 2, default: 1.5, type: "number" as const },
  dao_vote_quorum_percent: { min: 10, max: 80, default: 51, type: "number" as const },
  max_individual_pool_contribution: { min: 1000, max: 1000000, default: 100000, type: "number" as const },
} as const;

export type CosmicParameterKey = keyof typeof COSMIC_PARAMETERS;

// Cosmic event types (for ritual/lunar cycle integration)
export const COSMIC_EVENT_TYPES = [
  "new_moon",
  "full_moon", 
  "solstice",
  "equinox",
  "planetary_alignment",
  "solar_eclipse",
  "lunar_eclipse",
] as const;

export type CosmicEventType = typeof COSMIC_EVENT_TYPES[number];

// Condition operators for proposal triggers
export const CONDITION_OPERATORS = ["GT", "LT", "EQ", "GTE", "LTE"] as const;
export type ConditionOperator = typeof CONDITION_OPERATORS[number];

// Proposal Pattern Schema
export const proposalPatternSchema = z.discriminatedUnion("action", [
  // CHANGE_PARAMETER: Modify a cosmic parameter
  z.object({
    action: z.literal("CHANGE_PARAMETER"),
    parameter: z.enum(Object.keys(COSMIC_PARAMETERS) as [CosmicParameterKey, ...CosmicParameterKey[]]),
    newValue: z.number(),
    reason: z.string().min(10).max(500),
    condition: z.object({
      metric: z.enum(["total_pool", "user_count", "avg_soul_score", "cycle_number"]),
      operator: z.enum(CONDITION_OPERATORS),
      threshold: z.number(),
    }).optional(),
  }),

  // ADD_COSMIC_EVENT: Register a new cosmic event modifier
  z.object({
    action: z.literal("ADD_COSMIC_EVENT"),
    eventType: z.enum(COSMIC_EVENT_TYPES),
    eventName: z.string().min(3).max(100),
    weight: z.number().min(0.1).max(3.0),
    duration: z.number().min(1).max(72), // hours
    reason: z.string().min(10).max(500),
  }),

  // TRIBUTE: Honor a user with tokens from treasury
  z.object({
    action: z.literal("TRIBUTE"),
    recipientUserId: z.string(),
    amount: z.number().min(1).max(50000),
    reason: z.string().min(20).max(500),
    condition: z.object({
      metric: z.literal("treasury_balance"),
      operator: z.enum(["GT", "GTE"]),
      threshold: z.number(),
    }),
  }),

  // ADJUST_CYCLE: Modify redistribution cycle timing
  z.object({
    action: z.literal("ADJUST_CYCLE"),
    newCycleDays: z.number().min(10).max(20),
    reason: z.string().min(20).max(500),
    condition: z.object({
      metric: z.enum(["user_satisfaction", "stability_index"]),
      operator: z.enum(["GT", "GTE"]),
      threshold: z.number().min(0).max(100),
    }),
  }),

  // UPDATE_FORMULA: Change soul alignment formula coefficients
  z.object({
    action: z.literal("UPDATE_FORMULA"),
    multiplier: z.number().min(30).max(50),
    base: z.number().min(20).max(40),
    reason: z.string().min(30).max(500),
    condition: z.object({
      metric: z.literal("community_consensus"),
      operator: z.literal("GTE"),
      threshold: z.number().min(75).max(100), // Requires high consensus
    }),
  }),
]);

export type ProposalPattern = z.infer<typeof proposalPatternSchema>;

// Validation result
export interface ValidationResult {
  valid: boolean;
  errors: string[];
  warnings: string[];
  parsedPattern?: ProposalPattern;
}

/**
 * Parse and validate a proposal pattern
 */
export function validateProposalPattern(pattern: unknown): ValidationResult {
  const result: ValidationResult = {
    valid: true,
    errors: [],
    warnings: [],
  };

  try {
    // Parse with Zod schema
    const parsed = proposalPatternSchema.parse(pattern);
    result.parsedPattern = parsed;

    // Additional cosmic law validations
    switch (parsed.action) {
      case "CHANGE_PARAMETER": {
        const param = COSMIC_PARAMETERS[parsed.parameter];
        if (parsed.newValue < param.min || parsed.newValue > param.max) {
          result.errors.push(
            `Parameter "${parsed.parameter}" value ${parsed.newValue} outside cosmic bounds [${param.min}, ${param.max}]`
          );
          result.valid = false;
        }
        // Warn about significant changes
        const change = Math.abs(parsed.newValue - param.default);
        const changePercent = (change / param.default) * 100;
        if (changePercent > 25) {
          result.warnings.push(
            `Large deviation from cosmic default (${changePercent.toFixed(1)}% change) - requires strong justification`
          );
        }
        break;
      }

      case "UPDATE_FORMULA": {
        // Validate M(x) = mx + b stays within cosmic law
        const minScore = parsed.multiplier * 0 + parsed.base; // x=0
        const maxScore = parsed.multiplier * 1 + parsed.base; // x=1
        
        if (minScore < 20 || minScore > 40) {
          result.errors.push(`Formula base score ${minScore} violates cosmic floor (20-40)`);
          result.valid = false;
        }
        if (maxScore < 60 || maxScore > 80) {
          result.errors.push(`Formula max score ${maxScore} violates cosmic ceiling (60-80)`);
          result.valid = false;
        }

        // Check if it maintains the sacred ratio
        const ratio = parsed.multiplier / parsed.base;
        if (ratio < 1.0 || ratio > 2.0) {
          result.warnings.push(
            `Multiplier/base ratio ${ratio.toFixed(2)} deviates from sacred proportion (1.0-2.0)`
          );
        }
        break;
      }

      case "TRIBUTE": {
        if (parsed.amount > 10000) {
          result.warnings.push(
            "Large tribute amount - ensure recipient's contribution justifies this honor"
          );
        }
        break;
      }

      case "ADJUST_CYCLE": {
        const deviation = Math.abs(parsed.newCycleDays - 13.3);
        if (deviation > 2.0) {
          result.warnings.push(
            `Cycle timing ${parsed.newCycleDays} days significantly diverges from lunar rhythm (13.3 days)`
          );
        }
        break;
      }

      case "ADD_COSMIC_EVENT": {
        if (parsed.weight > 2.0) {
          result.warnings.push(
            `Event weight ${parsed.weight} is high - verify alignment with cosmic law`
          );
        }
        break;
      }
    }

  } catch (error) {
    result.valid = false;
    if (error instanceof z.ZodError) {
      result.errors = error.errors.map(e => `${e.path.join('.')}: ${e.message}`);
    } else {
      result.errors = [`Parse error: ${String(error)}`];
    }
  }

  return result;
}

/**
 * Generate human-readable description of proposal
 */
export function describeProposal(pattern: ProposalPattern): string {
  switch (pattern.action) {
    case "CHANGE_PARAMETER":
      const param = COSMIC_PARAMETERS[pattern.parameter];
      return `Change ${pattern.parameter} from ${param.default} to ${pattern.newValue}${
        pattern.condition ? ` when ${pattern.condition.metric} ${pattern.condition.operator} ${pattern.condition.threshold}` : ''
      }`;

    case "ADD_COSMIC_EVENT":
      return `Add cosmic event "${pattern.eventName}" (${pattern.eventType}) with ${pattern.weight}x weight for ${pattern.duration} hours`;

    case "TRIBUTE":
      return `Honor user with ${pattern.amount} tokens when treasury >= ${pattern.condition.threshold}`;

    case "ADJUST_CYCLE":
      return `Adjust redistribution cycle to ${pattern.newCycleDays} days when ${pattern.condition.metric} >= ${pattern.condition.threshold}%`;

    case "UPDATE_FORMULA":
      return `Update soul formula to M(x) = ${pattern.multiplier}x + ${pattern.base} when community consensus >= ${pattern.condition.threshold}%`;

    default:
      return "Unknown proposal type";
  }
}

/**
 * Check if proposal meets execution conditions
 */
export function checkExecutionCondition(
  pattern: ProposalPattern,
  metrics: Record<string, number>
): boolean {
  const condition = 'condition' in pattern ? pattern.condition : undefined;
  if (!condition) return true;

  const actualValue = metrics[condition.metric];
  if (actualValue === undefined) return false;

  switch (condition.operator) {
    case "GT": return actualValue > condition.threshold;
    case "GTE": return actualValue >= condition.threshold;
    case "LT": return actualValue < condition.threshold;
    case "LTE": return actualValue <= condition.threshold;
    case "EQ": return actualValue === condition.threshold;
    default: return false;
  }
}

/**
 * Generate example proposals for documentation
 */
export function getExampleProposals(): ProposalPattern[] {
  return [
    {
      action: "CHANGE_PARAMETER",
      parameter: "soul_formula_multiplier",
      newValue: 42,
      reason: "Increase spiritual contribution impact based on community feedback",
    },
    {
      action: "ADD_COSMIC_EVENT",
      eventType: "full_moon",
      eventName: "Lunar Abundance Cycle",
      weight: 1.5,
      duration: 24,
      reason: "Amplify energy during full moon for increased soul alignment"
    },
    {
      action: "TRIBUTE",
      recipientUserId: "user-123",
      amount: 5000,
      reason: "Recognition for exceptional community healing and wisdom sharing contributions",
      condition: {
        metric: "treasury_balance",
        operator: "GT",
        threshold: 100000,
      },
    },
    {
      action: "UPDATE_FORMULA",
      multiplier: 42,
      base: 30,
      reason: "Refine soul alignment calculation to better reflect collective consciousness evolution",
      condition: {
        metric: "community_consensus",
        operator: "GTE",
        threshold: 80,
      },
    },
  ];
}
