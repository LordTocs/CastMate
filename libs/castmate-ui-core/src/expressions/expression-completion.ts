import { ExpressionNode, getExpressionNodeOutputSchema, Schema, SchemaMeta } from "castmate-schema"
import { computed, MaybeRefOrGetter, toValue } from "vue"
import { PluginStore, usePluginStore } from "../main"
import fuzzysort from "fuzzysort"
import { nanoid } from "nanoid/non-secure"

import _flatten from "lodash/flatten"

export interface ExpressionNodeSuggestion {
	node: ExpressionNode
	searchText: string
}

export function useBaseExpressionSuggestions() {
	const pluginStore = usePluginStore()

	return computed<ExpressionNodeSuggestion[]>(() => {
		const result: ExpressionNodeSuggestion[] = []

		for (const [pluginId, plugin] of pluginStore.pluginMap) {
			for (const stateName in plugin.spec.state.properties) {
				const stateSchema = plugin.spec.state.properties[stateName]

				//Don't suggest a non-viewable schema item
				if (stateSchema.view == false) continue

				result.push({
					node: {
						id: nanoid(),
						plugin: "castmate",
						type: "state",
						config: {
							plugin: pluginId,
							state: stateName,
						},
						operands: [],
					},
					searchText: `${pluginId}.${stateName}`,
				})
			}
		}

		console.log("Base Suggestions", result)
		return result
	})
}

function expandPropertySuggestion(suggestion: ExpressionNodeSuggestion) {
	const result = [suggestion]

	const suggestionSchema = getExpressionNodeOutputSchema(suggestion.node)
	if (!suggestionSchema) return result

	for (const [key, schema] of SchemaMeta.enumerateProperties(suggestionSchema)) {
		const node: ExpressionNode = {
			id: nanoid(),
			plugin: "castmate",
			type: "property",
			config: {
				property: key,
			},
			operands: [suggestion.node],
		}

		const suggestedNode: ExpressionNodeSuggestion = {
			node,
			searchText: `${suggestion.searchText[0]}.${key}`, //TODO: Use translated name and description
		}

		result.push(...expandPropertySuggestion(suggestedNode))
	}

	// console.log("Expanded", result)

	return result
}

function expandBaseValueSuggestion(suggestion: ExpressionNodeSuggestion, pluginStore: PluginStore) {
	const result = [...expandPropertySuggestion(suggestion)]

	console.log("Expand2", result)

	return result
}

export function useExpandedExpressionValues(filterText: MaybeRefOrGetter<string>) {
	const baseValues = useBaseExpressionSuggestions()
	const pluginStore = usePluginStore()

	return computed<ExpressionNodeSuggestion[]>(() => {
		const expanded = _flatten(
			baseValues.value.map((s) => expandBaseValueSuggestion(s, pluginStore)).filter((v) => v != undefined)
		)

		console.log("all", expanded)

		const filterValue = toValue(filterText)

		if (filterValue && filterValue.length > 0) {
			const result = fuzzysort.go(toValue(filterText), expanded, {
				keys: ["searchText"],
			})

			console.log("Fuzzing!", result)

			return result.map((r) => r.obj)
		}

		return expanded
	})
}
