import { SchemaRange } from "../../data/range"
import { SchemaBoolean } from "../../schema/schema-boolean"
import { SchemaNumber } from "../../schema/schema-number"
import { ExpressionNode } from "../expression"

export type InequalityOperator = "lessThan" | "lessThanEq" | "greaterThan" | "greaterThanEq"
export type EqualityOperator = "equal" | "notEqual"
export type ComparisonOperator = InequalityOperator | EqualityOperator

export interface ComparisonExpression extends ExpressionNode {
	plugin: "castmate"
	type: "comparison"
	operator: ComparisonOperator
}

export interface InRangeExpression extends ExpressionNode<[SchemaRange, SchemaNumber]> {
	plugin: "castmate"
	type: "inRange"
}

export interface BooleanGroupExpression extends ExpressionNode<[SchemaBoolean, SchemaBoolean]> {
	plugin: "castmate"
	type: "booleanGroup"
	operator: "and" | "or"
}

export interface BooleanNotExpression extends ExpressionNode<[SchemaBoolean]> {
	plugin: "castmate"
	type: "booleanNot"
}
