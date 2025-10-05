import { wordsGraph } from "./init.js"

const wordToAutocomplete = "screen"
console.time("test")
const autocompleteEdges = wordsGraph.autocomplete(wordToAutocomplete)
console.timeEnd("test")

// console.log(autocompleteEdges)

console.time("test 2")
for (const autocompleteEdge of autocompleteEdges) {
	console.log(wordToAutocomplete.slice(0, -1) + wordsGraph.complete(autocompleteEdge))
}
console.timeEnd("test 2")