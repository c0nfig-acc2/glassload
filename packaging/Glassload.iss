[Setup]
AppId=Glassload.Windows
AppName=Glassload
AppVersion={#ReleaseVersion}
VersionInfoVersion={#ReleaseVersion}
AppPublisher=Glassload
AppPublisherURL=https://github.com/c0nfig-acc2/internet-download-manager-v.2-glass-ui
AppSupportURL=https://github.com/c0nfig-acc2/internet-download-manager-v.2-glass-ui/issues
AppUpdatesURL=https://github.com/c0nfig-acc2/internet-download-manager-v.2-glass-ui/releases
DefaultDirName={localappdata}\Programs\Glassload
PrivilegesRequired=lowest
ArchitecturesAllowed=x64compatible
ArchitecturesInstallIn64BitMode=x64compatible
OutputBaseFilename=Glassload-Setup-v{#ReleaseVersion}-win64
Compression=lzma2/fast
UninstallDisplayIcon={app}\Glassload.exe
CloseApplications=yes
RestartApplications=no
WizardStyle=modern

[Files]
Source: "{#PayloadDir}\*"; DestDir: "{app}"; Flags: ignoreversion recursesubdirs createallsubdirs

[Tasks]
Name: "desktopicon"; Description: "Create a desktop shortcut"; Flags: unchecked

[Icons]
Name: "{userprograms}\Glassload"; Filename: "{app}\Glassload.exe"; WorkingDir: "{app}"
Name: "{userdesktop}\Glassload"; Filename: "{app}\Glassload.exe"; WorkingDir: "{app}"; Tasks: desktopicon
