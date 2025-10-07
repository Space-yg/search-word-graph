This project started as an experiment, but then didn't really grow that much interest (from me) in fully doing the experiment properly (i.e. tracking the results properly, doing multiple implementations, etc.), so here is my very informal report of the experiment:

# Search Word Graph

![Demo](./assets/demo.gif)

*The demo does not look that great because of the recording, but it works wonderful, so try it out!*

This project creates a graph that links each letter of each word in the English alphabet together in a graph in order to be used to search through a list of words. My hypothesis here is that it would be more memory efficient to use a graph as opposed to using a hash map while having the same performance as the hash map.

## Motivation

Just for fun.

## Implementation (1st try)

Here is how it work. A directed graph data structure is created with a set of vertices and a set of edges in the graph. The vertices are the letters of the alphabet. The edges will have the following information:

- From vertex: the vertex that this edge goes from.
- To vertex: the vertex that this edge points to.
- ID: the ID of the word this edge represents. This helps to differentiate between the same from and to edges of different words.
- Sequence: A sequence of `0` means that this is the first edge of a word, a sequence of `1` means that this is the second edge of a word, etc. This is used to differentiate the sequence of letter in words where there are duplicate letters, such as "he**ll**o" or "scr**ee**n."

The data structure will look something like this:

```ts
type Letter = string

type Word = string

type Edge = {
	from: Letter
	to: Letter
	id: number
	sequence: number
}

class WordsGraph {
	#vertices: Set<Letter>
	#edges: Set<Edge>

	// Add edges and vertices to the graph
	addVertex(vertex: Letter): this
	addEdge(edge: Edge): this
}
```

So far, this is the base of the graph.

Now, there are multiple "search" features that can be used to search through the words in the graph. For this project, I focused on one search feature: **autocomplete**. This feature takes in an incomplete word and gives suggestions of words that can complete it. For example, the word "hel" will autocomplete to words like "hello", "held", "helicopter", and more. Simple, right? We will spit this process into two steps: autocomplete and complete word.

- Autocomplete will get the end edge of each word that can complete the incomplete word.
- Complete word will complete a word starting from an edge.

For the autocomplete step, since we have the graph data structure, we can easily do that using the following steps:

1. Get all the **edges** where the **first letter** of the **incomplete word** is the **from** of the edge and the **sequence** is `0` (i.e. this is the start of a word). Store that in a variable called **allowed edges**.
2. For each **letter** in the **incomplete word** after the first letter:
	1. Filter the **allowed edges** where the **to** of the edge is the **letter**
		- I.e. here we get all the **edges** where it goes from the **previous letter** of the **incomplete word** to the **current letter** of the **incomplete word**.
		- Now, these are the "so-far" **correct edges** that align with the **incomplete word**.
	2. Get all the **edges** where
		1. The **letter** is the **from** of the edge.
		2. The **ID** of the edge is the same as an ID in the **allowed edges**
		3. The **sequence** is **sequence + 1** of the **sequence** in the **allowed edges** (i.e. incrementing the sequence from the ones in the **allowed edges**).
		- Store that in **allowed edges**.
3. After the loop finishes, the **allowed edges** variable will be left and have the **end edges** of each **word** that can complete the **incomplete word**.

This approach is a breath-first search algorithm. Here is a picture of trying to draw out the algorithm to try to implement it:

![Autocomplete Step](./assets/autocomplete-step.png)

For the complete word step, we can follow these steps:

1. Get the **start edge**.
2. Track the full word with a variable called **word**.
3. Add the **to** of the **start edge** to the **word**.
4. Find the **edge** where
	1. The **from** is equal to the **to** of the **start edge**.
	2. The **ID** is equal to that of the **start edge**.
	3. The **sequence** is equal to that of the **start edge** + 1 (i.e. the next letter).
5. If the **edge** exists,
	1. Assign that **edge** to **start edge**.
6. Repeat step 3 until **edge** is not found.
7. The **word** will be composed of the letter starting from the beginning **start edge** until the end of the word.

Now that we have both the autocomplete and the complete word algorithms, we can now execute the autocomplete feature.

For the word "screen", the results are the following:

- Initializing the graph: ~1.5s
- Autocomplete: ~7s
	- Autocomplete (getting the edges): ~1s (24 results)
	- Complete word (for each edge): ~6s

The results were... disappointing. It's mainly because of the complete word step. I realized that this step is so slow because in order to find the next edge, the algorithm searches throw the entire set of edges.

## Implementation (2nd try)

What can we do to solve the problem of the first implementation? The vertices and edges will not be stored as a set anymore (at least not like that); they both will be combined into two variables together: `fromVertexToEdge` and `toVertexFromEdge`. These variables will be a map from vertices to a set of the edges that these vertices are a "from" in and a "to" in, respectively. For example, if we have vertex `a` and vertex `b` and they have an edge between each other where `a` points to `b`, then the `fromVertexToEdge` will have the vertex `a` mapped to a set where it has the edge between `a` and `b` in it, and the `toVertexFromEdge` will have the vertex `b` mapped to a set where it has the edge between `a` and `b` in it.

With that being said, the data structure will look like this:

```ts
type ToEdge = {
	to: Letter
	id: number
	sequence: number
}

type FromEdge = {
	from: Letter
	id: number
	sequence: number
}

class WordsGraph {
	#fromVertexToEdge: Map<Letter, Set<ToEdge>>
	#toVertexFromEdge: Map<Letter, Set<FromEdge>>
}
```

