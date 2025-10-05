import type { Edge } from "./types.d.ts"
import WordsGraph from "./WordsGraph.js"

console.time("Init Graph")

// Get all the words from the file
const wordsFromFile: string = await Bun.file("../../Useful Stuff/English Words.txt").text()
const words: string[] = wordsFromFile.split("\r\n")

// Create the graph
export const wordsGraph = new WordsGraph()

// Add all the letters in the English language to the graph
for (const letter of "abcdefghijklmnopqrstuvwxyz") {
	wordsGraph.addVertex(letter)
}

//// Add all the words to graph
// For each word...
let wordId = 0
let edges: Omit<Edge, "next">[]
for (const word of words) {
	if (word.length === 1) continue

	edges = []

	// For each letter in the word...
	for (let i = 1; i < word.length; i++) {
		edges.push({
			id: wordId,
			sequence: i - 1,
			from: word[i - 1]!,
			to: word[i]!,
		})
	}

	wordsGraph.addEdges(edges)

	wordId++
}

console.timeEnd("Init Graph")