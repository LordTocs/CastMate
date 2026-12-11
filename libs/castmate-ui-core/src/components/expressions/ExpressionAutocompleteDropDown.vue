<template>
	<drop-down-panel :container="container" v-model="open">
		<ul class="p-select-list">
			<expression-autocomplete-item
				v-for="(suggestion, i) in expVals"
				:key="suggestion.node.id"
				:suggestion="suggestion"
				@click="onItemSelect($event, suggestion)"
				:focused="suggestion.node.id == focusedId"
			/>
		</ul>
	</drop-down-panel>
</template>

<script setup lang="ts">
import { Schema } from "castmate-schema"
import DropDownPanel from "../ui/base-components/autocomplete/DropDownPanel.vue"
import { ExpressionNodeSuggestion, useExpandedExpressionValues } from "../../expressions/expression-completion.ts"
import ExpressionAutocompleteItem from "./ExpressionAutocompleteItem.vue"
import { onMounted, watch } from "vue"
import { usePropagationStop } from "../../main.ts"
const open = defineModel<boolean>("open", { required: true })
const focusedId = defineModel<string>("focusedId")

const props = defineProps<{
	suggestionText?: string
	container: HTMLElement | undefined | null
	schema?: Schema
}>()

const emit = defineEmits(["select", "closed"])

const stopPropagation = usePropagationStop()

const expVals = useExpandedExpressionValues(() => props.suggestionText ?? "")

onMounted(() => {
	watch(open, (val, oldVal) => {
		if (val && !oldVal) {
			focusedId.value = undefined
		}
	})
})

function close() {
	open.value = false
	emit("closed")
}

function onItemSelect(ev: MouseEvent, item: ExpressionNodeSuggestion) {
	if (ev.button != 0) return

	emit("select", item)
	close()
	stopPropagation(ev)
	ev.preventDefault()
}

function selectFocusedItem(ev: Event) {
	let item = expVals.value.find((e) => e.node.id == focusedId.value)

	if (item) {
		stopPropagation(ev)
		ev.preventDefault()
		emit("select", item)
		close()
	}
}

function focusNextItem(ev: Event) {
	const index = expVals.value.findIndex((e) => e.node.id == focusedId.value)
	if (index >= 0) {
		const nextIndex = Math.min(index + 1, expVals.value.length - 1)
		focusedId.value = expVals.value[nextIndex].node.id
	}

	stopPropagation(ev)
	ev.preventDefault()
}

function focusPrevItem(ev: Event) {
	const index = expVals.value.findIndex((e) => e.node.id == focusedId.value)
	if (index >= 0) {
		const nextIndex = Math.max(index - 1, 0)
		focusedId.value = expVals.value[nextIndex].node.id
	}

	stopPropagation(ev)
	ev.preventDefault()
}

defineExpose({
	handleKeyEvent(ev: KeyboardEvent) {
		if (ev.key == "ArrowDown") {
			focusNextItem(ev)
		} else if (ev.key == "ArrowUp") {
			focusPrevItem(ev)
		} else if (ev.key == "Enter") {
			selectFocusedItem(ev)
		} else if (ev.key == "Escape") {
			close()
			ev.preventDefault()
			stopPropagation(ev)
		}
	},
})
</script>
