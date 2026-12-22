// Advance widths of the display face at its widest setting (wdth 150, wght 800), ASCII 32 to 126, in 1/100 em.
const widths = [43,37,40,110,99,114,126,26,56,57,40,40,47,74,35,78,94,91,97,98,93,96,97,88,96,98,35,44,66,42,66,96,146,118,108,108,107,96,88,112,111,49,107,100,85,138,123,113,102,113,105,108,105,112,110,158,108,112,99,56,76,56,59,105,55,105,106,98,107,106,76,107,104,45,48,98,45,152,104,106,106,106,103,104,85,103,98,142,102,96,92,61,31,59,65]

// Width of a line in em, so CSS can size type to fill a space exactly: font-size = space / --em.
export const lineEm = text => Math.max(1, [...text].reduce((sum, letter) => sum + (widths[letter.codePointAt(0) - 32] || 106), 0) / 100)
