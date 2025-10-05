import type { OneOf2, OneOf3 } from "space.types"
import type { FromEdge, ToEdge, Edge, Letter, Word } from "./types.d.ts"
import { isEdge, isFromEdge, isToEdge, softEqualEdges } from "./helpers.js"

/**
 * A set used to easily search through a set of FromEdge or ToEdge
 * @template E The edge to be used in the set
 */
class OneVertexEdges<E extends OneOf2<FromEdge, ToEdge>> {
	/**
	 * The vertex this set relates to as a `from` or a `to` vertex
	 */
	#vertex: Letter
	/**
	 * All edges in the set
	 */
	#edges: Set<E>

	/**
	 * All edges in the set
	 */
	get edges(): Set<Edge> {
		return new Set(this.map(edge => {
			if (typeof edge.from === "undefined") return {
				...edge,
				from: this.#vertex,
			} as Edge
			else if (typeof edge.to === "undefined") return {
				...edge,
				to: this.#vertex,
			} as Edge
			else throw new Error("Incorrect class configuration.")
		}))
	}

	/**
	 * Construct a new OneVertexEdges
	 * @param vertex The vertex this set relates to as a `from` or a `to` vertex
	 * @param edges All edges in the set
	 */
	constructor(vertex: Letter, edges: Set<E> = new Set()) {
		this.#vertex = vertex
		this.#edges = edges
	}

	/**
	 * Add an edge to the set
	 * @param edge The edge to add
	 */
	add(edge: E): this {
		this.#edges.add(edge)
		return this
	}

	/**
	 * Returns the value of the first element in this iterator where predicate is true, and undefined
	 * otherwise.
	 * @param predicate find calls predicate once for each element of this iterator, in
	 * order, until it finds one where predicate returns true. If such an element is found, find
	 * immediately returns that element value. Otherwise, find returns undefined.
	 */
	find<T extends E>(predicate: (value: E, index: number) => value is T): T | undefined
	find(predicate: (value: E, index: number) => unknown): E | undefined
	find(predicate: (value: E, index: number) => unknown): E | undefined {
		return this.#edges.values().find(predicate)
	}

	/**
	 * Determines whether the specified callback function returns true for any element of this iterator.
	 * @param predicate A function that accepts up to two arguments. The some method calls
	 * the predicate function for each element in this iterator until the predicate returns a value
	 * true, or until the end of the iterator.
	 */
	some(predicate: (value: E, index: number) => unknown): boolean {
		return this.#edges.values().some(predicate)
	}

	/**
	 * Creates an iterator whose values are the result of applying the callback to the values from this iterator.
	 * @param callbackfn A function that accepts up to two arguments to be used to transform values from the underlying iterator.
	 */
	map<T>(callbackfn: (value: E, index: number) => T): IteratorObject<T, undefined, unknown> {
		return this.#edges.values().map<T>(callbackfn)
	}

	/**
	 * Check if an edge exists in the set. Checks by reference AND by value.
	 * @param edge The edge to check
	 * @returns `true` if it exists in the set; `false` otherwise
	 */
	has(edge: E): boolean {
		// Check by reference
		if (this.#edges.has(edge)) return true

		// Check by value
		return this.some(edge => softEqualEdges(edge, edge))
	}

	/**
	 * Search for an edge in the set based on some specifications
	 * @param value The specifications of the edge to search using
	 * @returns The edge if found; `undefined` otherwise
	 */
	search(value: Partial<E>): Edge | undefined {
		const edge = this.find(edge =>
			(typeof value.id === "undefined" || (typeof value.id !== "undefined" && edge.id === value.id)) &&
			(typeof value.sequence === "undefined" || (typeof value.sequence !== "undefined" && edge.sequence === value.sequence)) &&
			(typeof value.from === "undefined" || (typeof value.from !== "undefined" && edge.from === value.from)) &&
			(typeof value.to === "undefined" || (typeof value.to !== "undefined" && edge.to === value.to))
		)

		if (typeof edge === "undefined") return undefined
		else if (typeof edge.from === "undefined") return {
			...edge,
			from: this.#vertex,
		}
		else if (typeof edge.to === "undefined") return {
			...edge,
			to: this.#vertex,
		}
	}
}

/** A graph that connects each letter of a set of words together */
export default class WordsGraph {
	/**
	 * A map from vertices to the edges which the vertices are the `from` vertex in the edge.
	 */
	#fromVertexToEdge: Map<Letter, OneVertexEdges<ToEdge>>
	/**
	 * A map from vertices to the edges which the vertices are the `to` vertex in the edge.
	 */
	#toVertexFromEdge: Map<Letter, OneVertexEdges<FromEdge>>

