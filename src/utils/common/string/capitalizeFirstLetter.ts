/**
 * Writes a text with its first letter in uppercase. The other letters stay as they are.
 * @param text - The text.
 * @returns The capitalized text.
 */
export const capitalizeFirstLetter = (text: string): string => text.charAt(0).toUpperCase() + text.slice(1);
