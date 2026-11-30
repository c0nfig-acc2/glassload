# Contributing to Glassload

Use Windows and Node.js 24 to work on the app locally. From the repository root, run these commands in PowerShell.

```powershell
cd app
npm.cmd ci
npm.cmd run check
npm.cmd start
```

Glassload may stay in the system tray after you close its window. Use **Quit** from its tray menu to stop it. To keep development settings and download history separate from your installed copy, launch with an isolated profile.

```powershell
npm.cmd start -- "--user-data-dir=$env:TEMP\Glassload-dev"
```

The source in `app/` comes from the published `v0.8.3.1` portable build. The development dependency pins the Electron version shipped with that release. That Electron version is outside upstream support.

- `app/main.js` manages the desktop window, tray, and system integration.
- `app/preload.js` exposes desktop actions to the UI.
- `app/engine.js` handles download jobs and the local API.
- `app/ui/` contains the interface, assets, and the bundled liquidGL license.

For public contributions, fork the repository, create a branch, and open a pull request against `main`. Include the problem your change solves, how you tested it, and screenshots for visible changes. Open an [issue](https://github.com/c0nfig-acc2/internet-download-manager-v.2-glass-ui/issues) to discuss larger changes before you start.
