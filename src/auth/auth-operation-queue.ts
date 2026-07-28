let authOperationChain: Promise<unknown> = Promise.resolve();

export function runAuthOperation<T>(operation: () => Promise<T>): Promise<T> {
  const run = authOperationChain.then(operation, operation);
  authOperationChain = run.then(
    () => undefined,
    () => undefined
  );
  return run;
}
