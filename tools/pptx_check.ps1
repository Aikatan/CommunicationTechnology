# tools/pptx_check.ps1 - renders a .pptx with PowerPoint (COM) to PNG files, one per slide,
# so that the PowerPoint result can be compared with the website screenshots.
#   powershell -ExecutionPolicy Bypass -File tools/pptx_check.ps1 out/ch01-student.pptx out/pptshots/ch01
param([Parameter(Mandatory = $true)][string]$Pptx, [Parameter(Mandatory = $true)][string]$OutDir)
$ErrorActionPreference = "Stop"
$Pptx = (Resolve-Path $Pptx).Path
New-Item -ItemType Directory -Force $OutDir | Out-Null
$OutDir = (Resolve-Path $OutDir).Path
Get-ChildItem $OutDir -Filter "s*.png" | Remove-Item -Force

# open a copy outside OneDrive: PowerPoint treats a file that OneDrive is syncing as a shared
# document and stops with a hidden "Resolve Conflict" dialog
$copy = Join-Path ([System.IO.Path]::GetTempPath()) ("ct-check-" + [guid]::NewGuid().ToString("N") + ".pptx")
Copy-Item $Pptx $copy

# one PowerPoint check at a time on this computer: a second run waits for the first
$lock = New-Object System.Threading.Mutex($false, "Local\ctPptxCheck")
try { [void]$lock.WaitOne() } catch [System.Threading.AbandonedMutexException] { }
$app = $null
try {
  # a PowerPoint that is still closing rejects the new connection for a while: try again for
  # up to 2 minutes, then stop (a PowerPoint without a window that never answers must be ended
  # in Task Manager)
  for ($k = 0; ; $k++) {
    try { $app = New-Object -ComObject PowerPoint.Application; break }
    catch {
      if ($k -ge 60 -or $_.Exception.Message -notmatch "0x80010001|0x8001010A|rejected") { throw }
      Start-Sleep -Seconds 2
    }
  }
  # ReadOnly, Untitled, WithWindow = false
  $pres = $app.Presentations.Open($copy, -1, 0, 0)
  $n = $pres.Slides.Count
  for ($i = 1; $i -le $n; $i++) {
    $file = Join-Path $OutDir ("s{0:D3}.png" -f $i)
    # PowerPoint rejects COM calls while it is busy (RPC_E_CALL_REJECTED, or a call that
    # returns nothing): wait and try again
    for ($k = 0; ; $k++) {
      try { $pres.Slides.Item($i).Export($file, "PNG", 1280, 720); break }
      catch {
        if ($k -ge 40 -or $_.Exception.Message -notmatch "0x80010001|0x8001010A|rejected|null-valued") { throw }
        Start-Sleep -Milliseconds 500
      }
    }
  }
  "slides: " + $n
  $pres.Close()
} finally {
  if ($app) {
    for ($k = 0; $k -lt 20; $k++) {
      try { $app.Quit(); break } catch { Start-Sleep -Milliseconds 500 }
    }
    [System.Runtime.InteropServices.Marshal]::ReleaseComObject($app) | Out-Null
    Start-Sleep -Milliseconds 500
  }
  Remove-Item $copy -Force -ErrorAction SilentlyContinue
  $lock.ReleaseMutex()
}
