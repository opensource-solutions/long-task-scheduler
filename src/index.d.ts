export type Task<State> = (canContinueWith: (condition: boolean) => boolean, state?: State) => State?;
export type Scheduler = { performTask: (task: Task<State>, initialState?: State) => Promise<void> };
export type SchedulerOptions = { stepTimeBudget?: number, estimatedIterationTime?: number };
export declare function createScheduler(options?: SchedulerOptions): Scheduler;
