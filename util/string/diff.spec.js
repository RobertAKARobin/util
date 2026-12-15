import { colors } from '../node/colors.js';
import { test } from '../spec/index.js';

import { diff, diffRaw } from './diff.js';

/**
 * @param {Parameters<diffRaw>} params
 * @returns {string}
 */
export function diffJson(...params) {
	const result = diffRaw(params[0], params[1], {
		delimiter: ``,
		...params[2],
	});
	return JSON.stringify(result); // TODO3: IIRC different runtimes aren't guaranteed to stringify JSON the same way, so this may fail
}

/**
 * @param {Parameters<diff>} params
 * @returns {string}
 */
export function diffColor(...params) {
	return diff(params[0], params[1], {
		delimiter: ``,
		...params[2],
	});
}

const {
	greenLight,
	normal,
	red,
	reset,
} = colors;

export const spec = test(import.meta.url, $ => {
	$.assert(x => x(diffJson(``, ``)) === `[]`);

	$.assert(x => x(diffJson(`a`, `a`)) === `[[".","a"]]`);
	$.assert(x => x(diffJson(`ab`, `ab`)) === `[[".","a"],[".","b"]]`);

	$.assert(x => x(diffJson(``, `a`)) === `[["+","a"]]`);
	$.assert(x => x(diffJson(``, `aa`)) === `[["+","a"],["+","a"]]`);
	$.assert(x => x(diffJson(`a`, ``)) === `[["-","a"]]`);
	$.assert(x => x(diffJson(`aa`, ``)) === `[["-","a"],["-","a"]]`);

	$.assert(x => x(diffJson(`a`, `b`)) === `[["-","a"],["+","b"]]`);
	$.assert(x => x(diffJson(`ab`, `ba`)) === `[["-","a"],[".","b"],["+","a"]]`);

	$.assert(x => x(diffJson(`aabb`, `bbaa`)) === `[["-","a"],["-","a"],[".","b"],[".","b"],["+","a"],["+","a"]]`);

	$.assert(x => x(diffJson(`abab`, `baba`)) === `[["-","a"],[".","b"],[".","a"],[".","b"],["+","a"]]`);

	$.assert(x => x(diffJson(`abba`, `aba`)) === `[[".","a"],[".","b"],["-","b"],[".","a"]]`);
	$.assert(x => x(diffJson(`aba`, `abba`)) === `[[".","a"],[".","b"],["+","b"],[".","a"]]`);

	$.assert(x => x(diffJson(`aabb`, `bbcc`)) === `[["-","a"],["-","a"],[".","b"],[".","b"],["+","c"],["+","c"]]`);
	$.assert(x => x(diffJson(`abc`, `def`)) === `[["-","a"],["-","b"],["-","c"],["+","d"],["+","e"],["+","f"]]`);

	$.assert(x => x(diffJson(`  a`, ` a`, { delimiter: ` ` })) === `[[".",""],["-",""],[".","a"]]`);
	$.assert(x => x(diffJson(`a  `, `a `, { delimiter: ` ` })) === `[[".","a"],[".",""],["-",""]]`);
	$.assert(x => x(diffJson(`  a `, ` a  `, { delimiter: ` ` })) === `[[".",""],["-",""],[".","a"],[".",""],["+",""]]`);
	$.assert(x => x(diffJson(`  a b `, ` a  b  `, { delimiter: ` ` })) === `[[".",""],["-",""],[".","a"],["+",""],[".","b"],[".",""],["+",""]]`);

	$.assert(x => x(diffColor(`aab`, `aba`)) === `${normal}a${reset}${red}a${reset}${normal}b${reset}${greenLight}a${reset}`);
});
