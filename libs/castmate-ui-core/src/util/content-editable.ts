import { Ref, MaybeRefOrGetter, toValue, ref, nextTick } from "vue"
import { useEventListener } from "@vueuse/core"

export function isNodeTextReadable(node: Node | null | undefined) {
	if (!node) return false
	if (node.nodeType == Node.COMMENT_NODE) return false
	return true
}

export function isTextNode(node: Node | null | undefined): node is Node & { textContent: string } {
	if (!node) return false
	if (node.nodeType == Node.TEXT_NODE) return true
	return false
}

export function isNodeAnElement(node: Node | null | undefined): node is HTMLElement {
	if (!node) return false
	return node.nodeType == Node.ELEMENT_NODE
}

export function getSelectionRelative(parentElement: HTMLElement, selection: Selection | null): number | undefined {
	if (!selection) return undefined

	const range = selection.getRangeAt(0)

	if (!range) return undefined

	const currentNode = range.startContainer
	const selectionPosition = range.startOffset

	if (!currentNode) {
		return undefined
	}

	if (!parentElement.contains(currentNode ?? null)) {
		return undefined
	}

	if (currentNode == parentElement) {
		return selectionPosition
	}

	return selectionPosition + getDocumentOffset(parentElement, currentNode)
}

function getDocumentOffset(parentElement: HTMLElement, currentNode: Node | null): number {
	if (!currentNode) return 0

	if (currentNode == parentElement) {
		return 0
	}

	let selectionOffset = 0

	//console.log("GDO", parentElement, currentNode)

	for (let prevSibling = currentNode.previousSibling; prevSibling; prevSibling = prevSibling.previousSibling) {
		if (prevSibling.textContent && isNodeTextReadable(prevSibling)) {
			//console.log("Offset prev sibling", prevSibling, prevSibling.textContent.length)
			selectionOffset += prevSibling.textContent.length
		} else if (prevSibling.nodeValue) {
			// selectionPosition += prevSibling.nodeValue.length
		}
	}

	// console.log ("Local Final", selectionPosition)

	return selectionOffset + (getDocumentOffset(parentElement, currentNode.parentNode) ?? 0)
}
interface NodeAndOffset {
	node: Node
	offset: number
}

function getNodeAndOffset(node: Node, offset: number): NodeAndOffset | undefined {
	//console.log("GNAO", node, offset, node.childNodes)
	if (isTextNode(node) && node.textContent && node.textContent.length > offset) {
		//console.log("FOUND", node, offset)
		return { node, offset }
	}

	let childTotalOffset = 0
	for (const child of node.childNodes) {
		const localOffset = offset - childTotalOffset

		if (localOffset < 0) break

		//

		if (isTextNode(child)) {
			//console.log("Checking Text", child, offset, childTotalOffset, localOffset)
			if (localOffset < child.textContent.length) {
				return getNodeAndOffset(child, localOffset)
			} else {
				//console.log("Looking Node Right", childTotalOffset, child.textContent.length)
				childTotalOffset += child.textContent.length
			}
		} else if (isNodeAnElement(child)) {
			//console.log("Checking Element", child, offset, childTotalOffset, localOffset)
			if (localOffset < child.innerText.length) {
				return getNodeAndOffset(child, localOffset)
			} else {
				//console.log("Looking Elem Right", childTotalOffset, child.innerText.length)
				childTotalOffset += child.innerText.length
			}
		}
	}
}

export interface EditorSelectionRange {
	start: number
	end: number
}

function getDocumentSelectionRanges(container: HTMLElement | null | undefined): EditorSelectionRange[] {
	const selection = document.getSelection()
	if (!selection || !container) return []

	const result = new Array<EditorSelectionRange>()

	for (let i = 0; i < selection.rangeCount; ++i) {
		const range = selection.getRangeAt(i)

		if (!range) continue

		const startDocumentOffset = getDocumentOffset(container, range.startContainer)
		const start = range.startOffset + startDocumentOffset

		let endDocumentOffset = startDocumentOffset
		if (range.endContainer !== range.startContainer) {
			endDocumentOffset = getDocumentOffset(container, range.endContainer)
		}
		const end = range.endOffset + endDocumentOffset

		result.push({ start, end })
	}

	return result
}

