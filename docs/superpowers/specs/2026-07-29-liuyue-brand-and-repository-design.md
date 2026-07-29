# Liuyue Brand And Repository Design

## Goal

Rename the current Liupai release identity to Liuyue and prepare one owned GitHub repository target without publishing code or releases yet.

## Canonical Names

- Product name (Chinese): `流月`
- Product name (English): `Liuyue Music`
- GitHub owner: `duyue520`
- GitHub repository: `liuyue-music-desktop`
- Package/product identifier: `liuyue`
- Application identifier: `cn.liuyue.music.desktop`
- Custom protocol: `liuyue`

## Scope

Update visible branding, package/build identifiers, generated artifact names, legal product references, and the owned update/publish configuration to use the canonical names. Preserve upstream Apache-2.0 attribution and third-party notices.

Do not create the GitHub repository, push source code, publish releases, enable automatic updates, connect payments, or change music content behavior in this task.

## Release Safety

The updater remains disabled until an owned release endpoint is explicitly configured. Packaging may use `duyue520/liuyue-music-desktop` only when the existing release environment variables are supplied.

## Verification

Add/adjust focused tests for the canonical identifiers and updater safety. Run the relevant tests, lint, build, and Windows package commands before delivering updated artifacts.
