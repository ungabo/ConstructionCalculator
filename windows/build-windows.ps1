$ErrorActionPreference = "Stop"

$Root = Split-Path -Parent $MyInvocation.MyCommand.Path
$Project = Join-Path $Root "ConstructionCalc"
$Build = Join-Path $Root "build"
$Out = Join-Path $Build "ConstructionCalculator.exe"
$Csc = "C:\Windows\Microsoft.NET\Framework64\v4.0.30319\csc.exe"

if (-not (Test-Path $Csc)) {
    $Csc = "C:\Windows\Microsoft.NET\Framework\v4.0.30319\csc.exe"
}
if (-not (Test-Path $Csc)) {
    throw "Could not find the .NET Framework C# compiler."
}

if (Test-Path $Build) {
    Remove-Item -LiteralPath $Build -Recurse -Force
}
New-Item -ItemType Directory -Force -Path $Build | Out-Null
Copy-Item -Path (Join-Path $Project "App") -Destination (Join-Path $Build "App") -Recurse -Force

& $Csc `
    /nologo `
    /target:winexe `
    /platform:anycpu `
    /out:$Out `
    /reference:System.dll `
    /reference:System.Drawing.dll `
    /reference:System.Windows.Forms.dll `
    (Join-Path $Project "Program.cs") `
    (Join-Path $Project "CalculatorForm.cs")

Write-Host "Built $Out"
