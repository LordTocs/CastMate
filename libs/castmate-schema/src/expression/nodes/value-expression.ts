import { CastMateBuiltInPlugin } from "../../plugins/builtin-plugin"
import { getPluginSpecification } from "../../plugins/plugins"
import { SchemaTypeMap, S } from "../../schema/schema-base"
import { ExpressedSchemaType, SchemaMeta, SchemaNumber } from "../../schema/schema-index"
import {
	defineExpressionNode,
	ExpressionNode,
	ExpressionNodeType,
	getExpressionNodeOutputSchema,
	isExpressionNode,
} from "../expression"

export const StateExpressionNode = defineExpressionNode(CastMateBuiltInPlugin, {
	type: "state",
	config: {
		plugin: S.String(),
		state: S.String(),
	},
	operands: [],
	output: (node) => {
		const plugin = getPluginSpecification(node.config?.plugin)
		if (!plugin) throw new Error("Plugin doesn't exist!")
		const state = plugin.state.properties[node.config.state]
		if (!state) throw new Error("State doesn't exist")

		return state
	},
})
export type StateExpressionNode = ExpressionNodeType<typeof StateExpressionNode>

export const PropertyExpressionNode = defineExpressionNode(CastMateBuiltInPlugin, {
	type: "property",
	config: {
		property: S.String(),
	},
	operands: [S.Object()],
	output: (node) => {
		if (!node.operands) return S.Any()

		const obj = node.operands[0]

		const objSchema = getExpressionNodeOutputSchema(obj)

		if (!objSchema) return S.Any()

		return SchemaMeta.getSchemaProperty(objSchema, node.config.property) ?? S.Any()
	},
})
export type PropertyExpressionNode = ExpressionNodeType<typeof PropertyExpressionNode>

// export interface ResourceStateExpression extends ExpressionNode {
// 	plugin: "castmate"
// 	node: "resourceState"
// 	resourceType: string
// 	resourceId: string
// }

// export interface ConstantExpression extends ExpressionNode {
// 	plugin: "castmate"
// 	node: "constant"
// 	type: keyof SchemaTypeMap
// 	value: any
// }

// export interface FlowStateExpression extends ExpressionNode {
// 	plugin: "castmate"
// 	node: "flowState"
// 	stateName: string
// }
