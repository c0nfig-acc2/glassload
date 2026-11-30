# Glassload

Glassload is a portable Windows download manager with a glass-style interface. It supports downloading YouTube videos as MP4 or MP3 and includes a built-in music player.

## Download

**[Download the Glassload v0.8.3.1 Windows installer][installer]** · [SHA-256 checksum][installer-checksum]

Run the installer, then open Glassload from the Windows Start menu. It installs for the current user without administrator privileges. To remove it, use Windows **Settings → Apps → Installed apps**.

For a portable copy, [download the ZIP][download], extract it, and run `Glassload.exe` from the `Glassload` folder. Both downloads are for 64-bit Windows and are unsigned. Glassload downloads yt-dlp and FFmpeg the first time you use its YouTube download feature.

Visit [Releases][releases] for other versions.

## Build the Windows installer

Install [Inno Setup 6.7][inno], then download the portable ZIP and obtain its SHA-256 digest from the GitHub release asset. Save the ZIP in `dist/` and run this example from the repository root in PowerShell.

```powershell
.\packaging\Build-WindowsInstaller.ps1 `
  -PortableZip .\dist\Glassload-portable-win64.zip `
  -Version 0.8.3.1 `
  -Sha256 f4de482c469bc50baa6f4878977bead732aaee54d2bf7ce7b1771fa157732fcc
```

If the compiler is installed in a custom location, pass its `ISCC.exe` path with `-IsccPath`. The script verifies the ZIP and writes the installer and its checksum to `dist/`. It packages the existing release binaries and their bundled license notices.

## Feedback and contributions

Open an [issue][issues] to report a bug or suggest a feature. For bug reports, include your Glassload version, Windows version, steps to reproduce the issue, and what you expected to happen.

The [Electron project](app/) is included in the repository. See the [contribution guide](CONTRIBUTING.md) for local setup and how to submit code or documentation changes.

## Contributors

- [matin (@c0nfig-acc2)][maintainer] — project owner and initial contributor

## License

See the [MIT license](LICENSE) included in this repository.

[download]: https://github.com/c0nfig-acc2/internet-download-manager-v.2-glass-ui/releases/download/v0.8.3.1/Glassload-portable-win64.zip
[installer]: https://github.com/c0nfig-acc2/internet-download-manager-v.2-glass-ui/releases/download/v0.8.3.1/Glassload-Setup-v0.8.3.1-win64.exe
[installer-checksum]: https://github.com/c0nfig-acc2/internet-download-manager-v.2-glass-ui/releases/download/v0.8.3.1/Glassload-Setup-v0.8.3.1-win64.exe.sha256
[releases]: https://github.com/c0nfig-acc2/internet-download-manager-v.2-glass-ui/releases
[issues]: https://github.com/c0nfig-acc2/internet-download-manager-v.2-glass-ui/issues
[maintainer]: https://github.com/c0nfig-acc2
[inno]: https://jrsoftware.org/inno-setup/downloads
