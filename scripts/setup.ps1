# Usage: . .\scripts\setup.ps1
$env:ANTHROPIC_BASE_URL = if ($env:WANAPI_ANTHROPIC_BASE_URL) { $env:WANAPI_ANTHROPIC_BASE_URL } else { "https://api.wanapi.ai" }
$env:ANTHROPIC_MODEL = if ($env:WANAPI_CLAUDE_MODEL) { $env:WANAPI_CLAUDE_MODEL } else { "claude-sonnet-5-6" }
$env:ANTHROPIC_SMALL_FAST_MODEL = if ($env:WANAPI_CLAUDE_FAST_MODEL) { $env:WANAPI_CLAUDE_FAST_MODEL } else { "claude-sonnet-5-6" }

if (-not $env:ANTHROPIC_AUTH_TOKEN) {
  $sec = Read-Host -Prompt "WanAPI key (claude max group)" -AsSecureString
  $bstr = [System.Runtime.InteropServices.Marshal]::SecureStringToBSTR($sec)
  try {
    $env:ANTHROPIC_AUTH_TOKEN = [System.Runtime.InteropServices.Marshal]::PtrToStringAuto($bstr)
  } finally {
    [System.Runtime.InteropServices.Marshal]::ZeroFreeBSTR($bstr)
  }
}

Write-Host "Configured Claude Code -> $($env:ANTHROPIC_BASE_URL) (model=$($env:ANTHROPIC_MODEL))"
