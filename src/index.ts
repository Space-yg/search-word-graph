import type { Word } from "./types.d.ts"
import { wordsGraph } from "./init.js"

// Read each keystroke
process.stdin.setRawMode(true)

// Read the input as UTF-8
process.stdin.setEncoding("utf-8")

// Clear the console
console.clear()
await Bun.write(Bun.stdout, "> ")

let word = ""

// Select row
let selectedRow = 0
let selectedWord = ""

// Cursor position
let cursorEndPosition = 0

// Select text
let selection: [start: number, end: number] = [-1, -1]

process.stdin.on("data", async (key: string) => {
	// Reset console style
	await Bun.write(Bun.stdout, "\x1b[0m")

	// Clear the entire console
	console.clear()

	// console.log(JSON.stringify(key))
	switch (key) {
		//// Select a row
		// Up arrow
		case "\u001b[A":
			selectedRow = Math.max(Math.min(selectedRow - 1, process.stdout.rows - 1), 0)
			break
		// Down arrow
		case "\u001b[B":
			selectedRow = Math.max(Math.min(selectedRow + 1, process.stdout.rows - 1), 0)
			break
		// Enter
		case "\r":
			// Replace the word with the selected word
			if (selectedRow !== 0) word = selectedWord
			break

		//// Move cursor
		// Right arrow
		case "\u001b[C":
			// Reset selection
			selection = [-1, -1]

			// Move the cursor
			cursorEndPosition = Math.max(Math.min(cursorEndPosition - 1, word.length), 0)
			break
		// Left arrow
		case "\u001b[D":
			// Reset selection
			selection = [-1, -1]

			// Move the cursor
			cursorEndPosition = Math.max(Math.min(cursorEndPosition + 1, word.length), 0)
			break

		//// Select text
		// Shift+Right arrow
		case "\u001b[1;2C":
			// Do not go before the word
			if (cursorEndPosition !== 0) {
				// If the selection is new (start === -1)
				if (selection[0] === -1) {
					selection[0] = word.length - cursorEndPosition
					selection[1] = word.length - cursorEndPosition + 1
				}
				// If already selecting
				else selection[1]++
			}

			// Move the cursor
			cursorEndPosition = Math.max(Math.min(cursorEndPosition - 1, word.length), 0)
			break
		// Shift+Left arrow
		case "\u001b[1;2D":
			// Do not go after the word
			if (cursorEndPosition !== word.length) {
				// If the selection is new (start === -1)
				if (selection[0] === -1) {
					selection[0] = word.length - cursorEndPosition
					selection[1] = word.length - cursorEndPosition - 1
				}
				// If already selecting
				else selection[1]--
			}

			// Move the cursor
			cursorEndPosition = Math.max(Math.min(cursorEndPosition + 1, word.length), 0)
			break

		//// Deletion
		// Backspace
		case "\u007f":
			// Remove selected section
			if (selection[0] !== -1) {
				const from = Math.min(...selection)
				const to = Math.max(...selection)
				word = word.slice(0, from) + word.slice(to)

				// Reset cursor position
				cursorEndPosition = word.length - from
			}
			// Remove last character
			else if (cursorEndPosition === 0) word = word.slice(0, -1)
			// Remove a character from the middle
			else word = word.slice(0, -cursorEndPosition - 1) + word.slice(-cursorEndPosition)

			// Reset selection
			selection = [-1, -1]
			break
		// Delete
		case "\u001b[3~":
			// Remove selected section
			if (selection[0] !== -1) {
				const from = Math.min(...selection)
				const to = Math.max(...selection)
				word = word.slice(0, from) + word.slice(to)

				// Reset cursor position
				cursorEndPosition = word.length - from
			}
			else if (cursorEndPosition !== 0) {
				// Remove last character
				if (cursorEndPosition === 1) word = word.slice(0, -cursorEndPosition)
				// Remove a character from the middle
				else word = word.slice(0, -cursorEndPosition) + word.slice(-cursorEndPosition + 1)

				// Bring the cursor forward
				cursorEndPosition--
			}

			// Reset selection
			selection = [-1, -1]
			break

		//// Other
		// Ctrl+C: Exit
		case "\u0003":
			process.exit()
			break
		// Any other character
		default:
			// Restrict the keys that can be added to the word
			if (("a" <= key && key <= "z") || ("A" <= key && key <= "Z")) {
				// Remove selected section and add character instead
				if (selection[0] !== -1) {
					const from = Math.min(...selection)
					const to = Math.max(...selection)
					word = word.slice(0, from) + key + word.slice(to)

					// Reset cursor position
					cursorEndPosition = word.length - from
				}
				// Add in the middle
				else if (cursorEndPosition !== 0) word = word.slice(0, -cursorEndPosition) + key + word.slice(-cursorEndPosition)
				// Add to the end
				else if (cursorEndPosition === 0) word += key

				// Reset selection
				selection = [-1, -1]
			}
			break
	}

	// Reset the selected word
	selectedWord = ""

	// Clear line and go back to the beginning
	// await Bun.write(Bun.stdout, "\x1b[2K\r> ")
	await Bun.write(Bun.stdout, "> ")

	// Rewrite the word
	await Bun.write(Bun.stdout, word === "" ? "\0" : select(word, selection)) // Cannot write "" (empty string), that's why it will write "\0" instead

	//// WordsGraph
	// Autocomplete the word
	const autocompletedWords = wordsGraph.steamCompleteAutocomplete(word.toLowerCase())

	// Get a set amount of words
	const completedWords: Word[] = []
	for (let i = 0; i < process.stdout.rows - 1; i++) {
		const currWord = autocompletedWords.next()
		if (currWord.done) break

		completedWords.push(currWord.value)
	}

	// Move the selected row based on the amount of complete words
	if (completedWords.length !== 0) selectedRow = Math.max(Math.min(selectedRow, completedWords.length), 0)

	// Print each word
	for (let i = 0; i < completedWords.length; i++) {
		const completedWord = completedWords[i]!

		// Select the row
		if (i === selectedRow - 1) {
			selectedWord = completedWord
			await Bun.write(Bun.stdout, "\n\x1b[45m\x1b[30m" + completedWord + " ".repeat(process.stdout.columns - completedWord.length) + "\x1b[0m")
		}
		else await Bun.write(Bun.stdout, "\n" + completedWord)
	}

	// Go back to the beginning of the terminal
	await Bun.write(Bun.stdout, "\x1b[H")

	// Move the cursor to after the word
	if (cursorEndPosition === 0) await Bun.write(Bun.stdout, "> " + select(word, selection))
	else await Bun.write(Bun.stdout, "> " + select(word.slice(0, -cursorEndPosition), selection))
})

/**
 * Add selection characters in the middle of a piece of text
 * @param text The text to add the selection characters in the middle of
 * @param selection The start and end positions of the selection
 * @returns The piece of text with selection characters
 */
function select(text: string, selection: [start: number, end: number]): string {
	// Do nothing
	if (selection[0] === -1 && selection[1] === -1) return text

	const from = Math.min(...selection)
	const to = Math.max(...selection)
	return text.slice(0, from) + "\x1b[47m" + text.slice(from, to) + "\x1b[0m" + text.slice(to)
}