function applyDocumentSelectionRanges(container: HTMLElement | null | undefined, ranges: EditorSelectionRange[]) {
	if (!container) return
	const selection = document.getSelection()
	if (!selection) return

	while (selection.rangeCount < ranges.length) {
		selection.addRange(new Range())
	}

	for (let i = 0; i < ranges.length; ++i) {
		const range = ranges[i]
		const selRange = selection.getRangeAt(i)

		const start = getNodeAndOffset(container, range.start)
		const end = getNodeAndOffset(container, range.end)

		if (start && end) {
			selRange.setStart(start.node, start.offset)
			selRange.setEnd(end.node, end.offset)
		}
	}

	while (selection.rangeCount > ranges.length) {
		selection.removeRange(selection.getRangeAt(selection.rangeCount - 1))
	}
}

export interface ChangedRange {
	fromA: number
	toA: number
	fromB: number
	toB: number
}

export function useContentEditable(
	model: Ref<string>,
	container: MaybeRefOrGetter<HTMLElement | null | undefined>,
	selection: Ref<EditorSelectionRange[]>,
	onMutation: (newModel: string, changes: ChangedRange[]) => any
) {
	const focused = ref(false)

	useEventListener(container, "focus", (ev) => {
		console.log("focused")
		focused.value = true
	})

	useEventListener(container, "blur", (ev) => {
		console.log("blurred")
		focused.value = false
		selection.value = []
	})

	const updateSelection = () => {
		selection.value = getDocumentSelectionRanges(toValue(container))
		//console.log("Sel", selection.value[0])
	}

	useEventListener(container, "beforeinput", (ev) => {
		const containerElem = toValue(container)
		if (!containerElem) return

		ev.preventDefault()
		ev.stopImmediatePropagation()

		let insertData: string | undefined = undefined
		if (ev.inputType == "insertLineBreak") {
			insertData = "\n"
		} else if (ev.data != null) {
			insertData = ev.data
		} else if (ev.dataTransfer) {
			if (ev.dataTransfer.types.includes("text/plain")) {
				insertData = ev.dataTransfer.getData("text/plain")
			}
		}

		const targetRanges = ev.getTargetRanges()
		const range = targetRanges[0]

		// console.log("beforeInput", ev.inputType)
		//console.log("    ", JSON.stringify(insertData), ev.data, ev.dataTransfer)
		//console.log("    ", ...ev.getTargetRanges())

		if (!range) return

		const fromA = getDocumentOffset(containerElem, range.startContainer) + range.startOffset
		const toA = getDocumentOffset(containerElem, range.endContainer) + range.endOffset

		const fromB = fromA
		const toB = fromB

		const change: ChangedRange = {
			fromA,
			toA,
			fromB,
			toB,
		}

		let resultModel: string

		if (insertData != null) {
			change.toB += insertData.length
			resultModel = model.value.slice(0, change.fromA) + insertData + model.value.slice(change.toA)
		} else {
			resultModel = model.value.slice(0, change.fromA) + model.value.slice(change.toA)
		}

		// console.log("CHANGE", change, JSON.stringify(model.value), JSON.stringify(resultModel))

		model.value = resultModel
		onMutation(resultModel, [change])
		nextTick(() => {
			applyDocumentSelectionRanges(containerElem, [{ start: change.toB, end: change.toB }])
			selection.value = [{ start: change.toB, end: change.toB }]
		})
	})

	useEventListener(container, "input", (ev) => {
		console.log("input", ev)
	})

	const selectionKeys = ["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"]

	useEventListener(container, "selectstart", (ev) => {
		console.log("selectstart", ev)
	})

	useEventListener(
		() => (focused.value ? document : undefined),
		"selectionchange",
		(ev) => {
			//console.log("selectionchange", ev)
			updateSelection()
		}
	)

	// useEventListener(container, "keydown", (ev) => {
	// 	if (!selectionKeys.includes(ev.key)) {
	// 		//console.log("REJECT KEY", ev.key)
	// 		return
	// 	}
	// 	nextTick(() => {
	// 		selection.value = getDocumentSelectionRanges(toValue(container))
	// 	})

	// 	console.log("KEY EV: ", ev.key, selection.value[0].start)
	// })

	return {
		focused,
	}
}

