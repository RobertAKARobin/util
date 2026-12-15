import { test } from '../spec/index.js';

import { diff } from './diff.js';

/**
 * @param {string} expected
 * @param {string} actual
 * @returns {string}
 */
export function diffRaw(expected, actual) {
	const result = diff(expected, actual, { delimiter: ` ` });
	return JSON.stringify(result); // TODO3: IIRC different runtimes aren't guaranteed to stringify JSON the same way, so this may fail
}

export const spec = test(import.meta.url, $ => {
	$.assert(x => x(diffRaw(``, ``)) === `[]`);

	$.assert(x => x(diffRaw(`a`, `a`)) === `[[".","a"]]`);
	$.assert(x => x(diffRaw(`a b`, `a b`)) === `[[".","a"],[".","b"]]`);

	$.assert(x => x(diffRaw(``, `a`)) === `[["+","a"]]`);
	$.assert(x => x(diffRaw(``, `a a`)) === `[["+","a"],["+","a"]]`);
	$.assert(x => x(diffRaw(`a`, ``)) === `[["-","a"]]`);
	$.assert(x => x(diffRaw(`a a`, ``)) === `[["-","a"],["-","a"]]`);

	$.assert(x => x(diffRaw(`a`, `b`)) === `[["-","a"],["+","b"]]`);
	$.assert(x => x(diffRaw(`a b`, `b a`)) === `[["-","a"],[".","b"],["+","a"]]`);

	$.assert(x => x(diffRaw(`a a b b`, `b b a a`)) === `[["-","a"],["-","a"],[".","b"],[".","b"],["+","a"],["+","a"]]`);

	$.assert(x => x(diffRaw(`a b a b`, `b a b a`)) === `[["-","a"],[".","b"],[".","a"],[".","b"],["+","a"]]`);

	$.assert(x => x(diffRaw(`a b b a`, `a b a`)) === `[[".","a"],[".","b"],["-","b"],[".","a"]]`);
	$.assert(x => x(diffRaw(`a b a`, `a b b a`)) === `[[".","a"],[".","b"],["+","b"],[".","a"]]`);

	$.assert(x => x(diffRaw(`a a b b`, `b b c c`)) === `[["-","a"],["-","a"],[".","b"],[".","b"],["+","c"],["+","c"]]`);
	$.assert(x => x(diffRaw(`a b c`, `d e f`)) === `[["-","a"],["-","b"],["-","c"],["+","d"],["+","e"],["+","f"]]`);
});
