import { Color } from "../data/color"
import { defineEditorEvent, defineRawEditorEvent, defineRawEditorFunction } from "../editor/editor"
import { ExpressionNodeSpecification } from "../expression/expression"
import { S } from "../schema/schema-index"
import { SchemaObject, TSchemaProperties } from "../schema/schema-object"

export interface PluginBaseSpecification {
	id: string
	color: Color
	dependencies: PluginDependency[]
	settings: SchemaObject<TSchemaProperties>
	secrets: SchemaObject<TSchemaProperties>
	state: SchemaObject<TSchemaProperties>
	expressionNodes: Map<string, ExpressionNodeSpecification>
}

export interface PluginSpecification<
	TSettings extends TSchemaProperties,
	TSecrets extends TSchemaProperties,
	TState extends TSchemaProperties
> extends PluginBaseSpecification {
	settings: SchemaObject<TSettings>
	secrets: SchemaObject<TSecrets>
	state: SchemaObject<TState>
}

export interface PluginDesc<
	TSettings extends TSchemaProperties,
	TSecrets extends TSchemaProperties,
	TState extends TSchemaProperties
> {
	id: string
	color: Color
	settings: TSettings
	secrets: TSecrets
	state: TState
	dependencies?: PluginDependency[]
}

//TODO: Maybe make this versioned?
export type PluginDependency = string

const allPlugins = new Map<string, PluginBaseSpecification>()

export function definePlugin<
	TSettings extends TSchemaProperties,
	TSecrets extends TSchemaProperties,
	TState extends TSchemaProperties
>(desc: PluginDesc<TSettings, TSecrets, TState>): PluginSpecification<TSettings, TSecrets, TState> {
	const result: PluginSpecification<TSettings, TSecrets, TState> = {
		id: desc.id,
		color: desc.color,
		settings: S.Object(desc.settings),
		secrets: S.Object(desc.secrets),
		state: S.Object(desc.state),
		dependencies: desc.dependencies ?? [],
		expressionNodes: new Map(),
	}

	allPlugins.set(result.id, result)

	return result
}

export interface PluginInitializationData {
	settings: Record<string, any>
	secrets: Record<string, any>
	state: Record<string, any>
}

export const updatePluginStateEvent = defineRawEditorEvent<
	(plugin: string, settingPath: string, settingValue: any) => void
>("plugins", "updateSetting")

export const updatePluginSettingEvent = defineRawEditorEvent<
	(plugin: string, settingPath: string, settingValue: any) => void
>("plugins", "updateSetting")

export const initPluginDataEvent = defineRawEditorEvent<(pluginId: string, data: PluginInitializationData) => void>(
	"plugins",
	"init"
)

export interface LoadedPluginsInfo {
	[id: string]: PluginInitializationData
}

export const getLoadedPluginsFunc = defineRawEditorFunction<() => LoadedPluginsInfo>("plugins", "getLoadedPlugins")

export const testPlugin = definePlugin({
	id: "test",
	color: "#000000",
	settings: {
		testSetting: S.String(),
	},
	secrets: {},
	state: {
		a: S.Number(),
		b: S.Color(),
		c: S.Array(S.String()),
	},
})

export function getPluginSpecification(pluginId: string) {
	return allPlugins.get(pluginId)
}

export function getAllPluginSpecificatiosn() {
	return [...allPlugins.values()]
}
