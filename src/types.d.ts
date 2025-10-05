export type Letter = string

export type Word = string

export type BaseEdge = {
	id: number
	sequence: number
}

export type FromEdgeProps = {
	from: Letter
}

export type FromEdge = BaseEdge & FromEdgeProps

export type ToEdgeProps = {
	to: Letter
}

export type ToEdge = BaseEdge & ToEdgeProps

export type Edge = FromEdge & ToEdge