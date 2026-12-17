import { PropertyExpressionNode, StateExpressionNode } from "castmate-schema"
import { registerExpressionNodeComponent } from "castmate-ui-core"
import StateExpressionNodeComponent from "../components/expressions/StateExpressionNodeComponent.vue"
import PropertyExpressionNodeComponent from "../components/expressions/PropertyExpressionNodeComponent.vue"

export async function initializeBuiltIn() {
	console.log("initialize built in")
	registerExpressionNodeComponent(StateExpressionNode, StateExpressionNodeComponent)
	registerExpressionNodeComponent(PropertyExpressionNode, PropertyExpressionNodeComponent)
}
