<template>
	<div class="input-outer">
		<div role="textbox" aria-multiline="false" class="input-internal" contenteditable ref="contentEditable">
			abcd<exp-span-test />efgh
		</div>
	</div>
</template>

<script setup lang="ts">
import { ExpressionString } from "castmate-schema"
import { useTemplateRef } from "vue"
import { useEventListener } from "@vueuse/core"
import { useContentEditable2 } from "castmate-ui-core"

import ExpSpanTest from "./ExpSpanTest.vue"

const model = defineModel<ExpressionString>()

const contentEditable = useTemplateRef("contentEditable")

const { focused } = useContentEditable2(contentEditable)
</script>

<style scoped>
.input-outer {
	padding: 0.1rem;
	border: 2px solid red;
	min-width: 10rem;
}

.input-internal {
	line-height: 1.2em;
	height: 1.2em;
}

.exp-span {
	background-color: blue;
	padding-left: 0.5rem;
	padding-right: 0.5rem;
}
</style>
