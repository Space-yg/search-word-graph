import type { OneOf3 } from "space.types"
import type { FromEdge, ToEdge, Edge, Letter, Word } from "./types.d.ts"
import { equalObj } from "./helpers.js"

/** A graph that connects each letter of a set of words together */
export default class WordsGraph {
	#fromVertexToEdge: Map<Letter, Set<ToEdge>>
	#toVertexFromEdge: Map<Letter, Set<FromEdge>>

	/**
	 * All the vertices in the graph
	 */
	get vertices(): Set<Letter> { return new Set(this.#fromVertexToEdge.keys()) }
	/**
	 * All the edges in the graph
	 */
	get edges(): Set<Edge> {
		return this.#fromVertexToEdge
			.entries()
			.map(vertexToEdge =>
				vertexToEdge[1]
					.values()
					.map(edge => { return { ...edge, from: vertexToEdge[0] } as Edge })
			)
			.reduce((pre, curr) => {
				curr.forEach(edge => pre.add(edge))
				return pre
			}, new Set<Edge>())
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
	 */
	addVertex(vertex: Letter): void {
		this.#fromVertexToEdge.set(vertex, new Set())
		this.#toVertexFromEdge.set(vertex, new Set())
	}

	/**
	 * Get all the edges connected to a vertex
	 * @param vertex The vertex to get all the edges connected to it
	 * @returns All the edges connected to a vertex
	 */
	vertexEdges(vertex: Letter): Set<Edge> {
		return new Set(
			this.fromVertexEdges(vertex)
				.values()
				.map(edge => { return { ...edge, from: vertex } as Edge })
		).union(new Set(
			this.toVertexEdges(vertex)
				.values()
				.map(edge => { return { ...edge, to: vertex } as Edge })
		))
	}

	/**
	 * Get all the edges that go from a vertex
	 * @param vertex The vertex to get all the edges that go from it
	 * @returns All the edges that go from a vertex
	 */
	fromVertexEdges(vertex: Letter): Set<ToEdge> {
		return this.#fromVertexToEdge.get(vertex)!
	}

	/**
	 * Get all the edges that go to a vertex
	 * @param vertex The vertex to get all the edges that go to it
	 * @returns All the edges that go to a vertex
	 */
	toVertexEdges(vertex: Letter): Set<FromEdge> {
		return this.#toVertexFromEdge.get(vertex)!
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
		if (!this.#fromVertexToEdge.has(edge.from)) throw new Error(`Vertex "${edge.from}" was not found.`)
		if (!this.#fromVertexToEdge.has(edge.to)) throw new Error(`Vertex "${edge.to}" was not found.`)

		// Add edge to graph
		this.#fromVertexToEdge.get(edge.from)!.add({
			id: edge.id,
			sequence: edge.sequence,
			to: edge.to,
		})
		this.#toVertexFromEdge.get(edge.to)!.add({
			id: edge.id,
			sequence: edge.sequence,
			from: edge.from,
		})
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
	 * Get the next edge in the sequence
	 * @param edge The edge to get the next of
	 * @returns The next edge in the sequence
	 */
	nextEdge(edge: OneOf3<FromEdge, ToEdge, Edge>): Edge | undefined {
		// Check if the edge exists in the graph
		this.#checkEdge(edge)

		const toEdge: Edge | ToEdge = typeof edge.to === "undefined" ? this.completeEdge(edge) : edge
		const nextEdge = this.#fromVertexToEdge.get(toEdge.to)!.values().find(e => e.id === toEdge.id && e.sequence === toEdge.sequence + 1)
		if (typeof nextEdge === "undefined") return undefined
		else return this.completeEdge(nextEdge)
	}

	#completeEdgeNoCheck(edge: OneOf3<FromEdge, ToEdge, Edge>): Edge {
		// FromEdge
		if (typeof edge.to === "undefined") return {
			...edge,
			to: this.#fromVertexToEdge.get(edge.from)!.values().find(e => e.id === edge.id && e.sequence === edge.sequence)!.to,
		}
		// ToEdge
		else if (typeof edge.from === "undefined") return {
			...edge,
			from: this.#toVertexFromEdge.get(edge.to)!.values().find(e => e.id === edge.id && e.sequence === edge.sequence)!.from,
		}
		// Edge
		else return edge
	}

	completeEdge(edge: OneOf3<FromEdge, ToEdge, Edge>): Edge {
		// Check if the edge exists in the graph
		this.#checkEdge(edge)

		return this.#completeEdgeNoCheck(edge)
	}

	hasEdge(edge: OneOf3<FromEdge, ToEdge, Edge>): boolean {
		let hasFrom = false
		let hasTo = false

		// FromEdge or Edge
		if (typeof edge.from !== "undefined") {
			// Check if vertex from exists
			const edges = this.#toVertexFromEdge.get(this.#completeEdgeNoCheck(edge).to)
			if (typeof edges === "undefined") return false

			// Check if edge exists
			hasFrom = edges.values().some(e => equalObj(e, { id: edge.id, sequence: edge.sequence, from: edge.from }))
			if (typeof edge.to === "undefined") return hasFrom
		}
		// ToEdge or Edge
		if (typeof edge.to !== "undefined") {
			// Check if vertex to exists
			const edges = this.#fromVertexToEdge.get(this.#completeEdgeNoCheck(edge).from)
			if (typeof edges === "undefined") return false

			// Check if edge exists
			hasTo = edges.values().some(e => equalObj(e, { id: edge.id, sequence: edge.sequence, to: edge.to }))
			if (typeof edge.from === "undefined") return hasTo
		}

		return hasFrom && hasTo
	}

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
		let currentEdge: ToEdge | undefined = edge as ToEdge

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
	autocomplete(word: Word): Set<ToEdge> {
		// If there are no letters, then return an empty set
		if (word.length === 0) return new Set()

		// Get all the start edges
		let edges: Set<ToEdge> = this.fromVertexEdges(word[0]!)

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