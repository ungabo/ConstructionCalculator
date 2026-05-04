# Android

This folder contains a native Android WebView app that runs the calculator from local assets.

Build on this machine:

```powershell
.\build-apk.ps1
```

Output:

```text
build\outputs\ConstructionCalculator-debug.apk
```

The build script uses the Unity-bundled Android SDK/OpenJDK detected on this workstation and does not require downloading Gradle plugins.
