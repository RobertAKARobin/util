import { test } from '../spec/index.js';

import { diff } from './diff.js';

/**
 * @param {string} expected
 * @param {string} actual
 * @returns {string}
 */
export function subject(expected, actual) {
	return diff(expected, actual, {
		delimiter: ` `,
	})
		.map(([action, line]) => `${action}${line}`)
		.join(` `);
}

export const spec = test(import.meta.url, $ => {
	$.assert(x => x(subject(``, ``)) === ``);

	$.assert(x => x(subject(`a`, `a`)) === `.a`);
	$.assert(x => x(subject(`a b`, `a b`)) === `.a .b`);

	$.assert(x => x(subject(``, `a`)) === `+a`);
	$.assert(x => x(subject(``, `a a`)) === `+a +a`);
	$.assert(x => x(subject(`a`, ``)) === `-a`);
	$.assert(x => x(subject(`a a`, ``)) === `-a -a`);

	$.assert(x => x(subject(`a`, `b`)) === `-a +b`);
	$.assert(x => x(subject(`a b`, `b a`)) === `-a .b +a`);

	$.assert(x => x(subject(`a a b b`, `b b a a`)) === `-a -a .b .b +a +a`);

	$.assert(x => x(subject(`a b a b`, `b a b a`)) === `-a .b .a .b +a`);

	$.assert(x => x(subject(`a b b a`, `a b a`)) === `.a .b -b .a`);
	$.assert(x => x(subject(`a b a`, `a b b a`)) === `.a .b +b .a`);

	$.assert(x => x(subject(`a a b b`, `b b c c`)) === `-a -a .b .b +c +c`);
	$.assert(x => x(subject(`a b c`, `d e f`)) === `-a -b -c +d +e +f`);
});
