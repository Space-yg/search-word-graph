import { equal } from "./helpers.js"

/**
 * A {@link Set} but with more functionalities.
 * @template T A type of the elements in the collection
 */
export default class Collection<T = any> extends Set<T> {
	/**
	 * Construct a new Collection of a type {@link T}
	 * @param values The values to add to the collection
	 */
	constructor(iterable?: readonly T[] | Iterable<T> | null | undefined) {
		super(iterable)
	}

	/**
	 * Returns the value of the first element in this iterator where predicate is true, and undefined
	 * otherwise.
	 * @param predicate find calls predicate once for each element of this iterator, in
	 * order, until it finds one where predicate returns true. If such an element is found, find
	 * immediately returns that element value. Otherwise, find returns undefined.
	 */
	find<U extends T>(predicate: (value: T, index: number) => value is U): U | undefined
	find(predicate: (value: T, index: number) => unknown): T | undefined
	find(predicate: (value: T, index: number) => unknown): T | undefined {
		return this.values().find(predicate)
	}

	/**
	 * Determines whether the specified callback function returns true for any element of this iterator.
	 * @param predicate A function that accepts up to two arguments. The some method calls
	 * the predicate function for each element in this iterator until the predicate returns a value
	 * true, or until the end of the iterator.
	 */
	some(predicate: (value: T, index: number) => unknown): boolean {
		return this.values().some(predicate)
	}

	/**
	 * Creates an iterator whose values are the result of applying the callback to the values from this iterator.
	 * @param callbackfn A function that accepts up to two arguments to be used to transform values from the underlying iterator.
	 */
	map<U>(callbackfn: (value: T, index: number) => U): IteratorObject<U, undefined, unknown> {
		return this.values().map<U>(callbackfn)
	}

	/**
	 * Checks if a value exists in the collection
	 * @param value The value to check
	 * @returns `true` if it exists in the collection; `false` otherwise
	 */
	hasValue(value: T): boolean {
		// Check by reference
		if (this.has(value)) return true

		// Check by value
		return this.some(ele => equal(ele, value))
	}

	override union<U>(other: ReadonlySetLike<U>): Collection<T | U> {
		return new Collection(super.union(other))
	}
}