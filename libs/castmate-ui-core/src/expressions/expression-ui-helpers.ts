import { ExpressionNode, ExpressionNodeSpecification, getExpressionNodeOutputSchema } from "castmate-schema"
import { computed, MaybeRefOrGetter, toValue } from "vue"
import { usePluginStore } from "../main"

export interface RendererExpressionNodeBase {
	spec: ExpressionNodeSpecification
}

export function useExpressionNodeMetaData(node: MaybeRefOrGetter<ExpressionNode | undefined>) {
	const pluginStore = usePluginStore()

	return computed(() => {
		const nodeValue = toValue(node)

		if (!nodeValue) return undefined

		const plugin = pluginStore.pluginMap.get(nodeValue.plugin)

		if (!plugin) return undefined

		const expNode = plugin.expressionNodes.get(nodeValue.type)

		return expNode
	})
}
