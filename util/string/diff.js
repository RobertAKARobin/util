/**
 * @typedef {`-` | `+` | `.`} DiffAction
 */

/**
 * @param {string} sourceString
 * @param {string} updateString
 * @param {object} [options={}]
 * @param {string} [options.delimiter]
 * @returns {Array<[DiffAction, string]>}
 */
export function diffRaw(sourceString, updateString, options) {
	const delimiter = options?.delimiter ?? `\n`;

	const source = sourceString === `` ? [] : sourceString.split(delimiter);
	const sourceLength = source.length;
	const update = updateString === `` ? [] : updateString.split(delimiter);
	const updateLength = update.length;

	const editBudgetMax = sourceLength + updateLength;
	const reachByOffset = /** @type {Record<number, number>} */({});
	const reachByOffsetByBudget = /** @type {Array<typeof reachByOffset>} */([]);

	findReachByOffsetByBudget: for (
		let editBudget = 0;
		editBudget <= editBudgetMax;
		editBudget += 1
	) {

		reachByOffsetByBudget.push({ ...reachByOffset });

		for (
			let offset = 0 - editBudget;
			offset <= editBudget;
			offset += 2
		) {
			const reachViaInsert = (reachByOffset[offset + 1] ?? 0);
			const reachViaDelete = (reachByOffset[offset - 1] ?? 0);
			const isInsert = (
				offset === 0 - editBudget
				|| (offset < editBudget && reachViaInsert > reachViaDelete)
			);
			let sourceIndex = isInsert ? reachViaInsert : reachViaDelete + 1;

			let updateIndex = sourceIndex - offset;

			while (
				sourceIndex < sourceLength &&
        updateIndex < updateLength &&
        source[sourceIndex] === update[updateIndex]
			) {
				sourceIndex += 1;
				updateIndex += 1;
			}

			reachByOffset[offset] = sourceIndex;

			if (sourceIndex >= sourceLength && updateIndex >= updateLength) {
				break findReachByOffsetByBudget;
			}
		}
	}

	const actions = /** @type {Array<[DiffAction, string]>} */([]);
	let sourceIndex = sourceLength;
	let updateIndex = updateLength;

	for (
		let editBudget = reachByOffsetByBudget.length - 1;
		editBudget >= 0;
		editBudget -= 1
	) {
		const offset = sourceIndex - updateIndex;

		const reachByOffsetPrevious = reachByOffsetByBudget[editBudget];
		const reachViaInsert = reachByOffsetPrevious[offset + 1];
		const reachViaDelete = reachByOffsetPrevious[offset - 1];
		const isInsert = (
			offset === 0 - editBudget
			|| (offset < editBudget && reachViaInsert > reachViaDelete)
		);
		const offsetPrevious = isInsert ? offset + 1 : offset - 1;
		const sourceIndexPrevious = reachByOffsetPrevious[offsetPrevious] ?? 0;
		const updateIndexPrevious = sourceIndexPrevious - offsetPrevious;

		while (sourceIndex > sourceIndexPrevious && updateIndex > updateIndexPrevious) {
			sourceIndex -= 1;
			updateIndex -= 1;
			actions.push([`.`, source[sourceIndex]]);
		}

		if (editBudget > 0) {
			if (isInsert) {
				updateIndex -= 1;
				actions.push([`+`, update[updateIndex]]);
			} else {
				sourceIndex -= 1;
				actions.push([`-`, source[sourceIndex]]);
			}
		}
	}

	actions.reverse();

	return actions;
}
