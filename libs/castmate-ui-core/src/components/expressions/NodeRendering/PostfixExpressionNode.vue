<template>
	<base-expression-node :color="color">
		<template v-if="metaData">
			<expression-slot :schema="metaData.spec.operands[0]" /> {{ metaData.spec.type }}
		</template>
	</base-expression-node>
</template>

<script setup lang="ts">
import { Color, ExpressionNode, getExpressionNodeOutputSchema, getSchemaMetaData } from "castmate-schema"
import BaseExpressionNode from "./BaseExpressionNode.vue"
import { useExpressionNodeMetaData } from "../../../expressions/expression-ui-helpers.ts"
import { computed } from "vue"

import ExpressionSlot from "../ExpressionSlot.vue"

const props = defineProps<{
	node: ExpressionNode
}>()

const metaData = useExpressionNodeMetaData(() => props.node)

const color = computed(() => {
	const outputSchema = getExpressionNodeOutputSchema(props.node)

	if (!outputSchema) return "#000000"

	const schemaMeta = getSchemaMetaData(outputSchema.type)

	if (!schemaMeta) return "#000000"

	return schemaMeta.color as Color
})
</script>
