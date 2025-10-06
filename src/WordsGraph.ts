import type { OneOf3 } from "space.types"
import type { FromEdge, ToEdge, Edge, Letter, Word } from "./types.js"
import Collection from "./Collection.js"
import { isEdge, isFromEdge, isToEdge } from "./helpers.js"

/** A graph that connects each letter of a set of words together */
export default class WordsGraph {
	/**
	 * A map from vertices to the edges which the vertices are the `from` vertex in the edge.
	 */
	#fromVertexToEdge: Map<Letter, Collection<Edge>>
	/**
	 * A map from vertices to the edges which the vertices are the `to` vertex in the edge.
	 */
	#toVertexFromEdge: Map<Letter, Collection<Edge>>

	/**
	 * All the vertices in the graph
	 */
	get vertices(): Set<Letter> { return new Set(this.#fromVertexToEdge.keys()) }
	/**
	 * All the edges in the graph
	 */
	get edges(): Collection<Edge> {
		return this.#fromVertexToEdge
			.values()
			.reduce((pre, curr) => {
				curr.forEach(edge => pre.add(edge))
				return pre
			})
	}

	/**
	 * Construct a new WordsGraph
	 */
	constructor() {
		this.#fromVertexToEdge = new Map()
		this.#toVertexFromEdge = new Map()
	}

	////////////////////////
	//// Vertex Methods ////
	////////////////////////

	/**
	 * Add a vertex to the graph
	 * @param vertex The vertex to add
	 * @returns The WordsGraph itself to chain adding vertices
	 */
	addVertex(vertex: Letter): this {
		this.#fromVertexToEdge.set(vertex, new Collection())
		this.#toVertexFromEdge.set(vertex, new Collection())
		return this
	}

	/**
	 * Get all the edges connected to a vertex
	 * @param vertex The vertex to get all the edges connected to it
	 * @returns All the edges connected to a vertex
	 */
	vertexEdges(vertex: Letter): Collection<Edge> {
		return this.fromVertexEdges(vertex).union(this.toVertexEdges(vertex))
	}

	/**
	 * Get all the edges that go from a vertex
	 * @param vertex The vertex to get all the edges that go from it
	 * @returns All the edges that go from a vertex
	 */
	fromVertexEdges(vertex: Letter): Collection<Edge> {
		return this.#fromVertexToEdge.get(vertex)!
	}

	/**
	 * Get all the edges that go to a vertex
	 * @param vertex The vertex to get all the edges that go to it
	 * @returns All the edges that go to a vertex
	 */
	toVertexEdges(vertex: Letter): Collection<Edge> {
		return this.#toVertexFromEdge.get(vertex)!
	}

	//////////////////////
	//// Edge Methods ////
	//////////////////////

	/**
	 * Add an edge to the graph
	 * @param edge The edge to add
	 * @returns The WordsGraph itself to chain adding edges
	 */
	// addEdge(edge: Edge): this {
	// 	// Check that each vertex exist in the graph
	// 	if (!this.#fromVertexToEdge.has(edge.from)) throw new Error(`Vertex "${edge.from}" was not found.`)
	// 	if (!this.#fromVertexToEdge.has(edge.to)) throw new Error(`Vertex "${edge.to}" was not found.`)

	// 	// Add edge to graph
	// 	this.#fromVertexToEdge.get(edge.from)!.add({
	// 		id: edge.id,
	// 		sequence: edge.sequence,
	// 		next: edge.next,
	// 		to: edge.to,
	// 	})
	// 	this.#toVertexFromEdge.get(edge.to)!.add({
	// 		id: edge.id,
	// 		sequence: edge.sequence,
	// 		next: edge.next,
	// 		from: edge.from,
	// 	})

	// 	return this
	// }

	addEdges(edges: Omit<Edge, "next">[]): this {
		if (edges.length === 0) return this

		// Check that each vertex exist in the graph
		if (!this.#fromVertexToEdge.has(edges[edges.length - 1]!.from)) throw new Error(`Vertex "${edges[edges.length - 1]!.from}" was not found.`)
		if (!this.#fromVertexToEdge.has(edges[edges.length - 1]!.to)) throw new Error(`Vertex "${edges[edges.length - 1]!.to}" was not found.`)

		let currentEdge: Edge = {
			id: edges[edges.length - 1]!.id,
			sequence: edges[edges.length - 1]!.sequence,
			next: null,
			from: edges[edges.length - 1]!.from,
			to: edges[edges.length - 1]!.to,
		}

		// Add edge to graph
		this.#fromVertexToEdge.get(edges[edges.length - 1]!.from)!.add(currentEdge)
		this.#toVertexFromEdge.get(edges[edges.length - 1]!.to)!.add(currentEdge)

		// Only one edge is added
		if (edges.length === 1) return this

		for (let i = edges.length - 2; i >= 0; i--) {
			const edge = edges[i]!

			// Check that each vertex exist in the graph
			if (!this.#fromVertexToEdge.has(edge.from)) throw new Error(`Vertex "${edge.from}" was not found.`)
			if (!this.#fromVertexToEdge.has(edge.to)) throw new Error(`Vertex "${edge.to}" was not found.`)

			currentEdge = {
				id: edge.id,
				sequence: edge.sequence,
				next: currentEdge,
				from: edge.from,
				to: edge.to,
			}

			// Add edge to graph
			this.#fromVertexToEdge.get(edge.from)!.add(currentEdge)
			this.#toVertexFromEdge.get(edge.to)!.add(currentEdge)
		}

		return this
	}

	/**
	 * Find an edge with particular specifications
	 * @param edge The edge specifications to search for
	 * @returns The edge, or `undefined` if not found
	 */
	// findEdge(edge: Partial<Edge>): Edge | undefined {
	// 	return this.edges.values().find(e => {
	// 		for (const key of Object.keys(edge)) {
	// 			if (edge[key as keyof Edge] !== e[key as keyof Edge]) return false
	// 		}
	// 		return true
	// 	})
	// }

	/**
	 * Find all the edges that match a particular specifications
	 * @param edge The edge specifications to search the edges for
	 * @returns The edges that match the particular specifications
	 */
	// findAllEdges(edge: Partial<Edge>): Set<Edge> {
	// 	return new Set(this.#edges.values().filter(e => {
	// 		for (const key of Object.keys(edge)) {
	// 			if (edge[key as keyof Edge] !== e[key as keyof Edge]) return false
	// 		}
	// 		return true
	// 	}))
	// }

	/**
	 * Get the full edge (i.e. have all the properties such as `from`, `to`, etc.)
	 * @param edge The edge to get
	 * @returns The full edge
	 */
	#completeEdgeNoCheck(edge: OneOf3<FromEdge, ToEdge, Edge>): Edge | undefined {
		if (isFromEdge(edge)) return this.#fromVertexToEdge.get(edge.from)!.find(e => e.id === edge.id && e.sequence === edge.sequence)
		else if (isToEdge(edge)) return this.#toVertexFromEdge.get(edge.to)!.find(e => e.id === edge.id && e.sequence === edge.sequence)
		else return edge
	}

	/**
	 * Get the full edge (i.e. have all the properties such as `from`, `to`, etc.)
	 * @param edge The edge to get
	 * @returns The full edge
	 * @throws An error if the edge is not found
	 */
	completeEdge(edge: OneOf3<FromEdge, ToEdge, Edge>): Edge {
		// Check if the edge exists in the graph
		this.#checkEdge(edge)

		return this.#completeEdgeNoCheck(edge)!
	}

	/**
	 * Checks if the graph has an edge
	 * @param edge The edge to search for
	 * @returns `true` if the graph has the edge; `false` otherwise
	 * @throws An error if the edge given is not an edge
	 */
	hasEdge(edge: OneOf3<FromEdge, ToEdge, Edge>): boolean {
		if (isEdge(edge)) return this.#fromVertexToEdge.get(edge.from)!.has(edge)
		else if (isFromEdge(edge)) return typeof this.#completeEdgeNoCheck(edge) !== "undefined"
		else if (isToEdge(edge)) return typeof this.#completeEdgeNoCheck(edge) !== "undefined"

		throw new Error(`Edge ${edge} is not an edge.`)
	}

	/**
	 * Check if an edge exists in the graph. If it doesn't, throw an error
	 * @param edge The edge to check for
	 * @throws An error if the edge is not found
	 */
	#checkEdge(edge: OneOf3<FromEdge, ToEdge, Edge>): void {
		if (!this.hasEdge(edge)) throw new Error(`Edge ${edge} does not exist in graph.`)
	}

	//////////////////////
	//// Word Methods ////
	//////////////////////

	/**
	 * Completes a word starting from an edge
	 * @param edge The edge to start from
	 * @returns The rest of the word
	 */
	complete(edge: OneOf3<ToEdge, FromEdge, Edge>): Word {
		let word: Word = typeof edge.from === "undefined" ? "" : edge.from
		let currentEdge: ToEdge | null = edge as ToEdge

		// While the current edge exists
		while (currentEdge !== null) {
			// Add the to letter to the word
			word += currentEdge.to

			// Get the next edge
			currentEdge = currentEdge.next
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

	*#streamAutocompleteHelper(word: Word, index: number, edge: Edge): Generator<Edge, void, unknown> {
		// Reached after the end of the word
		if (index >= word.length) {
			yield edge
			return
		}

		if (edge.next !== null && edge.next.to === word[index]) {
			yield* this.#streamAutocompleteHelper(word, index + 1, edge.next)
		}
	}

	*streamAutocomplete(word: Word): Generator<Edge, void, unknown> {
		// If there are no letters, then return an empty set
		if (word.length === 0) return

		// Get all the start edges
		let edges: Set<Edge> = this.fromVertexEdges(word[0]!)

		// If the word is one letter, return all the edges from that letter
		if (word.length === 1) {
			for (const edge of edges) yield edge
			return
		}

		// Filter the edges that has the to letter to the second character and the sequence is 0 (i.e. start of the word)
		edges = new Set(edges.values().filter(edge => edge.to === word[1] && edge.sequence === 0))

		for (const edge of edges) {
			yield* this.#streamAutocompleteHelper(word, 2, edge)
		}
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
			words.push(word.slice(0, -2) + this.complete(edge))
		}

		return words
	}

	*steamCompleteAutocomplete(word: Word): Generator<Word, void, unknown> {
		// Get all the autocomplete edges
		const autocompleteEdges = this.streamAutocomplete(word)

		// Complete each edge
		for (const edge of autocompleteEdges) {
			yield (word.slice(0, -2) + this.complete(edge))
		}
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