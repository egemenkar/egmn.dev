/** Small answers by name; the ones with a question of their own are also on the list behind /. */
export type Answers = Record<string, { ask?: string, answer: string }>
/** Ways of asking, separated by commas, by the id of a topic or the name of a small answer. */
export type Ways = Record<string, string>
