# Build the Glassload Windows installer

Install [Inno Setup 6.7](https://jrsoftware.org/inno-setup/downloads), then download the portable Windows ZIP from [GitHub Releases](https://github.com/c0nfig-acc2/glassload/releases). Save the ZIP in `dist/` and use the SHA-256 digest for that release asset.

Run this example for v0.8.3.3 from the repository root in PowerShell.

```powershell
.\packaging\Build-WindowsInstaller.ps1 `
  -PortableZip .\dist\Glassload-portable-win64.zip `
  -Version 0.8.3.3 `
  -Sha256 2fe86acb88713e873fb30abf039b1deb6ad75c0472cf13f3a77bf33b9ff9eaf4
```

If the compiler is installed in a custom location, pass its `ISCC.exe` path with `-IsccPath`. The script verifies the archive and writes the unsigned installer and its checksum to `dist/`. The input ZIP must contain the built Windows app under `Glassload/`, including `Glassload.exe` and its bundled license notices.
