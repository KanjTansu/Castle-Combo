// shortcut: the six Suits live in the client until the engine defines them (tickets 06 and 13); then import the engine's type instead
export const SUITS = ['seers', 'alchemists', 'enchanters', 'hunters', 'mercenaries', 'smiths'] as const;
export type Suit = (typeof SUITS)[number];
