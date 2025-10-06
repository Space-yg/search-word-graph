/** A letter */
export type Letter = string

/** A word */
export type Word = string

/** The base edge properties */
export type BaseEdge = {
	id: number
	sequence: number
}

/** Properties only on FromEdge */
type FromEdgeOnlyProps = {
	next: FromEdge | null
}

/** The base FromEdge */
type BaseFromEdge = BaseEdge & {
	from: Letter
}

/** A `from` edge */
export type FromEdge = BaseFromEdge & FromEdgeOnlyProps

/** Properties only on ToEdge */
type ToEdgeOnlyProps = {
	next: ToEdge | null
}

/** The base ToEdge */
type BaseToEdge = BaseEdge & {
	to: Letter
}

/** A `to` edge */
export type ToEdge = BaseToEdge & ToEdgeOnlyProps

/** An edge */
export type Edge = BaseFromEdge & BaseToEdge & {
	next: Edge | null
}