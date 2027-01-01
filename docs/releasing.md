# Releasing

Pushing a `v*` tag starts the [release workflow](../.github/workflows/release.yml). It checks the release, builds the package, and stages it on npm. Nothing is public until a maintainer approves the staged package with 2FA.

Run the `npm` commands below **outside the repository**, because npm refuses to run where `devEngines` requires pnpm. They need npm 11.15.0 or later and an npm account with 2FA enabled and publish access to `tablab`.

## One-time npm setup

Set up trusted publishing immediately before a release: a new trusted publisher expires unless its first publish succeeds within 2 days. If it expires, delete it and create it again.

1. On npmjs.com, open the `tablab` package settings and, under **Trusted Publisher**, choose **GitHub Actions**. Enter:
   - Organization or user: `raphaaj`
   - Repository: `tablab`
   - Workflow filename: `release.yml`
   - Environment name: leave empty
   - Allowed actions: leave `npm publish` and `npm dist-tag` off. `npm stage publish` is always allowed.

   Or from the command line:

   ```sh
   npm trust github tablab --repo raphaaj/tablab --file release.yml --allow-stage-publish
   ```

2. After the first release succeeds, open **Publishing access** in the package settings, select **Require two-factor authentication and disallow tokens**, and revoke any npm publish tokens that are no longer needed.

No npm token is stored in GitHub.

## Release a version

1. On an up-to-date `main`, make sure `CHANGELOG.md` has an entry for the version, and set its release date. Replace `(Unreleased)` in the heading so that it reads `## [x.y.z] - (YYYY-MM-DD)`, for example `## [1.0.0] - (2024-11-03)`. Commit the change, because the version command refuses to run with uncommitted changes.

2. Set the version. This updates `package.json`, commits it as `chore(release): x.y.z`, and creates the tag `vx.y.z`:

   ```sh
   pnpm run release:version <major | minor | patch | x.y.z>
   ```

3. Push the commit and the tag together. Pushing straight to `main` uses the administrator's exemption from its branch protection:

   ```sh
   git push --atomic origin main vx.y.z
   ```

4. Wait for the **Release** workflow to pass. It stops before uploading if the tag and package version differ, if the changelog has no dated entry for the version, or if any check fails.

5. Inspect the staged package, then [approve](#approve) or [reject](#reject) it.

Prerelease versions are not supported: npm requires an explicit dist-tag for them, so the workflow fails without staging anything.

## Inspect

Find the stage ID, then view and download the package:

```sh
npm login
npm stage list tablab
npm stage view <stage-id>
npm stage download <stage-id>
```

Staged packages are also listed in the **Staged Packages** tab of your npmjs.com account settings.

## Approve

Approving publishes the version to everyone under the `latest` tag, and asks for 2FA:

```sh
npm stage approve <stage-id>
```

Or click **Approve** on npmjs.com.

## Reject

Rejecting removes the staged package without publishing it, and asks for 2FA:

```sh
npm stage reject <stage-id>
```

Then fix the problem and release again with a new version. To reuse the same version, which was never public, delete the tag and create it again on the fixed commit:

```sh
git push --delete origin vx.y.z
git tag --delete vx.y.z
git tag --annotate vx.y.z --message "chore(release): x.y.z"
git push --atomic origin main vx.y.z
```

Do the same if the workflow fails because of the tagged code. If it fails for another reason, such as an incorrect trusted publisher, fix that and re-run the failed jobs on GitHub.
