import { Playfair, Golos_Text, Tiro_Devanagari_Hindi } from 'next/font/google';

// Playfair (the 2024 family) has an optical-size axis: delicate high-contrast capitals at hero size, sturdier strokes in card titles.
export const display = Playfair({ subsets: ['cyrillic', 'latin'], style: ['normal', 'italic'], axes: ['opsz'], variable: '--font-display', display: 'swap' });
export const text = Golos_Text({ subsets: ['cyrillic', 'latin'], weight: ['400', '500', '600'], variable: '--font-text', display: 'swap' });
export const deva = Tiro_Devanagari_Hindi({ subsets: ['devanagari'], weight: '400', variable: '--font-deva', display: 'swap', preload: false });
