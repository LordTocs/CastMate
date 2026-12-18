<template>
	<scrolling-tab-body ref="body">
		<div>
			hello
			<data-input v-model="data" :schema="testSchema" />
		</div>
		<div><exp-test v-model="expstr" /> {{ expstr }}</div>
		<div><expression-slot :schema="S.Number()" v-model="tmodel" /></div>
		<div><ui-data-editor-debug :editor="editor" /></div>
	</scrolling-tab-body>
</template>

<script setup lang="ts">
import { provideUIDataEditor, ScrollingTabBody, DataInput, UiDataEditorDebug, ExpressionSlot } from "castmate-ui-core"
import { onMounted, ref, useTemplateRef } from "vue"
import { ExpressionString, S, SchemaType, StateExpressionNode } from "castmate-schema"
import ExpTest from "./ExpTest.vue"
import { nanoid } from "nanoid"

const body = useTemplateRef("body")

const testSchema = S.Object({
	a: S.Number(),
	b: S.Optional(S.Number()),
	c: S.String(),
	d: S.Optional(S.String()),
})

const data = ref<SchemaType<typeof testSchema>>({
	a: 10,
	c: "",
})

const expstr = ref<ExpressionString>([""])

const tmodel = ref<any>({
	id: nanoid(),
	operands: [],
	plugin: "castmate",
	type: "state",
	config: {
		plugin: "castmate",
		state: "testNum",
	},
} as StateExpressionNode)

const editor = provideUIDataEditor(data)
</script>

<style scoped></style>
