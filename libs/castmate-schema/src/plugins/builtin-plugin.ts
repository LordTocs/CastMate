import { S } from "../schema/schema-base"
import { definePlugin } from "./plugins"

export const CastMateBuiltInPlugin = definePlugin({
	id: "castmate",
	color: "#DE84FF",
	secrets: {},
	settings: {
		port: S.Number({ min: 1, max: 65535, default: 8080 }),
	},
	state: {
		testNum: S.Number({ min: -10, max: 10 }),
		foo: S.String(),
		bar: S.String(),
		coz: S.Boolean(),
		dop: S.Duration(),
		oop: S.Object({
			a: S.String(),
			b: S.String(),
			c: S.String(),
		}),
	},
})
