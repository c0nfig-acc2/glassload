# Glassload

Glassload is a Windows desktop app for managing downloads and playing media. Queue, pause, resume, or schedule downloads, save YouTube videos as MP4 or MP3, and organize music into playlists in the built-in player.

## Download Glassload v0.8.3.2 for Windows

| Package | How to use it |
| --- | --- |
| [Windows installer][installer] · [SHA-256][installer-checksum] | Run setup and open Glassload from the Start menu. It installs for your user account without administrator privileges. |
| [Portable ZIP][portable] · [SHA-256][portable-checksum] | Extract the archive and run `Glassload.exe` inside the `Glassload` folder. |

Both packages are for 64-bit Windows and are unsigned. The first time you use YouTube downloads, Glassload downloads yt-dlp and FFmpeg. See [GitHub Releases][releases] for all downloads.

## Start developing

From the repository root on Windows with Node.js 24, run these commands in PowerShell.

```powershell
cd app
npm.cmd ci
npm.cmd run check
npm.cmd start
```

- [`app/`](app/) contains the Electron app, download engine, and interface.
- [`packaging/`](packaging/) contains the Windows installer recipe and build instructions.
- [Contributing](CONTRIBUTING.md) covers development profiles, bug reports, and pull requests.

Report a problem or propose a change in [GitHub Issues][issues].

## License

Glassload is available under the [MIT license](LICENSE). The bundled liquidGL library includes its [own license notice](app/ui/liquidGL.LICENSE.txt).

[portable]: https://github.com/c0nfig-acc2/glassload/releases/download/v0.8.3.2/Glassload-portable-win64.zip
[portable-checksum]: https://github.com/c0nfig-acc2/glassload/releases/download/v0.8.3.2/Glassload-portable-win64.zip.sha256
[installer]: https://github.com/c0nfig-acc2/glassload/releases/download/v0.8.3.2/Glassload-Setup-v0.8.3.2-win64.exe
[installer-checksum]: https://github.com/c0nfig-acc2/glassload/releases/download/v0.8.3.2/Glassload-Setup-v0.8.3.2-win64.exe.sha256
[releases]: https://github.com/c0nfig-acc2/glassload/releases
[issues]: https://github.com/c0nfig-acc2/glassload/issues
