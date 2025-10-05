export type Letter = string

export type Word = string

export type BaseEdge = {
	id: number
	sequence: number
}

type FromEdgeOnlyProps = {
	next: FromEdge | null
}

type BaseFromEdge = BaseEdge & {
	from: Letter
}

export type FromEdge = BaseFromEdge & FromEdgeOnlyProps

type ToEdgeOnlyProps = {
	next: ToEdge | null
}

type BaseToEdge = BaseEdge & {
	to: Letter
}

export type ToEdge = BaseToEdge & ToEdgeOnlyProps

export type Edge = BaseFromEdge & BaseToEdge & {
	next: Edge | null
}