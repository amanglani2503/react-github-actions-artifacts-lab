# React GitHub Actions Lab: Artifacts and Job Outputs

A small React + Vite project with a GitHub Actions workflow that demonstrates:

- Uploading a build directory as a workflow artifact.
- Downloading that artifact in other jobs.
- Passing small values between jobs using job outputs.
- Creating job dependencies with `needs`.

## 1. Run the React app locally

You need Node.js 20 or later and npm.

```bash
npm install
npm run dev
```

Create a production build:

```bash
npm run build
```

Vite writes the production-ready static files into `dist/`.

## 2. Run the workflow on GitHub

1. Create an empty repository on GitHub.
2. Extract this project and push its contents to the repository's `master` branch.
3. Open the repository's **Actions** tab.
4. Select **React CI - Artifacts and Job Outputs**.
5. Open the latest workflow run and inspect each job and step.

The workflow runs on pushes to `master`, pull requests, and manual `workflow_dispatch` runs.

## 3. Understand the job graph

```text
prepare
   |
   v
 build
  /   \
 v     v
inspect  deploy_simulation
```

- `prepare` creates metadata and exposes it as job outputs.
- `build` depends on `prepare`, builds React, and uploads `dist/`.
- `inspect_artifact` depends on both `prepare` and `build`; it downloads and inspects the artifact.
- `deploy_simulation` also downloads the artifact and uses the metadata outputs to simulate a deployment.

Jobs that have no dependency relationship can run in parallel. Here, `inspect_artifact` and `deploy_simulation` can run at the same time after their dependencies finish.

## 4. Job outputs: pass small values between jobs

In `prepare`, the step has an ID:

```yaml
- name: Create values for downstream jobs
  id: metadata
  run: |
    echo "app_version=1.0.0" >> "$GITHUB_OUTPUT"
```

The step output is promoted to a job output:

```yaml
jobs:
  prepare:
    outputs:
      app_version: ${{ steps.metadata.outputs.app_version }}
```

A downstream job reads it using the `needs` context:

```yaml
needs: prepare
steps:
  - run: echo "Version is ${{ needs.prepare.outputs.app_version }}"
```

**The chain to remember:**

`step id` → `steps.<step_id>.outputs.<name>` → `jobs.<job_id>.outputs.<name>` → `needs.<job_id>.outputs.<name>`

`$GITHUB_OUTPUT` is the file a step writes to set its step outputs. It is not the same as `$GITHUB_ENV`: values written to `$GITHUB_ENV` become environment variables for later steps in the *same job*, whereas job outputs can be exposed to dependent jobs.

Job outputs are strings and are intended for small pieces of metadata or control information—not files or large data payloads.

## 5. Artifacts: pass files between jobs

The `build` job creates the `dist/` directory and uploads it:

```yaml
- name: Upload production build as an artifact
  uses: actions/upload-artifact@v4
  with:
    name: react-dist-123
    path: dist/
```

A later job downloads it:

```yaml
- name: Download the build artifact
  uses: actions/download-artifact@v4
  with:
    name: react-dist-123
    path: downloaded-dist/
```

In this project, the artifact name is dynamic. It is created in `prepare` and passed to both jobs as a job output.

Artifacts are useful when you need to pass compiled binaries, build directories, test reports, screenshots, coverage reports, or other files between jobs—or retain them for inspection after a workflow run.

## 6. Artifacts vs job outputs

| Question | Job outputs | Artifacts |
|---|---|---|
| What is passed? | Small string values | Files and directories |
| Typical content | Version, artifact name, decision | `dist/`, reports, packages |
| How is it read? | `needs.job.outputs.value` | `actions/download-artifact` |
| Best for | Metadata and coordination | File transfer and retention |

**Rule of thumb:** use job outputs to tell another job *what* to do or *which value* to use. Use artifacts to give another job the actual files it needs.

These mechanisms work well together: this workflow passes the artifact's name as a job output, then transfers the actual build files as an artifact.

## 7. Experiments to try

1. **Change the artifact name:** in `prepare`, change `ARTIFACT_NAME` to include a prefix such as `training-build-`. Confirm the build and both download jobs still work.
2. **Add a file:** before the upload step, add `echo "hello" > dist/hello.txt`. Confirm it appears in both download jobs.
3. **Add another output:** create `deployment_region=asia-south1` in the metadata step, expose it under `prepare.outputs`, and print it in `deploy_simulation`.
4. **Break the dependency:** temporarily remove `build` from `inspect_artifact.needs`. Observe why the download may run before the artifact exists. Restore it afterward.
5. **Inspect the artifact:** in the Actions run summary, find the Artifacts section and download the artifact to your computer.
6. **Change retention:** change `retention-days` from `7` to `1` and observe the configured retention period.

## 8. Important details

- A job gets a fresh runner by default. Do not assume files created in one job exist in another job.
- `needs` establishes job ordering and makes the dependency's outputs available.
- A job can access outputs only from jobs it lists in `needs`.
- `actions/upload-artifact@v4` and `actions/download-artifact@v4` are used here to transfer files within the same workflow run.
- The workflow uses `deploy_simulation`; it does not deploy to a real server or cloud account.
- The artifact is retained for 7 days in this example. Repository or organization retention limits may apply.
- `npm install` is used so the starter project works without a committed lockfile. For a production project, commit `package-lock.json` and prefer `npm ci` for reproducible CI installs.

## 9. Suggested next step

After you understand this workflow, extend it with a test job that creates a test report artifact. Then make a later job download and publish or inspect that report.
