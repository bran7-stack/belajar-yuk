param([switch]$DebugBuild)

$ErrorActionPreference = "Stop"
$root = Split-Path -Parent $PSScriptRoot
Set-Location $root

function Get-JdkMajor([string]$path) {
    $release = Join-Path $path "release"
    if (Test-Path $release) {
        $line = Get-Content $release | Where-Object { $_ -like "JAVA_VERSION=*" } | Select-Object -First 1
        if ($line -match 'JAVA_VERSION="?(\d+)') { return [int]$Matches[1] }
    }
    return 0
}

function Find-Jdk {
    $candidates = @("$env:LOCALAPPDATA\android-build\jdk-21", $env:JAVA_HOME)
    $candidates += Get-ChildItem "$env:LOCALAPPDATA\Programs\Eclipse Adoptium", "C:\Program Files\Eclipse Adoptium" -Directory -ErrorAction SilentlyContinue |
        Where-Object { $_.Name -like "jdk-21*" } |
        Select-Object -ExpandProperty FullName
    foreach ($path in ($candidates | Select-Object -Unique)) {
        if ($path -and (Test-Path "$path\bin\java.exe") -and (Get-JdkMajor $path) -eq 21) { return $path }
    }
    throw "JDK 21 tidak ditemukan. Set JAVA_HOME ke instalasi JDK 21."
}

$jdk = Find-Jdk
$sdk = if ($env:ANDROID_HOME) {
    $env:ANDROID_HOME
} elseif (Test-Path "$env:LOCALAPPDATA\Android\Sdk") {
    "$env:LOCALAPPDATA\Android\Sdk"
} else {
    throw "Android SDK tidak ditemukan. Set ANDROID_HOME."
}

$env:JAVA_HOME = $jdk
$env:ANDROID_HOME = $sdk
$env:ANDROID_SDK_ROOT = $sdk
$env:PATH = "$jdk\bin;$sdk\platform-tools;$env:PATH"

$version = (Get-Content "$root\package.json" -Raw | ConvertFrom-Json).version
$variant = if ($DebugBuild) { "debug" } else { "release" }

Write-Output "JDK     : $jdk"
Write-Output "SDK     : $sdk"
Write-Output "Versi   : $version ($variant)"

npm run android:sync
if ($LASTEXITCODE -ne 0) { throw "Build web / sinkronisasi gagal." }

Set-Location "$root\android"
if ($DebugBuild) {
    .\gradlew.bat assembleDebug
} else {
    .\gradlew.bat assembleRelease
}
if ($LASTEXITCODE -ne 0) { throw "Build APK gagal." }

$source = "app\build\outputs\apk\$variant\app-$variant.apk"
if (-not (Test-Path $source)) { throw "APK tidak ditemukan: $source" }

$outDir = "$root\dist-apk"
New-Item -ItemType Directory -Force -Path $outDir | Out-Null
$target = "$outDir\Belajar-Yuk-$version-$variant.apk"
Copy-Item $source $target -Force

$size = [math]::Round((Get-Item $target).Length / 1MB, 1)
Write-Output "APK siap: $target ($size MB)"
