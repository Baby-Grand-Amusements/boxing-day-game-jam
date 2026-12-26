// Everything the residents have to say. Bodies are kept short; people read these at night.
export const FIRST = {
  from: 'The Moon', who: 'moon', to: 'To whoever is covering',
  body: 'Thank you for standing in. I have done this job every single night for four and a half billion years, and I would like to see a Tuesday. A daytime one.\n\nThe work is mostly water. People will write to you. They always do.',
  sign: 'The Moon',
};
export const LAST = (kept, total, turtles) => ({
  from: 'The Moon', who: 'moon', to: 'To the Acting Moon',
  body: `I'm back. I saw a Tuesday. There was a bee in it. Four and a half billion years and nobody told me about bees.\n\nI've read your file. ${kept} of ${total} letters kept${turtles ? `, ${turtles} turtles` : ''}. ${kept >= total - 1 ? "I have never managed that. Don't tell them." : kept >= total / 2 ? 'In my first month I drowned a cathedral. You did well.' : 'In my first month I drowned a cathedral, so. They like you, though. They said so twice.'}`,
  sign: 'The Moon', ps: 'There are a great many Tuesdays. Stay up here with me a while?',
});
