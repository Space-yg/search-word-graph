import { wordsGraph } from "./init.js"

const wordToAutocomplete = "screen"
console.time("test")
const autocompleteEdges = wordsGraph.autocomplete(wordToAutocomplete)
console.timeEnd("test")

// console.log(autocompleteEdges)

// console.log(wordToAutocomplete.slice(0, -1) + wordsGraph.complete(autocompleteEdges.values().toArray()[1]!))

console.time("test 2")
for (const autocompleteEdge of autocompleteEdges) {
	console.log(wordToAutocomplete.slice(0, -1) + wordsGraph.complete(autocompleteEdge))
}
console.timeEnd("test 2")

// const test = new Set<{ t: number }>()
// for (let i = 0; i < 1_000_000; i++) test.add({ t: i })

// console.time("object")
// for (let i = 0; i < 1_000; i++) test.values()
// console.timeEnd("object")