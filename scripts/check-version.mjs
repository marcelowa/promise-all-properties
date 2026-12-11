import { readFile } from 'node:fs/promises';

const REGISTRY = 'https://registry.npmjs.org';
const PACKAGE_JSON = new URL('../package.json', import.meta.url);
const PACKAGE_LOCK = new URL('../package-lock.json', import.meta.url);
const SEMVER_PATTERN = /^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)(?:-(?:0|[1-9]\d*|\d*[A-Za-z-][0-9A-Za-z-]*)(?:\.(?:0|[1-9]\d*|\d*[A-Za-z-][0-9A-Za-z-]*))*)?$/;

function fail(message) {
  console.error(`Version check failed: ${message}`);
  process.exit(1);
}

function parseVersion(version) {
  const match = SEMVER_PATTERN.exec(version);
  if (!match) {
    return null;
  }

  return {
    major: Number(match[1]),
    minor: Number(match[2]),
    patch: Number(match[3]),
    prerelease: match[4] ? match[4].split('.') : [],
  };
}

function compareVersions(left, right) {
  for (const part of ['major', 'minor', 'patch']) {
    if (left[part] !== right[part]) {
      return left[part] < right[part] ? -1 : 1;
    }
  }

  if (left.prerelease.length === 0 && right.prerelease.length === 0) {
    return 0;
  }
  if (left.prerelease.length === 0) {
    return 1;
  }
  if (right.prerelease.length === 0) {
    return -1;
  }

  const length = Math.max(left.prerelease.length, right.prerelease.length);
  for (let index = 0; index < length; index += 1) {
    const leftPart = left.prerelease[index];
    const rightPart = right.prerelease[index];

    if (leftPart === undefined) {
      return -1;
    }
    if (rightPart === undefined) {
      return 1;
    }

    const leftIsNumber = /^\d+$/.test(leftPart);
    const rightIsNumber = /^\d+$/.test(rightPart);

    if (leftIsNumber && rightIsNumber) {
      if (Number(leftPart) !== Number(rightPart)) {
        return Number(leftPart) < Number(rightPart) ? -1 : 1;
      }
    } else if (leftIsNumber !== rightIsNumber) {
      return leftIsNumber ? -1 : 1;
    } else if (leftPart !== rightPart) {
      return leftPart < rightPart ? -1 : 1;
    }
  }

  return 0;
}

async function fetchRegistryVersion(name, selector) {
  const url = `${REGISTRY}/${encodeURIComponent(name)}/${encodeURIComponent(selector)}`;
  let response;

  try {
    response = await fetch(url, { headers: { accept: 'application/json' } });
  } catch (error) {
    fail(`could not reach the npm registry: ${error.message}`);
  }

  if (response.status === 404) {
    return null;
  }
  if (!response.ok) {
    fail(`npm registry returned HTTP ${response.status} for ${url}`);
  }

  const data = await response.json();
  return typeof data.version === 'string' ? data.version : null;
}

const packageJson = JSON.parse(await readFile(PACKAGE_JSON, 'utf8'));
const packageLock = JSON.parse(await readFile(PACKAGE_LOCK, 'utf8'));
const { name, version } = packageJson;

if (!name) {
  fail('package.json is missing a name.');
}

const parsedVersion = parseVersion(version);
if (!parsedVersion) {
  fail(`package.json version "${version}" is not a valid semver version.`);
}
if (parsedVersion.prerelease.length > 0) {
  fail('prerelease versions are not supported by this release pipeline; use a stable x.y.z version.');
}

const lockVersion = packageLock.version;
const lockRootVersion = packageLock.packages?.['']?.version;
if (lockVersion !== version || lockRootVersion !== version) {
  fail(
    `package-lock.json versions (top-level ${lockVersion ?? 'missing'}, root ${lockRootVersion ?? 'missing'}) ` +
      `do not match package.json (${version}). Run "npm install --package-lock-only".`
  );
}

const baseVersion = process.env.BASE_VERSION?.trim();
if (baseVersion) {
  const parsedBaseVersion = parseVersion(baseVersion);
  if (!parsedBaseVersion) {
    fail(`base branch version "${baseVersion}" is not a valid semver version.`);
  }

  if (compareVersions(parsedVersion, parsedBaseVersion) <= 0) {
    fail(
      `version ${version} must be greater than the base branch version ${baseVersion}. ` +
        'Another pull request may have used the same version; rebase on the base branch and bump the version.'
    );
  }
}

const latestVersion = await fetchRegistryVersion(name, 'latest');
if (latestVersion) {
  const parsedLatestVersion = parseVersion(latestVersion);
  if (!parsedLatestVersion) {
    fail(`the latest published version "${latestVersion}" is not a valid semver version.`);
  }

  if (compareVersions(parsedVersion, parsedLatestVersion) <= 0) {
    fail(
      `version ${version} must be greater than the latest published version ${latestVersion}. ` +
        'Bump the version in package.json and package-lock.json.'
    );
  }
}

const publishedVersion = await fetchRegistryVersion(name, version);
if (publishedVersion) {
  fail(`${name}@${version} is already published on npm. Bump the version.`);
}

const baseMessage = baseVersion ? ` and greater than the base branch version ${baseVersion}` : '';
const latestMessage = latestVersion ? ` and greater than the latest published version ${latestVersion}` : '';
console.log(`Version OK: ${name}@${version} is unpublished${latestMessage}${baseMessage}.`);
