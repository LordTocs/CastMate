import { getPluginSpecification, PluginBaseSpecification, testPlugin } from "../plugins/plugins"
import { Schema, S, SchemaMeta } from "../schema/schema-base"
import { SchemaObject, TSchemaProperties } from "../schema/schema-object"
import { ExpressedSchemaType, SchemaType, ExpressedSchemaArgTypes } from "../schema/schema-typing"
import _isFunction from "lodash/isFunction"

export interface ExpressionNodeSpecification<
	TOutput extends Schema = Schema,
	TOperands extends Schema[] = Schema[],
	TConfig extends TSchemaProperties = TSchemaProperties
> {
	type: string
	plugin: string
	output: TOutput | ((node: ExpressionNode<TConfig>) => TOutput)
	operands: TOperands
	config: SchemaObject<TConfig>
}

export interface ExpressionNodeDesc<
	TOutput extends Schema,
	TOperands extends Schema[],
	TConfig extends TSchemaProperties
> {
	type: string
	output: TOutput | ((node: ExpressionNode<TConfig>) => TOutput)
	operands: [...TOperands]
	config: TConfig
}

export function defineExpressionNode<
	TOutput extends Schema,
	TOperands extends Schema[],
	TConfig extends TSchemaProperties
>(plugin: PluginBaseSpecification, desc: ExpressionNodeDesc<TOutput, TOperands, TConfig>) {
	const spec: ExpressionNodeSpecification<TOutput, TOperands, TConfig> = {
		type: desc.type,
		plugin: plugin.id,
		output: desc.output,
		operands: desc.operands,
		config: S.Object(desc.config),
	}

	plugin.expressionNodes.set(spec.type, spec)

	return spec
}

export namespace E {
	export function VariardicArgs<TSchema extends Schema>(type: TSchema) {
		return {
			...S.Array(type),
			variardic: true,
		}
	}
}

export const testExpr = defineExpressionNode(testPlugin, {
	type: "test",
	output: S.String(),
	config: {},
	operands: [S.Timer(), E.VariardicArgs(S.String())],
})

//--- Actual Expression Data

export interface ExpressionNode<TConfig extends TSchemaProperties = {}> {
	id: string
	plugin: string
	type: string
	config: SchemaType<SchemaObject<TConfig>>
	operands: ExpressionNode[]
}

export type ExpressionNodeType<TSpec extends ExpressionNodeSpecification> = ExpressionNode<
	TSpec["config"]["properties"]
>

export function isExpressionNode(value: unknown): value is ExpressionNode {
	if (!value) return false
	if (typeof value != "object") return false
	if (!("plugin" in value)) return false
	if (!("type" in value)) return false
	if (!("id" in value)) return false
	return true
}

export interface ExpressionContext {
	[key: string]: any
}

export function getExpressionNodeOutputSchema(node: ExpressionNode) {
	const plugin = getPluginSpecification(node.plugin)
	const nodeMeta = plugin?.expressionNodes.get(node.type)

	if (!nodeMeta) return undefined

	if (_isFunction(nodeMeta.output)) {
		return nodeMeta.output(node)
	} else {
		return nodeMeta.output
	}
}
