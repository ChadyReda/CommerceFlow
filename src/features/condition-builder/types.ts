export type ConditionOperator =
  | "equals"
  | "notEquals"
  | "greaterThan"
  | "lessThan"
  | "greaterOrEqual"
  | "lessOrEqual"
  | "contains"
  | "startsWith"
  | "endsWith"
  | "isEmpty"
  | "isNotEmpty"
  | "in"
  | "notIn";

export interface ConditionRule {
  id: string;
  fieldSlug: string;
  operator: ConditionOperator;
  value: unknown;
}

export interface ConditionGroup {
  id: string;
  logic: "all" | "any";
  rules: ConditionRule[];
}

export interface FieldCondition {
  groups: ConditionGroup[];
}
