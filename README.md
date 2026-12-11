# Promise all properties

[![tests](https://github.com/marcelowa/promise-all-properties/actions/workflows/ci.yaml/badge.svg)](https://github.com/marcelowa/promise-all-properties/actions/workflows/ci.yaml)

A helper function that receives an object with a [Promise] in each property and returns a promise that resolves to an object with the same properties and the resolved values of the promises.

The returned promise is rejected in the following cases:

1. The input argument is not an "object"
2. At least one of the promises are rejected

[Promise]: https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Promise

## Requirements

- ES6 Promise supporting Javascript engine (browser or Node.js), or at least an ES6 Promise polyfill
- a node package manager installed (such as NPM or Yarn)
- No runtime dependencies

## Usage example (ES6/Typescript):

```javascript
import promiseAllProperties from "promise-all-properties";

const promisesObject = {
  someProperty: Promise.resolve("resolve value"),
  anotherProperty: Promise.resolve("another resolved value"),
};

const promise = promiseAllProperties(promisesObject);

promise.then((resolvedObject) => {
  console.log(resolvedObject);
  // {
  //   someProperty: 'resolve value',
  //   anotherProperty: 'another resolved value'
  // }
});
```

## Promise all settled properties

This helper function works the same as `promiseAllProperties`, except it uses [`Promise.allSettled`][allSettled] instead of [`Promise.all`][all]. It is therefore possible to get the status of all the promises, regardless of how many of them were fulfilled or rejected.

Usage example:

```javascript
import { promiseAllSettledProperties } from "promise-all-properties";

const promisesObject = {
  someProperty: Promise.resolve("resolve value"),
  anotherProperty: Promise.reject(new Error("a rejection")),
  yetAnotherProperty: Promise.reject(new Error("another rejection")),
};

const promise = promiseAllSettledProperties(promisesObject);

promise.then((resolvedObject) => {
  console.log(resolvedObject);
  // {
  //   someProperty: {status: 'fulfilled', value: 'resolve value'},
  //   anotherProperty: {status: 'rejected', reason: Error('a rejection')},
  //   yetAnotherProperty: {status: 'rejected', reason: Error('another rejection')}
  // }
});

// By comparison, promiseAllProperties(promisesObject) would reject with Error('a rejection')
```

[allSettled]: https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Promise/allSettled
[all]: https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Promise/all

## Breaking changes

### v6.0.0

- Minimum Node.js version is now 18.0.0 to fix lodash prototype pollution vulnerability

### v4.0.0

- Minimum Node.js version is now 12.20.0 to support the promiseAllSettledProperties method

### v3.0.0

- Passing an Array of values causes the promise to be rejected as invalid
- Stricter TypeScript signature now errors on non-object arguments.

## Developers

Requires Node.js 22.18 or newer: the tests run on the built-in Node.js test runner, which executes the TypeScript sources directly.

### Run tests:

```bash
npm test
```

### Typecheck:

```bash
npm run typecheck
```

### Build:

```bash
npm run build
```

See [CONTRIBUTING.md](CONTRIBUTING.md) for branching, versioning, commit message, and release rules.

## Releases

Release notes are published on the [GitHub Releases](https://github.com/marcelowa/promise-all-properties/releases) page. Each release is also published to npm with provenance.

## License

Public domain [Unlicense][unlicense]

[unlicense]: http://unlicense.org/
