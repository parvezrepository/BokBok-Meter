declare module 'node:test' {
  export interface TestOptions {
    skip?: boolean | string;
    todo?: boolean | string;
    only?: boolean;
    timeout?: number;
  }

  export type TestFn = (t?: unknown) => void | Promise<void>;

  export function describe(name: string, fn: () => void): void;
  export function describe(name: string, options: TestOptions, fn: () => void): void;

  export function it(name: string, fn: TestFn): void;
  export function it(name: string, options: TestOptions, fn: TestFn): void;

  export function test(name: string, fn: TestFn): void;
  export function test(name: string, options: TestOptions, fn: TestFn): void;

  const defaultTest: typeof test;
  export default defaultTest;
}

declare module 'node:assert/strict' {
  export function ok(value: unknown, message?: string | Error): asserts value;
  export function equal<T>(actual: unknown, expected: T, message?: string | Error): asserts actual is T;
  export function notEqual(actual: unknown, expected: unknown, message?: string | Error): void;
  export function strictEqual<T>(actual: unknown, expected: T, message?: string | Error): asserts actual is T;
  export function notStrictEqual(actual: unknown, expected: unknown, message?: string | Error): void;
  export function deepEqual<T>(actual: unknown, expected: T, message?: string | Error): asserts actual is T;
  export function deepStrictEqual<T>(actual: unknown, expected: T, message?: string | Error): asserts actual is T;
  export function notDeepEqual(actual: unknown, expected: unknown, message?: string | Error): void;
  export function match(value: string, regExp: RegExp, message?: string | Error): void;
  export function doesNotMatch(value: string, regExp: RegExp, message?: string | Error): void;
  export function throws(fn: () => unknown, message?: string | Error): void;
  export function doesNotThrow(fn: () => unknown, message?: string | Error): void;
  export function fail(message?: string | Error): never;

  const assertNamespace: {
    ok: typeof ok;
    equal: typeof equal;
    notEqual: typeof notEqual;
    strictEqual: typeof strictEqual;
    notStrictEqual: typeof notStrictEqual;
    deepEqual: typeof deepEqual;
    deepStrictEqual: typeof deepStrictEqual;
    notDeepEqual: typeof notDeepEqual;
    match: typeof match;
    doesNotMatch: typeof doesNotMatch;
    throws: typeof throws;
    doesNotThrow: typeof doesNotThrow;
    fail: typeof fail;
  };
  export default assertNamespace;
}