interface LocalIndex {
	outerIndex: number
	innerIndex: number
}

function getLocalIndex(node: Node, offset: number, parent: HTMLElement): LocalIndex | undefined {
	if (node == parent) return { outerIndex: offset, innerIndex: 0 }

	let sib: ChildNode | null | undefined = parent.firstChild
	for (let i = 0; i < parent.childNodes.length; ++i) {
		if (sib == node) return { outerIndex: i, innerIndex: offset }
		sib = sib?.nextSibling
	}
}

function domRangeToExpressionStringRange(domRange: StaticRange, parentElement: HTMLElement) {
	return {
		from: getLocalIndex(domRange.startContainer, domRange.startOffset, parentElement),
		to: getLocalIndex(domRange.endContainer, domRange.endOffset, parentElement),
	}
}

export function useContentEditable2(
	container: MaybeRefOrGetter<HTMLElement | null | undefined>,
	model: Ref<string | undefined>
) {
	const focused = ref(false)

	useEventListener(container, "focus", (ev) => {
		console.log("focused")
		focused.value = true
	})

	useEventListener(container, "blur", (ev) => {
		console.log("blurred")
		focused.value = false
		// selection.value = []
	})

	useEventListener(container, "beforeinput", (ev) => {
		const containerElem = toValue(container)
		if (!containerElem) return

		if (ev.target != containerElem) return

		//ev.preventDefault()
		ev.stopImmediatePropagation()

		let insertData: string | undefined = undefined
		if (ev.inputType == "insertLineBreak") {
			insertData = "\n"
		} else if (ev.data != null) {
			insertData = ev.data
		} else if (ev.dataTransfer) {
			if (ev.dataTransfer.types.includes("text/plain")) {
				insertData = ev.dataTransfer.getData("text/plain")
			}
		}

		const targetRanges = ev.getTargetRanges()
		const range = targetRanges[0]

		// console.log("beforeInput", ev.inputType)
		//console.log("    ", JSON.stringify(insertData), ev.data, ev.dataTransfer)
		//console.log("    ", ...ev.getTargetRanges())

		if (!range) return

		const expRange = domRangeToExpressionStringRange(range, containerElem)

		console.log("beforeInput", ev.inputType, ev.dataTransfer, range, expRange)

		let resultModel: string | undefined

		const fromA = expRange.from?.innerIndex ?? 0
		const toA = expRange.to?.innerIndex ?? 0

		const fromB = fromA
		let toB = toA

		if (model.value != null) {
			if (insertData != null) {
				toB += insertData.length
				resultModel = model.value.slice(0, fromA) + insertData + model.value.slice(toA)
			} else {
				resultModel = model.value.slice(0, fromA) + model.value.slice(toA)
			}
		} else {
			resultModel = insertData
		}

		// // console.log("CHANGE", change, JSON.stringify(model.value), JSON.stringify(resultModel))

		model.value = resultModel
		// onMutation(resultModel, [change])
		nextTick(() => {
			applyDocumentSelectionRanges(containerElem, [{ start: toB, end: toB }])
		})
	})

	useEventListener(
		() => (focused.value ? document : undefined),
		"selectionchange",
		(ev) => {
			//console.log("selectionchange", ev)
			// updateSelection()

			console.log("SELECTION CHANGED!")
		}
	)

	return {
		focused,
	}
}
