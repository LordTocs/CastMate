<template>
	<postfix-expression-node :node="node">.{{ node.config.property }} </postfix-expression-node>
</template>

<script setup lang="ts">
import { PropertyExpressionNode } from "castmate-schema"
import { PostfixExpressionNode } from "castmate-ui-core"

const props = defineProps<{
	node: PropertyExpressionNode
}>()
</script>
