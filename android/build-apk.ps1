param(
    [string]$UnityAndroidRoot = "C:\Program Files\Unity\Hub\Editor\6000.0.8f1\Editor\Data\PlaybackEngines\AndroidPlayer",
    [string]$Configuration = "debug"
)

$ErrorActionPreference = "Stop"

$ProjectRoot = Split-Path -Parent $MyInvocation.MyCommand.Path
$AppRoot = Join-Path $ProjectRoot "app\src\main"
$BuildRoot = Join-Path $ProjectRoot "build"
$SdkRoot = Join-Path $UnityAndroidRoot "SDK"
$JavaHome = Join-Path $UnityAndroidRoot "OpenJDK"
$BuildTools = Join-Path $SdkRoot "build-tools\34.0.0"
$PlatformJar = Join-Path $SdkRoot "platforms\android-34\android.jar"

$Aapt2 = Join-Path $BuildTools "aapt2.exe"
$D8 = Join-Path $BuildTools "d8.bat"
$ZipAlign = Join-Path $BuildTools "zipalign.exe"
$ApkSigner = Join-Path $BuildTools "apksigner.bat"
$Javac = Join-Path $JavaHome "bin\javac.exe"
$Jar = Join-Path $JavaHome "bin\jar.exe"
$Keytool = Join-Path $JavaHome "bin\keytool.exe"

foreach ($Tool in @($Aapt2, $D8, $ZipAlign, $ApkSigner, $Javac, $Jar, $Keytool, $PlatformJar)) {
    if (-not (Test-Path $Tool)) {
        throw "Required Android build tool was not found: $Tool"
    }
}

$env:JAVA_HOME = $JavaHome
$env:PATH = (Join-Path $JavaHome "bin") + ";" + $env:PATH

if (Test-Path $BuildRoot) {
    Remove-Item -LiteralPath $BuildRoot -Recurse -Force
}
New-Item -ItemType Directory -Force -Path $BuildRoot | Out-Null
New-Item -ItemType Directory -Force -Path (Join-Path $BuildRoot "compiled") | Out-Null
New-Item -ItemType Directory -Force -Path (Join-Path $BuildRoot "gen") | Out-Null
New-Item -ItemType Directory -Force -Path (Join-Path $BuildRoot "classes") | Out-Null
New-Item -ItemType Directory -Force -Path (Join-Path $BuildRoot "dex") | Out-Null
New-Item -ItemType Directory -Force -Path (Join-Path $BuildRoot "outputs") | Out-Null

$CompiledZip = Join-Path $BuildRoot "compiled\resources.zip"
$UnsignedApk = Join-Path $BuildRoot "outputs\unsigned.apk"
$AlignedApk = Join-Path $BuildRoot "outputs\aligned.apk"
$FinalApk = Join-Path $BuildRoot "outputs\ConstructionCalculator-$Configuration.apk"
$DebugKeystore = Join-Path $BuildRoot "debug.keystore"

& $Aapt2 compile --dir (Join-Path $AppRoot "res") -o $CompiledZip
if ($LASTEXITCODE -ne 0) { throw "aapt2 compile failed." }
& $Aapt2 link `
    -I $PlatformJar `
    --manifest (Join-Path $AppRoot "AndroidManifest.xml") `
    -A (Join-Path $AppRoot "assets") `
    --java (Join-Path $BuildRoot "gen") `
    --min-sdk-version 23 `
    --target-sdk-version 34 `
    -o $UnsignedApk `
    $CompiledZip
if ($LASTEXITCODE -ne 0) { throw "aapt2 link failed." }

$JavaFiles = Get-ChildItem -Path (Join-Path $AppRoot "java") -Recurse -Filter *.java | ForEach-Object { $_.FullName }
& $Javac -encoding UTF-8 -source 1.8 -target 1.8 -bootclasspath $PlatformJar -d (Join-Path $BuildRoot "classes") $JavaFiles
if ($LASTEXITCODE -ne 0) { throw "javac failed." }
$ClassFiles = Get-ChildItem -Path (Join-Path $BuildRoot "classes") -Recurse -Filter *.class | ForEach-Object { $_.FullName }
& $D8 --min-api 23 --output (Join-Path $BuildRoot "dex") $ClassFiles
if ($LASTEXITCODE -ne 0) { throw "d8 failed." }
& $Jar uf $UnsignedApk -C (Join-Path $BuildRoot "dex") "classes.dex"
if ($LASTEXITCODE -ne 0) { throw "jar update failed." }

& $ZipAlign -f 4 $UnsignedApk $AlignedApk
if ($LASTEXITCODE -ne 0) { throw "zipalign failed." }

& $Keytool -genkeypair `
    -keystore $DebugKeystore `
    -storepass android `
    -alias androiddebugkey `
    -keypass android `
    -dname "CN=Android Debug,O=Android,C=US" `
    -keyalg RSA `
    -keysize 2048 `
    -validity 10000 | Out-Null
if ($LASTEXITCODE -ne 0) { throw "keytool failed." }

& $ApkSigner sign `
    --ks $DebugKeystore `
    --ks-pass pass:android `
    --key-pass pass:android `
    --out $FinalApk `
    $AlignedApk
if ($LASTEXITCODE -ne 0) { throw "apksigner sign failed." }

& $ApkSigner verify $FinalApk
if ($LASTEXITCODE -ne 0) { throw "apksigner verify failed." }
Write-Host "Built $FinalApk"
