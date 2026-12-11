<template>
	<div class="expression-slot-outer">
		<div class="expression-slot-edit" :contenteditable="true" ref="expressionSlotEdit">{{ model }}</div>
		<expression-autocomplete-drop-down
			:container="expressionSlotEdit"
			v-model:open="focused"
			:suggestion-text="model"
		/>
	</div>
</template>

<script setup lang="ts">
import { S, Schema } from "castmate-schema"
import { ref, useTemplateRef } from "vue"
import { EditorSelectionRange, useContentEditable } from "../../main"
import ExpressionAutocompleteDropDown from "./ExpressionAutocompleteDropDown.vue"

const props = withDefaults(
	defineProps<{
		schema?: Schema
	}>(),
	{
		schema: () => S.Any(),
	}
)

const model = defineModel<string>({ default: "" })

const expressionSlotEdit = useTemplateRef("expressionSlotEdit")

const selection = ref<EditorSelectionRange[]>([])

const { focused } = useContentEditable(model, expressionSlotEdit, selection, (newModel, changes) => {})
</script>

<style scoped>
.expression-slot-outer {
	background-color: var(--surface-b);
	border: solid 1px var(--surface-border);
	border-radius: var(--border-radius);

	display: inline-block;
	min-width: 10rem;
}

.expression-slot-edit {
	line-height: 1.2em;
	height: 1.2em;
}
</style>
