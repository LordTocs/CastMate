import {
	EditorEventSpec,
	EditorFunctionSpec,
	MaybePromise,
	RawEditorEventSpec,
	RawEditorFunctionSpec,
	Schema,
	SchemaArgTypes,
	SchemaFunction,
	SchemaType,
} from "castmate-schema"
import { BrowserWindow, ipcMain } from "electron"
import { getService, Service } from "../util/service"
import { app } from "electron"
import { rawify } from "../reactivity/reactivity"
import _cloneDeep from "lodash/cloneDeep"

interface EditorProvider {
	type: string
}

interface EditorCommunicator {
	type: string
	id: string
	sendEvent(plugin: string, id: string, ...args: any[]): Promise<void>
}

interface IPCEditorProvider {
	type: "ElectronIPC"
	windows: Map<string, IPCEditorCommunicator>
}

interface IPCEditorCommunicator extends EditorCommunicator {
	type: "ElectronIPC"
	window: BrowserWindow
}

function getIpcEditorCommunicator(window: BrowserWindow): IPCEditorCommunicator {
	return {
		id: `electron_${window.id}`,
		type: "ElectronIPC",
		window,
		async sendEvent(plugin, id, ...args) {
			try {
				window.webContents.send(`editorEvent`, plugin, id, ...args)
			} catch (err) {}
		},
	}
}

export function createIpcEditorProvider(): IPCEditorProvider {
	const provider: IPCEditorProvider = {
		type: "ElectronIPC",
		windows: new Map(),
	}

	app.on("browser-window-created", (event, window) => {
		const communicator = getIpcEditorCommunicator(window)

		getService(EditorService).registerEditor(communicator)
		provider.windows.set(communicator.id, communicator)

		window.on("closed", () => {
			provider.windows.delete(communicator.id)

			getService(EditorService).unregisterEditor(communicator.id)
		})
	})

	ipcMain.handle("editorFuncRaw", async (event, plugin: string, name: string, ...args: any[]) => {
		const id = `electron_${event.sender.id}`

		const result = await getService(EditorService).handleRawEditorFuncCall(id, plugin, name, ...args)

		//Clone result to get rid of proxy references, ipc doesn't seem to handle them
		return _cloneDeep(result)
	})

	ipcMain.handle("editorFunc", async (event, plugin: string, name: string, ...args: any[]) => {
		const id = `electron_${event.sender.id}`

		const result = await getService(EditorService).handleEditorFuncCall(id, plugin, name, ...args)

		//Clone result to get rid of proxy references, ipc doesn't seem to handle them
		return _cloneDeep(result)
	})

	return provider
}

export class EditorService {
	private providers = new Map<string, EditorProvider>()
	private editors = new Map<string, EditorCommunicator>()
	private functions = new Map<string, EditorFunctionImpl>()
	private rawFunctions = new Map<string, RawEditorFunctionImpl>()

	constructor() {
		console.log("CREATE EDITOR SERVICE")
	}

	get allEditors() {
		//TODO: Enable the new range map()?
		return [...this.editors.values()]
	}

	registerEditorProvider(provider: EditorProvider) {
		if (this.providers.has(provider.type)) {
			throw new Error(`${provider.type} Editor Provider already exists`)
		}

		this.providers.set(provider.type, provider)
	}

	unregisterEditorProvider(provider: EditorProvider) {
		this.providers.delete(provider.type)
	}

	registerEditor(editor: EditorCommunicator) {
		if (this.editors.has(editor.id)) {
			throw new Error(`${editor.id} Editor already exists`)
		}

		this.editors.set(editor.id, editor)
	}

	unregisterEditor(id: string) {
		this.editors.delete(id)
	}

	registerEditorFunc(func: EditorFunctionImpl) {
		const slug = `${func.spec.plugin}_${func.spec.id}`
		if (this.functions.has(slug)) {
			throw new Error(`${func.spec.plugin}'s ${func.spec.id} editor function already exists.`)
		}
		this.functions.set(slug, func)
	}

	unregisterEditorFunc(func: EditorFunctionImpl) {
		const slug = `${func.spec.plugin}_${func.spec.id}`
		this.functions.delete(slug)
	}

	registerRawEditorFunc(func: RawEditorFunctionImpl) {
		const slug = `${func.spec.plugin}_${func.spec.id}`
		if (this.functions.has(slug)) {
			throw new Error(`${func.spec.plugin}'s ${func.spec.id} editor function already exists.`)
		}
		this.rawFunctions.set(slug, func)
	}

