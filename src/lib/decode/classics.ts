/**
 * Textos auténticos para Descifra (D-069): fragmentos breves de obras de
 * dominio público, para quien está en C1 o C2. Se cargan en el formulario y el
 * alumno decide si los envía a Lemon.
 */
export type Classic = { id: string; title: string; author: string; year: number; text: string };

export const CLASSICS: Classic[] = [
  {
    id: "austen-pride",
    title: "Pride and Prejudice",
    author: "Jane Austen",
    year: 1813,
    text: "It is a truth universally acknowledged, that a single man in possession of a good fortune, must be in want of a wife.",
  },
  {
    id: "dickens-two-cities",
    title: "A Tale of Two Cities",
    author: "Charles Dickens",
    year: 1859,
    text: "It was the best of times, it was the worst of times, it was the age of wisdom, it was the age of foolishness, it was the epoch of belief, it was the epoch of incredulity.",
  },
  {
    id: "wilde-earnest",
    title: "The Importance of Being Earnest",
    author: "Oscar Wilde",
    year: 1895,
    text: "To lose one parent, Mr. Worthing, may be regarded as a misfortune; to lose both looks like carelessness.",
  },
  {
    id: "wilde-dorian",
    title: "The Picture of Dorian Gray",
    author: "Oscar Wilde",
    year: 1890,
    text: "There is only one thing in the world worse than being talked about, and that is not being talked about.",
  },
  {
    id: "shakespeare-hamlet",
    title: "Hamlet",
    author: "William Shakespeare",
    year: 1603,
    text: "Neither a borrower nor a lender be;\nFor loan oft loses both itself and friend,\nAnd borrowing dulls the edge of husbandry.\nThis above all: to thine own self be true.",
  },
  {
    id: "jerome-boat",
    title: "Three Men in a Boat",
    author: "Jerome K. Jerome",
    year: 1889,
    text: "I like work: it fascinates me. I can sit and look at it for hours.",
  },
];
