# long-task-scheduler

Scheduler for long-running tasks

## Warning

Be careful! Current version works only with Node.js.
Other variations still in progress.

## Installation

```sh
npm install long-task-scheduler
```

## Usage

Create scheduler:

```js
import { createScheduler } from 'long-task-scheduler'

const { performTask } = createScheduler({
    stepTimeBudget: 1e3/60, // in milliseconds
    estimatedIterationTime: 4, // in milliseconds
});
```

## Example

Transform a large arrays:

```js
const veryLongArray = ... // omit initialization
const n = veryLongArray.length;
const initialIndex = 0;
const results = [];
await performTask((canContinue, i) => {
    while (canContinue(i < n))
        results.push(transform(veryLongArray[i ++]));
    return i;
}, initialIndex);
```

## Testing

Running tests:

```sh
npm run test
```

## License

MIT
