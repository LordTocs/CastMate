<template>
	<drop-list-item @click="emit('click', $event)" :focused="focused" :highlighted="highlighted">
		{{ suggestion.searchText }}
	</drop-list-item>
</template>

<script setup lang="ts">
import { ExpressionNodeSuggestion } from "../../expressions/expression-completion.ts"
import DropListItem from "../ui/base-components/autocomplete/DropListItem.vue"

const props = defineProps<{
	suggestion: ExpressionNodeSuggestion
	focused?: boolean
	highlighted?: boolean
}>()

const emit = defineEmits(["click"])
</script>
