<template>
	<div class="expression-node-outer" :contenteditable="false">
		<slot></slot>
	</div>
</template>

<script setup lang="ts">
import { Color } from "castmate-schema"

const props = defineProps<{
	color: Color
}>()
</script>

<style scoped>
.expression-node-outer {
	border-radius: 0.25rem;

	border: solid 1px white;
	background-color: v-bind("color");
	display: inline-block;
	overflow: hidden;
	margin: 0 0.5rem;
}
</style>
