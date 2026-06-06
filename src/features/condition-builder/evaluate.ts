import type { ConditionGroup, ConditionRule, ConditionOperator, FieldCondition } from "./types";

function evaluateRule(rule: ConditionRule, data: Record<string, unknown>): boolean {
  const actual = data[rule.fieldSlug];

  switch (rule.operator) {
    case "equals":
      return actual === rule.value;

    case "notEquals":
      return actual !== rule.value;

    case "greaterThan": {
      const a = typeof actual === "number" ? actual : Number(actual);
      const b = typeof rule.value === "number" ? rule.value : Number(rule.value);
      if (isNaN(a) || isNaN(b)) return false;
      return a > b;
    }

    case "lessThan": {
      const a = typeof actual === "number" ? actual : Number(actual);
      const b = typeof rule.value === "number" ? rule.value : Number(rule.value);
      if (isNaN(a) || isNaN(b)) return false;
      return a < b;
    }

    case "greaterOrEqual": {
      const a = typeof actual === "number" ? actual : Number(actual);
      const b = typeof rule.value === "number" ? rule.value : Number(rule.value);
      if (isNaN(a) || isNaN(b)) return false;
      return a >= b;
    }

    case "lessOrEqual": {
      const a = typeof actual === "number" ? actual : Number(actual);
      const b = typeof rule.value === "number" ? rule.value : Number(rule.value);
      if (isNaN(a) || isNaN(b)) return false;
      return a <= b;
    }

    case "contains": {
      if (typeof actual !== "string") return false;
      return actual.toLowerCase().includes(String(rule.value).toLowerCase());
    }

    case "startsWith": {
      if (typeof actual !== "string") return false;
      return actual.toLowerCase().startsWith(String(rule.value).toLowerCase());
    }

    case "endsWith": {
      if (typeof actual !== "string") return false;
      return actual.toLowerCase().endsWith(String(rule.value).toLowerCase());
    }

    case "isEmpty":
      return actual === null || actual === undefined || actual === "";

    case "isNotEmpty":
      return actual !== null && actual !== undefined && actual !== "";

    case "in": {
      if (!Array.isArray(rule.value)) return false;
      return rule.value.includes(actual);
    }

    case "notIn": {
      if (!Array.isArray(rule.value)) return false;
      return !rule.value.includes(actual);
    }

    default:
      return false;
  }
}

function evaluateGroup(group: ConditionGroup, data: Record<string, unknown>): boolean {
  if (group.rules.length === 0) return true;

  if (group.logic === "all") {
    return group.rules.every((r) => evaluateRule(r, data));
  }

  return group.rules.some((r) => evaluateRule(r, data));
}

export function evaluateConditions(
  conditions: ConditionGroup[] | null | undefined,
  data: Record<string, unknown>,
): boolean {
  if (!conditions || conditions.length === 0) return true;

  return conditions.every((g) => evaluateGroup(g, data));
}
