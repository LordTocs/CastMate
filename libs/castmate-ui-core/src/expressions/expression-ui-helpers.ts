import {
	ExpressionNode,
	ExpressionNodeSpecification,
	getExpressionNodeOutputSchema,
	Schema,
	TSchemaProperties,
} from "castmate-schema"
import { Component, computed, markRaw, MaybeRefOrGetter, toValue } from "vue"
import { PluginStore, usePluginStore } from "../main"
import { defineStore } from "pinia"

export interface RendererExpressionNodeBase {
	spec: ExpressionNodeSpecification
	component?: Component
}

export function getExpressionNodeMetaData(node: ExpressionNode | undefined, pluginStore: PluginStore) {
	if (!node) return undefined

	const plugin = pluginStore.pluginMap.get(node.plugin)

	if (!plugin) return undefined

	const expNode = plugin.expressionNodes.get(node.type)

	return expNode
}

export function useExpressionNodeMetaData(node: MaybeRefOrGetter<ExpressionNode | undefined>) {
	const pluginStore = usePluginStore()

	return computed(() => {
		const nodeValue = toValue(node)
		return getExpressionNodeMetaData(nodeValue, pluginStore)
	})
}

//TODO: This shouldn't need to be generic like this but compiler is too stupid, call microslop.
export function registerExpressionNodeComponent<
	TOutput extends Schema = Schema,
	TOperands extends Schema[] = Schema[],
	TConfig extends TSchemaProperties = TSchemaProperties
>(spec: ExpressionNodeSpecification<TOutput, TOperands, TConfig>, component: Component) {
	const pluginStore = usePluginStore()

	const plugin = pluginStore.pluginMap.get(spec.plugin)

	if (!plugin) throw new Error(`Unknown Plugin "${spec.plugin}"`)

	const rendererNode = plugin.expressionNodes.get(spec.type)

	if (!rendererNode) throw new Error(`Unknown Expression Node "${spec.plugin}.${spec.type}"`)

	rendererNode.component = markRaw(component)
}
