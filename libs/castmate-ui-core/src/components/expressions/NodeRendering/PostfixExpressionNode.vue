<template>
	<base-expression-node :color="color"> </base-expression-node>
</template>

<script setup lang="ts">
import { Color, ExpressionNode } from "castmate-schema"
import BaseExpressionNode from "./BaseExpressionNode.vue"
import { useExpressionNodeMetaData } from "../../../expressions/expression-ui-helpers.ts"

const props = defineProps<{
	color: Color
	node: ExpressionNode
}>()

const metaData = useExpressionNodeMetaData(() => props.node)
</script>
