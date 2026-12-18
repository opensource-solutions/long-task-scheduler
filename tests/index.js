import { createScheduler } from "../src/index.js";

const { performTask } = createScheduler({
    stepTimeBudget: 1e3/60, // in milliseconds
    estimatedIterationTime: 4, // in milliseconds
});

(async () => {

    const SIZE = 1e3
    const BATCH = 1e2

    const veryLongArray = Array.from({ length: SIZE }, (_, i) => i);

    const initialIndex = 0;
    const n = veryLongArray.length;

    const transform = x => n - 1 - x;
    const results = [];
    let calls = 0;
    await performTask((canContinue, i) => {
        while (canContinue(i < n)) {
            results.push(transform(veryLongArray[i ++]));
            if ((i % BATCH) === 0) break; // simulate interruption
        }
        calls ++;
        return i;
    }, initialIndex);

    const match = results.every((x, i) => x === n - 1 - veryLongArray[i])
    if (!match)
        throw new Error('Unexpected result')
    if (calls < SIZE / BATCH)
        throw new Error('Unexpected number of calls')
})()
    .then(() => {
        console.log('All tests finished successfully.')
        process.exit(0)
    })
    .catch((error) => {
        console.error(error)
        process.exit(1)
    })
