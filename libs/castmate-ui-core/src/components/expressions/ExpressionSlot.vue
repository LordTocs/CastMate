<template>
	<div class="expression-slot-outer">
		<div class="expression-slot-edit" :contenteditable="true" ref="expressionSlotEdit">
			<component v-if="nodeComponent" :is="nodeComponent" :node="model" />
			<template v-else>
				{{ model }}
			</template>
		</div>
		<expression-autocomplete-drop-down :container="expressionSlotEdit" v-model:open="focused" />
	</div>
</template>

<script setup lang="ts">
import { isExpressionNode, S, Schema } from "castmate-schema"
import { computed, ref, useTemplateRef } from "vue"
import {
	EditorSelectionRange,
	getExpressionNodeMetaData,
	useContentEditable,
	useExpressionNodeMetaData,
	usePluginStore,
} from "../../main"
import ExpressionAutocompleteDropDown from "./ExpressionAutocompleteDropDown.vue"

const props = withDefaults(
	defineProps<{
		schema?: Schema
	}>(),
	{
		schema: () => S.Any(),
	}
)

const model = defineModel<any>()

const expressionSlotEdit = useTemplateRef("expressionSlotEdit")

const selection = ref<EditorSelectionRange[]>([])

const pluginStore = usePluginStore()

const nodeComponent = computed(() => {
	if (!isExpressionNode(model.value)) {
		console.log(model.value, "is not a node")
		return undefined
	}
	const meta = getExpressionNodeMetaData(model.value, pluginStore)
	if (!meta) {
		console.log("MetaData is missing for", model.value)
	}

	if (!meta?.component) {
		console.log("MetaData missing component!", meta)
	}
	return meta?.component
})

const focused = ref(false)

//const { focused } = useContentEditable(model, expressionSlotEdit, selection, (newModel, changes) => {})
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