	unregisterRawEditorFunc(func: RawEditorFunctionImpl) {
		const slug = `${func.spec.plugin}_${func.spec.id}`
		this.rawFunctions.delete(slug)
	}

	async handleEditorFuncCall(editorId: string, plugin: string, name: string, ...args: any[]) {
		const slug = `${plugin}_${name}`
		const editor = this.editors.get(editorId)
		const func = this.functions.get(slug)

		if (!editor) throw new Error(`Missing Editor ${editorId}`)
		if (!func) throw new Error(`Missing Func ${slug}`)

		//@ts-expect-error
		const result = await func.handler(editor, ...args)

		return result
	}

	async handleRawEditorFuncCall(editorId: string, plugin: string, name: string, ...args: any[]) {
		const slug = `${plugin}_${name}`
		const editor = this.editors.get(editorId)
		const func = this.rawFunctions.get(slug)

		if (!editor) throw new Error(`Missing Editor ${editorId}`)
		if (!func) throw new Error(`Missing Func ${slug}`)

		const result = await func.handler(editor, ...args)

		console.log("RESULT", result.castmate)

		return result
	}
}

export type EditorFunction<TEditorFunc extends EditorFunctionSpec> = (
	editor: EditorCommunicator,
	...args: SchemaArgTypes<TEditorFunc["schema"]["args"]>
) => Promise<SchemaType<TEditorFunc["schema"]["returns"]>>

interface EditorFunctionImpl<TEditorFunc extends EditorFunctionSpec = EditorFunctionSpec> {
	spec: TEditorFunc
	handler: EditorFunction<TEditorFunc>
}

export function implementEditorFunction<TEditorFunc extends EditorFunctionSpec>(
	spec: TEditorFunc,
	handler: EditorFunction<TEditorFunc>
) {
	const func = {
		spec,
		handler,
	} as EditorFunctionImpl<TEditorFunc>

	//TODO: init handlers

	getService(EditorService).registerEditorFunc(func)
}

type EditorEventCallerFunc<TEditorEvent extends EditorEventSpec<Schema[]>> = (
	...args: SchemaArgTypes<TEditorEvent["schema"]>
) => Promise<void>

type EditorEventCaller<TEditorEvent extends EditorEventSpec<Schema[]>> = EditorEventCallerFunc<TEditorEvent> & {
	send(comm: EditorCommunicator, ...args: SchemaArgTypes<TEditorEvent["schema"]>): Promise<void>
}

interface RawEditorFunctionImpl<TFunc extends (...args: any[]) => any = (...args: any[]) => any> {
	spec: RawEditorEventSpec<TFunc>
	handler: (...args: Parameters<TFunc>) => MaybePromise<ReturnType<TFunc>>
}

export function implementRawEditorFunc<TFunc extends (...args: any[]) => any>(
	spec: RawEditorEventSpec<TFunc>,
	handler: (...args: Parameters<TFunc>) => MaybePromise<ReturnType<TFunc>>
) {
	const func = {
		spec,
		handler,
	} as RawEditorFunctionImpl

	//TODO: onLoad() and onUnload()????

	getService(EditorService).registerRawEditorFunc(func)
}

export function useEditorEvent<TEditorEvent extends EditorEventSpec<Schema[]>>(
	spec: TEditorEvent
): EditorEventCaller<TEditorEvent> {
	const result = async (...args: SchemaArgTypes<TEditorEvent["schema"]>) => {
		const promises = getService(EditorService).allEditors.map((comm) => {
			//TODO: Serialize args
			return comm.sendEvent(spec.plugin, spec.id, ...args)
		})

		await Promise.allSettled(promises)
	}

	result.send = async (comm: EditorCommunicator, ...args: SchemaArgTypes<TEditorEvent["schema"]>) => {
		await comm.sendEvent(spec.plugin, spec.id, ...args)
	}

	return result
}

export function useEditorRawEvent<TFunc extends (...args: any[]) => void>(spec: RawEditorEventSpec<TFunc>) {
	const result = async (...args: Parameters<TFunc>) => {
		const promises = getService(EditorService).allEditors.map((comm) => {
			//TODO: Serialize args
			return comm.sendEvent(spec.plugin, spec.id, ...args)
		})

		await Promise.allSettled(promises)
	}

	result.send = async (comm: EditorCommunicator, ...args: Parameters<TFunc>) => {
		await comm.sendEvent(spec.plugin, spec.id, ...args)
	}

	return result
}
