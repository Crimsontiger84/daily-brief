# Registers the Windows scheduled task that refreshes the daily brief every morning
# through the AI Company bridge (run_daily_bridge.py). ASCII-only on purpose (PowerShell 5.1).
# Usage:   powershell -ExecutionPolicy Bypass -File scripts\register_daily_task.ps1 [-Time 07:30]
# Remove:  Unregister-ScheduledTask -TaskName 'DailyBrief-Bridge' -Confirm:$false
param([string]$Time = '07:30')

$Repo = Split-Path -Parent $PSScriptRoot
$Company = Split-Path -Parent (Split-Path -Parent $Repo)
$Py = Join-Path $Company '.venv\Scripts\python.exe'
if (-not (Test-Path $Py)) { $Py = (Get-Command python).Source }

$Action = New-ScheduledTaskAction -Execute $Py -Argument 'scripts\run_daily_bridge.py' -WorkingDirectory $Repo
$Triggers = @(New-ScheduledTaskTrigger -Daily -At $Time)
# Catch-up at logon (script skips when today's brief already exists). Needs rights on some PCs.
$Triggers += New-ScheduledTaskTrigger -AtLogOn -User "$env:USERDOMAIN\$env:USERNAME"
$Settings = New-ScheduledTaskSettingsSet -StartWhenAvailable -AllowStartIfOnBatteries -DontStopIfGoingOnBatteries -ExecutionTimeLimit (New-TimeSpan -Hours 4) -MultipleInstances IgnoreNew

try {
    Register-ScheduledTask -TaskName 'DailyBrief-Bridge' -Action $Action -Trigger $Triggers -Settings $Settings -Description 'Daily brief refresh via AI Company bridge (Antigravity standby)' -Force -ErrorAction Stop | Out-Null
    Write-Host "Registered: DailyBrief-Bridge (daily $Time + at logon)"
} catch {
    Write-Host "Logon trigger refused ($($_.Exception.Message)). Registering daily trigger only."
    Register-ScheduledTask -TaskName 'DailyBrief-Bridge' -Action $Action -Trigger $Triggers[0] -Settings $Settings -Description 'Daily brief refresh via AI Company bridge (Antigravity standby)' -Force | Out-Null
    Write-Host "Registered: DailyBrief-Bridge (daily $Time)"
}
