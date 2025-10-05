import type { Edge, Letter, Word } from "./types.d.ts"

/** A graph that connects each letter of a set of words together */
export default class WordsGraph {
	/**
	 * All the vertices in the graph
	 */
	#vertices: Set<Letter>
	/**
	 * All the edges in the graph
	 */
	#edges: Set<Edge>

	/**
	 * All the vertices in the graph
	 */
	get vertices() { return this.#vertices }
	/**
	 * All the edges in the graph
	 */
	get edges() { return this.#edges }

	/**
	 * Construct a new WordsGraph
	 */
	constructor() {
		this.#vertices = new Set()
		this.#edges = new Set()
	}

	////////////////////////
	//// Vertex Methods ////
	////////////////////////

	/**
	 * Add a vertex to the graph
	 * @param vertex The vertex to add
	 */
	addVertex(vertex: Letter): void {
		this.#vertices.add(vertex)
	}

	/**
	 * Get all the edges connected to a vertex
	 * @param vertex The vertex to get all the edges connected to it
	 * @returns All the edges connected to a vertex
	 */
	vertexEdges(vertex: Letter): Set<Edge> {
		return new Set(this.#edges.values().filter(edge => edge.from === vertex || edge.to === vertex))
	}

	/**
	 * Get all the edges that go from a vertex
	 * @param vertex The vertex to get all the edges that go from it
	 * @returns All the edges that go from a vertex
	 */
	fromVertexEdges(vertex: Letter): Set<Edge> {
		return new Set(this.#edges.values().filter(edge => edge.from === vertex))
	}

	/**
	 * Get all the edges that go to a vertex
	 * @param vertex The vertex to get all the edges that go to it
	 * @returns All the edges that go to a vertex
	 */
	toVertexEdges(vertex: Letter): Set<Edge> {
		return new Set(this.#edges.values().filter(edge => edge.to === vertex))
	}

	//////////////////////
	//// Edge Methods ////
	//////////////////////

	/**
	 * Add an edge to the graph
	 * @param edge The edge to add
	 */
	addEdge(edge: Edge): void {
		// Check that each vertex exist in the graph
		if (!this.#vertices.has(edge.from)) throw new Error(`Vertex "${edge.from}" was not found.`)
		if (!this.#vertices.has(edge.to)) throw new Error(`Vertex "${edge.to}" was not found.`)

		// Add edge to graph
		this.#edges.add(edge)
	}

	/**
	 * Find an edge with particular specifications
	 * @param edge The edge specifications to search for
	 * @returns The edge, or `undefined` if not found
	 */
	findEdge(edge: Partial<Edge>): Edge | undefined {
		return this.#edges.values().find(e => {
			for (const key of Object.keys(edge)) {
				if (edge[key as keyof Edge] !== e[key as keyof Edge]) return false
			}
			return true
		})
	}

	/**
	 * Find all the edges that match a particular specifications
	 * @param edge The edge specifications to search the edges for
	 * @returns The edges that match the particular specifications
	 */
	findAllEdges(edge: Partial<Edge>): Set<Edge> {
		return new Set(this.#edges.values().filter(e => {
			for (const key of Object.keys(edge)) {
				if (edge[key as keyof Edge] !== e[key as keyof Edge]) return false
			}
			return true
		}))
	}

	/**
	 * Get the next edge in the sequence
	 * @param edge The edge to get the next of
	 * @returns The next edge in the sequence
	 */
	nextEdge(edge: Edge): Edge | undefined {
		// Get all the edges from the to letter, then get only the one that matches the same ID and the sequence is the next
		return this.findEdge({
			from: edge.to,
			id: edge.id,
			sequence: edge.sequence + 1
		})
	}

	//////////////////////
	//// Word Methods ////
	//////////////////////

	/**
	 * Completes a word starting from an edge
	 * @param edge The edge to start from
	 * @returns The rest of the word
	 */
	complete(edge: Edge): Word {
		let currentEdge: Edge | undefined = edge
		let word: Word = currentEdge.from

		// While the current edge exists
		while (typeof currentEdge !== "undefined") {
			// Add the to letter to the word
			word += currentEdge.to

			// Get the next edge
			currentEdge = this.nextEdge(currentEdge)
		}

		return word
	}

	/**
	 * Get all the edges of the words that can complete the word
	 * @param word The word
	 * @returns All the edges of the words that can complete the word
	 */
	autocomplete(word: Word): Set<Edge> {
		// If there are no letters, then return an empty set
		if (word.length === 0) return new Set()

		// Get all the start edges
		let edges: Set<Edge> = this.fromVertexEdges(word[0]!)

		// If the word is one letter, return all the edges from that letter
		if (word.length === 1) return edges

		// Filter the edges that has the to letter to the second character and the sequence is 0 (i.e. start of the word)
		edges = new Set(edges.values().filter(edge => edge.to === word[1] && edge.sequence === 0))

		// For each of the next letter (starting from 1 and ending with word.length - 1)
		for (let i = 1; i < word.length - 1; i++) {
			const currentLetter = word[i]!
			const nextLetter = word[i + 1]

			// Get all the edges where the current letter is the from letter
			const edgesFromLetter = this.fromVertexEdges(currentLetter)

			// Filter the edges by the next letter and if the ID exists in the previous edges
			const edgesCorrectFromTo = edgesFromLetter.values().filter(edge => edge.to === nextLetter && edges.values().some(e => e.id === edge.id))

			// Set the filtered edges to the current edges
			edges = new Set(edgesCorrectFromTo)

			if (edges.size === 0) break
		}

		return edges
	}

	/**
	 * Get all words that can be completed by a word
	 * @param word The word to check
	 * @returns All words that can be completed by a word
	 */
	completeAutocomplete(word: Word): Word[] {
		const words: Word[] = []

		// Get all the autocomplete edges
		const autocompleteEdges = this.autocomplete(word)

		// Complete each edge
		for (const edge of autocompleteEdges) {
			words.push(word.slice(0, -1) + this.complete(edge))
		}

		return words
	}

	// matchScramble(word: Word): Word[] {
	// 	const words: Word[] = []
	// 	const permutations = permutation(word)
	// 	for (const per of permutations) {
	// 		words.push(...this.completeAutocomplete(per))
	// 	}
	// 	return words
	// }
}

function permutation(word: Word): Word[] {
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