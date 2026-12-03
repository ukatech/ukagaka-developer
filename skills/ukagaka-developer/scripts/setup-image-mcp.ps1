<#
.SYNOPSIS
    Installs the optional image generation MCP server (mcp/gpt-image) into the home folder.
.DESCRIPTION
    Only for authors who have agreed to use an image generation AI (references/workflows/add-expression.md).
    - Copies mcp/gpt-image (server.mjs, package.json, package-lock.json) of the skill into
      <home folder>/mcp/gpt-image (the skill folder is replaced by updates, so the server does not run there).
    - Runs npm ci --omit=dev there.
    - With -Register, registers it in Claude Code (claude mcp add --scope user gpt-image-flare -- node <server.mjs>).
      Without it, prints the command and the path for other agents.
    - Prints whether an API key is saved. The key is never asked for here: the author saves it in their own
      terminal with node <server.mjs> --set-key (or sets OPENAI_API_KEY).
    Exit codes: 0 = installed, 1 = a step failed, 3 = Node.js 18 or later / npm not found.
.EXAMPLE
    powershell -NoProfile -ExecutionPolicy Bypass -File scripts/setup-image-mcp.ps1
.EXAMPLE
    powershell -NoProfile -ExecutionPolicy Bypass -File scripts/setup-image-mcp.ps1 -Register
#>
[CmdletBinding()]
param(
    [switch]$Register,
    # Ghost root folder (not needed by this script; accepted for symmetry with the other scripts).
    [string]$GhostRoot
)
$ErrorActionPreference = 'Stop'
. (Join-Path $PSScriptRoot 'lib/common.ps1')
Initialize-DevkitConsole -NoGhost

$name = 'gpt-image-flare'
$source = Join-Path (Split-Path -Parent $PSScriptRoot) 'mcp/gpt-image'
$target = Join-Path $DevkitHome 'mcp/gpt-image'
$server = Join-Path $target 'server.mjs'

# --- Node.js and npm ---------------------------------------------------------------------
$node = Get-Command node -ErrorAction SilentlyContinue
$npm = Get-Command npm -ErrorAction SilentlyContinue
if (-not $node -or -not $npm) {
    Write-Host '[missing] Node.js 18 or later (with npm) is needed: https://nodejs.org/'
    exit 3
}
# Single quotes inside: Windows PowerShell 5.1 drops double quotes in the arguments of native commands.
$major = [int](& node -p "process.versions.node.split('.')[0]")
if ($major -lt 18) {
    Write-Host "[missing] Node.js $major is too old; 18 or later is needed: https://nodejs.org/"
    exit 3
}
Write-Host "[ok] Node.js $(& node -v)"

# --- copy and install --------------------------------------------------------------------
foreach ($file in @('server.mjs', 'package.json', 'package-lock.json')) {
    if (-not (Test-Path -LiteralPath (Join-Path $source $file))) { Write-Host "[error] $file is missing in $source"; exit 1 }
}
if (-not (Test-Path -LiteralPath $target)) { New-Item -ItemType Directory -Path $target -Force | Out-Null }
foreach ($file in @('server.mjs', 'package.json', 'package-lock.json')) {
    Copy-Item -LiteralPath (Join-Path $source $file) -Destination (Join-Path $target $file) -Force
}
Write-Host "[ok] copied to $target"

Push-Location $target
try {
    # npm writes its progress to stderr; do not let that stop the script.
    $ErrorActionPreference = 'Continue'
    & npm ci --omit=dev --no-audit --no-fund 2>&1 | ForEach-Object { Write-Host "  $_" }
    $code = $LASTEXITCODE
    $ErrorActionPreference = 'Stop'
} finally {
    Pop-Location
}
if ($code -ne 0) { Write-Host "[error] npm ci failed (exit $code)"; exit 1 }
Write-Host '[ok] npm ci'

# --- register ----------------------------------------------------------------------------
$addCommand = "claude mcp add --scope user $name -- node `"$server`""
if ($Register) {
    $claude = Get-Command claude -ErrorAction SilentlyContinue
    if (-not $claude) {
        Write-Host '[error] the claude command was not found. Register it by hand:'
        Write-Host "  $addCommand"
        exit 1
    }
    $ErrorActionPreference = 'Continue'
    & claude mcp remove $name --scope user 2>&1 | Out-Null
    & claude mcp add --scope user $name -- node $server
    $code = $LASTEXITCODE
    $ErrorActionPreference = 'Stop'
    if ($code -ne 0) { Write-Host "[error] claude mcp add failed (exit $code)"; exit 1 }
    Write-Host "[ok] registered '$name' in Claude Code (user scope). Restart the agent to use it."
} else {
    Write-Host ''
    Write-Host 'To register it in Claude Code (user scope):'
    Write-Host "  $addCommand"
    Write-Host 'Other agents: add a stdio MCP server that runs'
    Write-Host "  node `"$server`""
}

# --- API key (only the status; the key itself is entered by the author) -------------------
Write-Host ''
& node $server --status
Write-Host ''
Write-Host 'If no API key is set, the author saves one in their own terminal (do not paste it into the chat):'
Write-Host "  node `"$server`" --set-key"
exit 0