You may ask, "what is `ToEdge` and `FromEdge`? Why is it not just `Edge`?" That's a good question. I thought that this would be a way to reduce the memory (spoiler alert: it didn't reduce memory and just made everything more complex to work with).

With this new implementation, the autocomplete and complete word steps change a bit:

- The autocomplete step is pretty much the same steps as the previous implementation, but now it will use the `fromVertexToEdge` variable to search for the edges.
- The complete word step now uses the `fromVertexToEdge` variable to search for the next edges, but also another step is added. That step is completing the edge. See that `ToEdge` and `FromEdge`? They are missing a property in order for it to be a complete edge. That property is needed to get the full next edge, which is needed in order to get all the preceding edges.

With these new implementations, here are the results for the word "screen":

- Initializing the graph: ~2s
- Autocomplete: ~7s
	- Autocomplete (getting the edges): ~1s (24 results)
	- Complete word (for each edge): ~6s

And again, disappointing... Nearly the same (actually worse) results as the last implementation. The problem here (again) was getting the next edge for the complete word step.

## Implementation (3rd and last try)

I refactored the code again and again trying to make the code faster, but nothing was making the code faster. I then realized that I can do something. I can add an extra property to the edge named `next` which will point to the next edge. This way is still memory efficient (because I am not creating new objects for each `next` property; I am just pointing to the reference of the object) and will make getting the next edge way faster.

With that said, the edge data types will like the following:

```ts
type Edge = {
	from: Letter
	to: Letter
	id: number
	sequence: number
	next: ToEdge | FromEdge
}

type ToEdge = {
	to: Letter
	id: number
	sequence: number
	next: ToEdge
}

type FromEdge = {
	from: Letter
	id: number
	sequence: number
	next: FromEdge
}
```

Why is the `Edge` not pointing to another `Edge`? (spoiler: it didn't make the code slower, but it made it more complex to work with)

The implementation of the autocomplete step is the same. The implementation of the complete word now takes advantage of the `next` property of the edge.

The results?

- Initializing the graph: ~2s
- Autocomplete: ~1.2s
	- Autocomplete (getting the edges): ~1s (24 results)
	- Complete word (for each edge): ~.2s

The autocomplete feature takes just 1.2 seconds to finish and get 24 results. That's a huge improvement from the previous 7 seconds!

After finishing this implementation, I realized that my program is taking 1.5 GB of memory to just load the words into the graph. Well... remember that `ToEdge` and `FromEdge`? Yeah... that made the graph take way more memory because for the same edge, it had to be stored two different ways in `fromVertexToEdge` and `toVertexFromEdge`. I realized that I can remove both `ToEdge` and `FromEdge` and just make all edges use the `Edge` data type. Now, instead of creating two different edges for `fromVertexToEdge` and `toVertexFromEdge`, the same edge is being stored in both of them, making them share the same edge because both of them point to the same edge. This has reduced the memory from 1.5 GB down to 1 GB.

## Realization and Conclusion

After carful analysis of the code and the last implementation that I have made, I realized that what I am doing is not (partially) a graph... This is a hash map. After all of this time, all of these trial and errors, all of these implementations, I have realized that my initial hypothesis is false. Using a graph is NOT more memory efficient and certainly not performance efficient.

## Command Line Interface (CLI)

This searches for words, right? Then it needs a UI to search for words, so I created a CLI tool to be able to search for words in real-time. I won't go into much technical difficulties with creating the CLI tool, but I will be mentioning what you can do with it.

While creating this CLI tool, I encountered a problem: it is very slow. Why you may ask? Because of the autocomplete feature (yeah, that thing that took 1.2s for just 24 results). There were two problems: the feature is very slow and not all results will be shown to the user, only the top results. I had an astonishing approach to solving this that I have never done in my half a decade of programming experience: [generator functions](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/function*).

Generator functions lets you, in simple terms, write a function that will execute and pauses execution when it outputs a result, then you can continue the execution and get another result. You can think of it as "getting the results on the fly." How is this going to solve the problem? Well, using a generator function for the autocomplete feature will let the CLI tool to just get a set amount of results from the function without waiting for and getting all the results of the function. This will, in other terms, stream the results into the CLI tool.

But there is a problem: remember what I said about the autocomplete step of the autocomplete feature? It's a **breath**-first search algorithm. Meaning (in simple terms) that all results get computed at the same time, but for the generator function, I need each result to be computed on its own, so what's the solution? Change the algorithm to be **depth**-first.

In an attempt to convert the algorithm from breath-first to depth-first, I basically had to rewrite the entire algorithm. The result of that? It's wayyyy faster than the breath-first algorithm. It only takes ~0.26s to compute the 24 results of the word "screen."

With that all being said, here is what you can do with the CLI tool:

- Pressing Ctrl+C to exist the CLI tool.
- Search for a word by typing characters.
- Using backspace and delete to delete characters.
- Using the left and right arrow keys to move through the typed word.
- Using shift+left arrow and shift+right arrow keys to select text from the typed word.
- Pressing the backspace or delete keys while selecting text to delete it.
- Pressing any character while selecting text to replace the selection with that character.
- Using the up and down arrow keys to move through the shown list of matches.
- Pressing enter when selecting a word to replace it with the typed word.

If you have made it this far, thank you for reading this report! it was fun doing this project. [Connect with me on LinkedIn](https://www.linkedin.com/in/yousef-alaaeldin/) and tell me that you have read this.