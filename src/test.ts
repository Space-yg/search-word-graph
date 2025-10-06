import { wordsGraph } from "./init.js"

const wordToAutocomplete = "screen"
console.time("autocomplete")
const autocompleteEdges = wordsGraph.autocomplete(wordToAutocomplete)
console.timeEnd("autocomplete")

// console.log(autocompleteEdges)

// console.log(wordToAutocomplete.slice(0, -1) + wordsGraph.complete(autocompleteEdges.values().toArray()[1]!))

console.time("complete")
for (const autocompleteEdge of autocompleteEdges) {
	console.log(wordToAutocomplete.slice(0, -2) + wordsGraph.complete(autocompleteEdge))
}
console.timeEnd("complete")

// console.time("autocomplete")
// const autocompleteEdges = wordsGraph.autocompleteStream(wordToAutocomplete)
// console.timeEnd("autocomplete")

// // console.log(autocompleteEdges.next().value)
// // console.log(autocompleteEdges.next().value)
// // console.log(autocompleteEdges.next().value)
// // console.log(autocompleteEdges.next().value)

// console.time("complete")
// for (const autocompleteEdge of autocompleteEdges) {
// 	console.log(wordToAutocomplete.slice(0, -2) + wordsGraph.complete(autocompleteEdge))
// }
// console.timeEnd("complete")