/**
 * @typedef {import('./index.d.ts').SchedulerOptions} SchedulerOptions
 */

/**
 * @typedef {import('./index.d.ts').Task<State>} Task
 * @template State
 */

/**
 * @typedef {import('./index.d.ts').Scheduler} Scheduler
 */

const DEFAULT_STEP_TIME_BUDGET = 1e3 / 60;
const DEFAULT_ESTIMATED_ITERATION_TIME = 4

/**
 * 
 * @param {SchedulerOptions} [options = {}]
 */
export function createScheduler(options = {}) {

    const {
        stepTimeBudget = DEFAULT_STEP_TIME_BUDGET,
        estimatedIterationTime = DEFAULT_ESTIMATED_ITERATION_TIME
    } = options

    const scheduleWork = (() => {

        let frameDeadline;
        let pendingCallback;
        const channel = new MessageChannel();

        /**
         * 
         * @returns {boolean}
         */
        const canContinue = () => (frameDeadline - globalThis.performance.now()) >= estimatedIterationTime;

        /**
         * @param {(canContinue: () => boolean ) => void} callback
         */
        const scheduleWork = (callback) => {
            setImmediate(function immediateCallback() {
                frameDeadline = globalThis.performance.now() + stepTimeBudget;
                pendingCallback = callback;
                channel.port1.postMessage(null);
            })
        };

        channel.port2.onmessage = () => { pendingCallback(canContinue); };
        return scheduleWork;
    })();

    /**
     * 
     * @param {Task<State>} task 
     * @param {State?} [initialState]
     * @template State
     * @returns {Promise<void>}
     */
    const performTask = (task, initialState) => {
        const { resolve, promise } = Promise.withResolvers();
        let state = initialState;
        let isFinished = false;
        /**
         * 
         * @param {() => boolean} canContinue_ 
         */
        const workLoop = (canContinue_) => {
            /**
             * @param {boolean} condition 
             * @returns {boolean}
             */
            const canContinue = (condition) => {
                if (!condition) {
                    isFinished = true;
                    return false;
                }
                return canContinue_();
            }
            state = task(canContinue, state)
            if (isFinished) {
                resolve();
            } else {
                scheduleWork(workLoop);
            }
        }
        scheduleWork(workLoop);
        return promise;
    }

    return { performTask };
}
