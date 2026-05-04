# Windows

This folder contains a compiled WinForms shell that loads the calculator from local app files.

Build on this machine without downloading anything:

```powershell
.\build-windows.ps1
```

Run the built executable:

```powershell
.\build\ConstructionCalculator.exe
```

If a .NET SDK is installed later, the included SDK-style project can also be built:

```powershell
dotnet build .\ConstructionCalc\ConstructionCalc.csproj -c Release
```
