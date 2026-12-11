<template>
	<div class="flex flex-column">
		<div>
			<pre>{{
				util.inspect(editor.rootData, {
					depth: 10,
					compact: false,
				})
			}}</pre>
		</div>
	</div>
	<div class="user-div" v-for="[id, user] in editor.editor.editingUsers" :key="id">
		<div style="margin-right: 1rem">{{ id }}</div>
		<div>
			<div>Path: {{ user.focusPath }}</div>
			<div>
				Selection:
				<pre>{{ user.selection }}</pre>
			</div>
		</div>
	</div>
	<div>
		<pre v-for="stackItem in editor.editor.editStack.undoStack">{{
			util.inspect(stackItem, {
				depth: 50,
				compact: false,
			})
		}}</pre>
	</div>
	<data-path-view-debug
		path=""
		parent-path=""
		:path-view="editor.editor.view"
		:root="editor.dataBinding"
		:path-binding="editor.dataBinding.rootPath"
	/>
</template>

<script setup lang="ts">
import util from "util"
import { UIDataEditor } from "../../../main"
import DataPathViewDebug from "./DataPathViewDebug.vue"

import DebugData from "../../debug/DebugData.vue"

const props = defineProps<{
	editor: UIDataEditor
}>()
</script>

<style scoped>
.user-div {
	display: flex;
	flex-direction: row;
}
</style>
