export function assert(condition: any, msg?: string): asserts condition {
  if (!condition) {
    throw new AssertionError(msg);
  }
}

class AssertionError extends Error {
    constructor(msg = "Assertion failed!") {
        super(msg);
        this.name = "AssertionError";
    }
}
