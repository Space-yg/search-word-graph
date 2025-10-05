import type { OneOf3 } from "space.types"
import type { Word, FromEdge, ToEdge, Edge } from "./types.d.ts"

/**
 * Checks if 2 objects are equal
 * @param obj1 The first object to check if it is equal to the second
 * @param obj2 The second object to check if it is equal to the first
 * @returns `true` if they are equal; `false` otherwise
 */
export function equalObj(obj1: Record<any, unknown>, obj2: Record<any, unknown>): boolean {
	if (Object.keys(obj1).length !== Object.keys(obj2).length) return false

	for (const key in obj1) {
		if (obj1[key] !== obj2[key]) return false
	}

	return true
}

/** All the primitive types */
type Primitive = string | number | bigint | boolean | symbol | Function | null | undefined

/**
 * Checks if 2 primitive values are equal
 * @param primitive1 The first value to check if it is equal to the second
 * @param primitive2 The second value to check if it is equal to the first
 * @returns `true` if they are equal; `false` otherwise
 */
export function equalPrimitive(primitive1: Primitive, primitive2: Primitive): boolean {
	return primitive1 === primitive2
}

/**
 * Checks if 2 values are equal
 * @param value1 The first value to check if it is equal to the second
 * @param value2 The second value to check if it is equal to the first
 * @returns `true` if they are equal; `false` otherwise
 */
export function equal(value1: any, value2: any): boolean {
	if (typeof value1 !== typeof value2) return false

	if (typeof value1 === "object") return equalObj(value1, value2)
	else return equalPrimitive(value1, value2)
}

/**
 * Check if two edges are loosely equal (Does not check if one is Edge and the other is not)
 * @param edge1 The first edge to check if it is equal to the second edge
 * @param edge2 The second edge to check if it is equal to the first edge
 * @returns `true` if they are equal; `false` otherwise
 */
export function softEqualEdges(edge1: OneOf3<FromEdge, ToEdge, Edge>, edge2: OneOf3<FromEdge, ToEdge, Edge>): boolean {
	const common = edge1.id === edge2.id && edge1.sequence === edge2.sequence && edge1.next === edge2.next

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

/**
 * Check if two edges are equal
 * @param edge1 The first edge to check if it is equal to the second edge
 * @param edge2 The second edge to check if it is equal to the first edge
 * @returns `true` if they are equal; `false` otherwise
 */
export function equalEdges(edge1: OneOf3<FromEdge, ToEdge, Edge>, edge2: OneOf3<FromEdge, ToEdge, Edge>): boolean {
	// Check the length of each one
	if (Object.keys(edge1).length !== Object.keys(edge2).length) return false

	const common = edge1.id === edge2.id && edge1.sequence === edge2.sequence && edge1.next === edge2.next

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

/**
 * Check if an edge is a FromEdge
 * @param edge The edge to check
 * @returns `true` if the edge is a FromEdge; `false` otherwise
 */
export function isFromEdge(edge: OneOf3<FromEdge, ToEdge, Edge>): edge is FromEdge {
	return typeof edge.to === "undefined"
}

/**
 * Check if an edge is a ToEdge
 * @param edge The edge to check
 * @returns `true` if the edge is a ToEdge; `false` otherwise
 */
export function isToEdge(edge: OneOf3<FromEdge, ToEdge, Edge>): edge is ToEdge {
	return typeof edge.from === "undefined"
}

/**
 * Check if an edge is an Edge
 * @param edge The edge to check
 * @returns `true` if the edge is an Edge; `false` otherwise
 */
export function isEdge(edge: OneOf3<FromEdge, ToEdge, Edge>): edge is Edge {
	return typeof edge.to !== "undefined" && typeof edge.from !== "undefined"
}

/**
 * Get all the permutations of a word
 * @param word The word to get the permutations of
 * @returns The permutations of the word
 */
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