	/**
	 * All the vertices in the graph
	 */
	get vertices(): Set<Letter> { return new Set(this.#fromVertexToEdge.keys()) }
	/**
	 * All the edges in the graph
	 */
	get edges(): Set<Edge> {
		return this.#fromVertexToEdge
			.values()
			.map(edges => edges.edges)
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
	 * @returns The WordsGraph itself to chain adding vertices
	 */
	addVertex(vertex: Letter): this {
		this.#fromVertexToEdge.set(vertex, new OneVertexEdges(vertex))
		this.#toVertexFromEdge.set(vertex, new OneVertexEdges(vertex))
		return this
	}

	/**
	 * Get all the edges connected to a vertex
	 * @param vertex The vertex to get all the edges connected to it
	 * @returns All the edges connected to a vertex
	 */
	vertexEdges(vertex: Letter): Set<Edge> {
		return this.fromVertexEdges(vertex).union(this.toVertexEdges(vertex))
	}

	/**
	 * Get all the edges that go from a vertex
	 * @param vertex The vertex to get all the edges that go from it
	 * @returns All the edges that go from a vertex
	 */
	fromVertexEdges(vertex: Letter): Set<Edge> {
		return this.#fromVertexToEdge.get(vertex)!.edges
	}

	/**
	 * Get all the edges that go to a vertex
	 * @param vertex The vertex to get all the edges that go to it
	 * @returns All the edges that go to a vertex
	 */
	toVertexEdges(vertex: Letter): Set<Edge> {
		return this.#toVertexFromEdge.get(vertex)!.edges
	}

	//////////////////////
	//// Edge Methods ////
	//////////////////////

	/**
	 * Add an edge to the graph
	 * @param edge The edge to add
	 * @returns The WordsGraph itself to chain adding edges
	 */
	addEdge(edge: Edge): this {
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
	 * Get the next edge in the sequence
	 * @param edge The edge to get the next of
	 * @returns The next edge in the sequence
	 */
	nextEdge(edge: OneOf3<FromEdge, ToEdge, Edge>): Edge | undefined {
		// Check if the edge exists in the graph
		this.#checkEdge(edge)

		const toEdge: Edge | ToEdge = typeof edge.to === "undefined" ? this.completeEdge(edge) : edge
		const nextEdge = this.#fromVertexToEdge.get(toEdge.to)!.find(e => e.id === toEdge.id && e.sequence === toEdge.sequence + 1)
		if (typeof nextEdge === "undefined") return undefined
		else return this.completeEdge(nextEdge)
	}

	/**
	 * Get the full edge (i.e. have all the properties such as `from`, `to`, etc.)
	 * @param edge The edge to get
	 * @returns The full edge
	 */
	#completeEdgeNoCheck(edge: OneOf3<FromEdge, ToEdge, Edge>): Edge | undefined {
		if (isFromEdge(edge)) return this.#fromVertexToEdge.get(edge.from)!.search({ id: edge.id, sequence: edge.sequence })
		else if (isToEdge(edge)) return this.#toVertexFromEdge.get(edge.to)!.search({ id: edge.id, sequence: edge.sequence })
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