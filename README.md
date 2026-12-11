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

### Pull requests

`main` is protected. Create a branch for every change and open a pull request; direct pushes and force pushes are blocked.

Every pull request must bump the version in `package.json` and refresh `package-lock.json`:

```bash
npm version patch --no-git-tag-version
npm install --package-lock-only
```

The CI workflow runs typecheck, tests on Node.js 22/24/26, build, dependency audit, and checks that the version is:

- greater than the version on `main`
- greater than the latest version on npm
- not already published on npm

This prevents two pull requests from publishing the same version. If another pull request merged first, rebase on `main` and bump the version again.

### Releases

Merging a pull request into `main` publishes the new version to npm automatically (`.github/workflows/publish.yaml`) with provenance. Publishing uses [npm trusted publishing](https://docs.npmjs.com/trusted-publishers), so no long-lived npm token is stored in the repository.

### Maintainers

Configure trusted publishing once on npmjs.com under the package's **Settings > Trusted Publisher**:

- Organization or user: `marcelowa`
- Repository: `promise-all-properties`
- Workflow filename: `publish.yaml`
- Environment name: leave empty
- Allowed actions: enable `npm publish`

The workflow needs npm CLI 11.5.1 or newer, which the Node.js 24 release job provides.

Protect `main` (one-time setup, requires admin access):

```bash
gh api --method PUT repos/marcelowa/promise-all-properties/branches/main/protection \
  --input .github/branch-protection.json
```

### Contributions:

PR's are welcome just make sure the the PR is squashed (one commit) and the commit messages starts with one of the following prefixes:

`[INITIAL]`: The initial commit  
`[FEAT]`: Only changes that creating new features or modofying existing features, that are not bug fixes  
`[FIX]`: Only bug fixes  
`[DOCS]`: Only Documentation changes  
`[STYLE]`: Only changes that do not affect the meaning of the code (white-space, formatting, missing semi-colons, etc)  
`[REFACTOR]`: Only code changes that are neither fixes or features  
`[TEST]`: Only changes that are adding new tests or modifying existing tests  
`[TOOLS]`: Only changes that affect external processeses like build tools, dev tools, auxiliary tools and libraries such as documentation generation  
`[CLEANUP]`: Only code removal: code lines, comment lines or files without affecting the project whatsoever

## License

Public domain [Unlicense][unlicense]

[unlicense]: http://unlicense.org/
