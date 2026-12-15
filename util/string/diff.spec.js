import { test } from '../spec/index.js';

import { diff } from './diff.js';

/**
 * @param {Parameters<diff>} params
 * @returns {string}
 */
export function diffRaw(...params) {
	const result = diff(params[0], params[1], {
		delimiter: ``,
		...params[2],
	});
	return JSON.stringify(result); // TODO3: IIRC different runtimes aren't guaranteed to stringify JSON the same way, so this may fail
}

export const spec = test(import.meta.url, $ => {
	$.assert(x => x(diffRaw(``, ``)) === `[]`);

	$.assert(x => x(diffRaw(`a`, `a`)) === `[[".","a"]]`);
	$.assert(x => x(diffRaw(`ab`, `ab`)) === `[[".","a"],[".","b"]]`);

	$.assert(x => x(diffRaw(``, `a`)) === `[["+","a"]]`);
	$.assert(x => x(diffRaw(``, `aa`)) === `[["+","a"],["+","a"]]`);
	$.assert(x => x(diffRaw(`a`, ``)) === `[["-","a"]]`);
	$.assert(x => x(diffRaw(`aa`, ``)) === `[["-","a"],["-","a"]]`);

	$.assert(x => x(diffRaw(`a`, `b`)) === `[["-","a"],["+","b"]]`);
	$.assert(x => x(diffRaw(`ab`, `ba`)) === `[["-","a"],[".","b"],["+","a"]]`);

	$.assert(x => x(diffRaw(`aabb`, `bbaa`)) === `[["-","a"],["-","a"],[".","b"],[".","b"],["+","a"],["+","a"]]`);

	$.assert(x => x(diffRaw(`abab`, `baba`)) === `[["-","a"],[".","b"],[".","a"],[".","b"],["+","a"]]`);

	$.assert(x => x(diffRaw(`abba`, `aba`)) === `[[".","a"],[".","b"],["-","b"],[".","a"]]`);
	$.assert(x => x(diffRaw(`aba`, `abba`)) === `[[".","a"],[".","b"],["+","b"],[".","a"]]`);

	$.assert(x => x(diffRaw(`aabb`, `bbcc`)) === `[["-","a"],["-","a"],[".","b"],[".","b"],["+","c"],["+","c"]]`);
	$.assert(x => x(diffRaw(`abc`, `def`)) === `[["-","a"],["-","b"],["-","c"],["+","d"],["+","e"],["+","f"]]`);

	$.assert(x => x(diffRaw(`  a`, ` a`, { delimiter: ` ` })) === `[[".",""],["-",""],[".","a"]]`);
	$.assert(x => x(diffRaw(`a  `, `a `, { delimiter: ` ` })) === `[[".","a"],[".",""],["-",""]]`);
	$.assert(x => x(diffRaw(`  a `, ` a  `, { delimiter: ` ` })) === `[[".",""],["-",""],[".","a"],[".",""],["+",""]]`);
	$.assert(x => x(diffRaw(`  a b `, ` a  b  `, { delimiter: ` ` })) === `[[".",""],["-",""],[".","a"],["+",""],[".","b"],[".",""],["+",""]]`);
});
