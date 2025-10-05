import type { OneOf3 } from "space.types"
import type { Word, FromEdge, ToEdge, Edge } from "./types.d.ts"

export function equalObj(obj1: Record<any, unknown>, obj2: Record<any, unknown>): boolean {
	if (Object.keys(obj1).length !== Object.keys(obj2).length) return false

	for (const key in obj1) {
		if (obj1[key] !== obj2[key]) return false
	}

	return true
}

export function softEqualEdges(edge1: OneOf3<FromEdge, ToEdge, Edge>, edge2: OneOf3<FromEdge, ToEdge, Edge>): boolean {
	const common = edge1.id === edge2.id && edge1.sequence === edge2.sequence

	// if (typeof edge2.from === "undefined") console.log(edge1, edge2)

	// edge1 is ToEdge
	if (typeof edge1.from === "undefined") return common && edge1.to === edge2.to
	// edge1 is FromEdge
	else if (typeof edge1.to === "undefined") return common && edge1.from === edge2.from
	// edge1 is ToEdge
	else if (typeof edge2.from === "undefined") return common && edge2.to === edge1.to
	// edge2 is FromEdge
	else if (typeof edge2.to === "undefined") return common && edge2.from === edge1.from
	// Edge
	else return common && edge1.to === edge2.to && edge1.from === edge2.from
}

export function equalEdges(edge1: OneOf3<FromEdge, ToEdge, Edge>, edge2: OneOf3<FromEdge, ToEdge, Edge>): boolean {
	// Check the length of each one
	if (Object.keys(edge1).length !== Object.keys(edge2).length) return false

	const common = edge1.id === edge2.id && edge1.sequence === edge2.sequence

	// ToEdge
	if (typeof edge1.from === "undefined") {
		if (typeof edge2.from === "undefined") return common && edge1.to === edge2.to
		else return false
	}
	// FromEdge
	else if (typeof edge1.to === "undefined") {
		if (typeof edge2.to === "undefined") return common && edge1.from === edge2.from
		else return false
	}
	// Edge
	// They are the same length, so no need to check if edge2 doesn't have from or to
	else return common && edge1.to === edge2.to && edge1.from === edge2.from
}

export function isFromEdge(edge: OneOf3<FromEdge, ToEdge, Edge>): edge is FromEdge {
	return typeof edge.to === "undefined"
}

export function isToEdge(edge: OneOf3<FromEdge, ToEdge, Edge>): edge is ToEdge {
	return typeof edge.from === "undefined"
}

export function isEdge(edge: OneOf3<FromEdge, ToEdge, Edge>): edge is Edge {
	return typeof edge.to !== "undefined" && typeof edge.from !== "undefined"
}

export function permutation(word: Word): Word[] {
	const result: Word[] = []

	function permute(currentArr: Word, remainingArr: Word) {
		// Base case: if there are no remaining elements, a complete permutation is formed.
		if (remainingArr.length === 0) {
			result.push(currentArr)
			return
		}

		// Recursive step: iterate through the remaining elements
		for (let i = 0; i < remainingArr.length; i++) {
			const nextElement = remainingArr[i]
			const newCurrentArr = currentArr + nextElement // Add the next element
			const newRemainingArr = remainingArr.slice(0, i) + remainingArr.slice(i + 1) // Remove the chosen element

			permute(newCurrentArr, newRemainingArr) // Recurse with the updated arrays
		}
	}

	permute("", word) // Start the recursion with an empty current array and the full input array
	return result
}