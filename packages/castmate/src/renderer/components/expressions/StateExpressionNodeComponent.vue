<template>
	<base-expression-node :color="typeColor" v-if="plugin">
		<span class="plugin-span">{{ node.config.plugin }}</span
		>.{{ node.config.state }}
	</base-expression-node>
</template>

<script setup lang="ts">
import {
	Color,
	getExpressionNodeOutputSchema,
	getSchemaMetaData,
	S,
	SchemaType,
	StateExpressionNode,
} from "castmate-schema"
import { BaseExpressionNode, usePlugin, useExpressionNodeMetaData } from "castmate-ui-core"
import { computed } from "vue"

const props = defineProps<{
	node: StateExpressionNode
}>()

const plugin = usePlugin(() => props.node.config.plugin)
const pluginColor = computed(() => plugin.value?.spec.color ?? "#000000")

const typeColor = computed<Color>(() => {
	const outputSchema = getExpressionNodeOutputSchema(props.node)
	if (!outputSchema) return "#000000" as Color
	const outputSchemaMeta = getSchemaMetaData(outputSchema.type)
	return outputSchemaMeta.color ?? ("#000000" as Color)
})
</script>

<style scoped>
.plugin-span {
	background-color: v-bind("pluginColor");
}
</style>
