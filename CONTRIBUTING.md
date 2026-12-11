# Contributing

## Development

Requires Node.js 22.18 or newer. The tests run on the built-in Node.js test runner, which executes the TypeScript sources directly.

```bash
npm ci
npm test
npm run typecheck
npm run build
```

## Branches and pull requests

`main` is protected. Create a branch for every change and open a pull request; direct pushes and force pushes are blocked.

Every pull request must bump the version in `package.json` and refresh `package-lock.json`:

```bash
npm version patch --no-git-tag-version
npm install --package-lock-only
```

CI runs typecheck, tests on Node.js 22/24/26, build, dependency audit, package contents check, and verifies that the version is:

- greater than the version on `main`
- greater than the latest version on npm
- not already published on npm

This prevents two pull requests from publishing the same version. If another pull request merged first, rebase on `main` and bump the version again.

Pull requests are squash-merged, and the squash commit uses the pull request title, so start the title with one of the prefixes below.

## Commit messages

Start commit messages and pull request titles with one of:

`[INITIAL]`: The initial commit  
`[FEAT]`: New features or changes to existing features that are not bug fixes  
`[FIX]`: Bug fixes  
`[DOCS]`: Documentation changes  
`[STYLE]`: Changes that do not affect the meaning of the code (whitespace, formatting, missing semicolons, etc.)  
`[REFACTOR]`: Code changes that are neither fixes nor features  
`[TEST]`: Adding or modifying tests  
`[TOOLS]`: Changes to build tools, dev tools, or auxiliary tooling such as documentation generation  
`[CLEANUP]`: Code or file removal without affecting the project

## Releases

Merging a pull request into `main` publishes the new version to npm and creates a GitHub Release tagged `v<version>` with generated release notes. Publishing uses [npm trusted publishing](https://docs.npmjs.com/trusted-publishers) with provenance, so no long-lived npm token is stored in the repository.

## Maintainers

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
