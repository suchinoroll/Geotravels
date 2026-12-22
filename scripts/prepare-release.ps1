$ErrorActionPreference = 'Stop'
Set-Location (Join-Path $PSScriptRoot '..')
$out = New-Item -ItemType Directory -Path ("release/" + (Get-Date -Format 'yyyyMMdd-HHmmss-fff'))

# Package only the runtime files. Never copy a local Laravel installation wholesale.
function Write-ReleaseArchive($name, $root, $files, $dirs = @()) {
    $path = Join-Path $out.FullName "geotravels-$name.zip"
    $zip = [IO.Compression.ZipFile]::Open($path, 'Create')
    try {
        foreach ($dir in $dirs) { $null = $zip.CreateEntry("$dir/") }
        foreach ($file in $files) {
            $key = [IO.Path]::GetRelativePath($root, $file.FullName).Replace('\','/')
            if ($key -match '(^|/)(\.env(?!\.example$)|preview-data\.json|node_modules/|vendor/)|\.(map|sql|log|pem|key|zip)$' -or $key.StartsWith('..')) {
                throw "Unexpected release file $key"
            }
            $null = [IO.Compression.ZipFileExtensions]::CreateEntryFromFile($zip, $file.FullName, $key)
        }
    } finally { $zip.Dispose() }
    Write-Output $path
}

$site = Get-ChildItem dist -Recurse -Force -File
if (!(Test-Path dist/index.html) -or !$site) { throw 'Missing frontend build' }
Write-ReleaseArchive site (Resolve-Path dist).Path $site
$private = Get-ChildItem backend/app,backend/config,backend/routes,backend/legacy -Recurse -Filter '*.php' -File |
    Where-Object Name -ne 'CatalogueController.php'
foreach ($item in 'artisan','composer.json','composer.lock','.env.example','GEOTRAVELS.md','bootstrap/app.php','bootstrap/providers.php','public/index.php','public/.htaccess','resources/views/welcome.blade.php') {
    $private += Get-Item -Force "backend/$item"
}
Write-ReleaseArchive backend-source (Resolve-Path backend).Path $private @(
    'bootstrap/cache','database','storage/framework/cache/data','storage/framework/sessions',
    'storage/framework/views','storage/app/private','storage/app/public','storage/logs'
)
