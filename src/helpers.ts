import type { Word } from "./types.d.ts"

export function equalObj(obj1: Record<any, unknown>, obj2: Record<any, unknown>): boolean {
	if (Object.keys(obj1).length !== Object.keys(obj2).length) return false

	for (const key in obj1) {
		if (obj1[key] !== obj2[key]) return false
	}

	return true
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