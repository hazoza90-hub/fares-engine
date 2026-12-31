param(
    [Parameter(Mandatory = $true)]
    [string]$CompId,

    [string]$OutPath = "",

    [int]$StillFrame = -1,

    [string]$Entry = "src/index.ts",

    [string]$BrowserExecutable = "C:\Program Files\Google\Chrome\Application\chrome.exe",

    [int]$Crf = 18,

    [switch]$Draft,

    [string]$Frames = "",

    [string]$PatchBaseVideo = "",

    [double]$Fps = 0
)

$ErrorActionPreference = "Stop"

$EngineDir = Split-Path -Parent $PSScriptRoot
$SocialRoot = Split-Path -Parent (Split-Path -Parent $EngineDir)
$Invariant = [System.Globalization.CultureInfo]::InvariantCulture

if (-not (Test-Path -LiteralPath $BrowserExecutable)) {
    throw "Chrome executable not found at: $BrowserExecutable"
}

function Show-FFProbeSummary {
    param([string]$FilePath, [switch]$IsImage)
    if (-not (Get-Command ffprobe -ErrorAction SilentlyContinue)) {
        return
    }
    if ($IsImage) {
        & ffprobe -v error -select_streams v:0 -show_entries stream=width,height,pix_fmt -show_entries format=size -of default=noprint_wrappers=1 "$FilePath"
    }
    else {
        Write-Host "[FFPROBE]" -ForegroundColor Yellow
        & ffprobe -v error -show_entries stream=codec_name,width,height,r_frame_rate,nb_frames,pix_fmt,sample_rate,channels -show_entries format=duration,size,bit_rate -of default=noprint_wrappers=1 "$FilePath"
    }
}

Push-Location -LiteralPath $EngineDir
try {
    if ($StillFrame -ge 0) {
        if ([string]::IsNullOrWhiteSpace($OutPath)) {
            $OutPath = Join-Path $EngineDir "qa_${CompId}_f${StillFrame}.png"
        }
        $OutDir = Split-Path -Parent $OutPath
        if ($OutDir -and -not (Test-Path -LiteralPath $OutDir)) {
            New-Item -ItemType Directory -Path $OutDir -Force | Out-Null
        }

        Write-Host "[QA STILL] $CompId @ frame $StillFrame -> $OutPath" -ForegroundColor Cyan
        & npx remotion still $Entry $CompId "$OutPath" --frame=$StillFrame --browser-executable="$BrowserExecutable"
        if ($LASTEXITCODE -ne 0) {
            throw "Remotion still failed with exit code $LASTEXITCODE"
        }
        Write-Host "[DONE] Still saved: $OutPath" -ForegroundColor Green
        Show-FFProbeSummary -FilePath $OutPath -IsImage
    }
    elseif (-not [string]::IsNullOrWhiteSpace($PatchBaseVideo)) {
        if ($Draft) {
            throw "-PatchBaseVideo cannot be combined with -Draft (patches must render at full resolution and source FPS)."
        }
        if ([string]::IsNullOrWhiteSpace($Frames)) {
            throw "-PatchBaseVideo requires -Frames `"start-end`" (e.g. -Frames `"3120-3720`")."
        }
        if (-not (Test-Path -LiteralPath $PatchBaseVideo)) {
            throw "Base video not found at: $PatchBaseVideo"
        }
        if ([string]::IsNullOrWhiteSpace($OutPath)) {
            throw "-PatchBaseVideo requires -OutPath."
        }
        if (-not (Get-Command ffmpeg -ErrorAction SilentlyContinue)) {
            throw "ffmpeg not found on PATH."
        }
        if ($Frames -notmatch '^\s*(\d+)\s*-\s*(\d+)\s*$') {
            throw "Invalid -Frames format '$Frames'. Expected `"start-end`" (e.g. `"3120-3720`")."
        }

        $StartFrame = [int]$Matches[1]
        $EndFrame = [int]$Matches[2]
        if ($EndFrame -lt $StartFrame) {
            throw "Invalid -Frames range: end frame ($EndFrame) is less than start frame ($StartFrame)."
        }

        $ResolvedFps = $Fps
        if ($ResolvedFps -le 0 -and (Get-Command ffprobe -ErrorAction SilentlyContinue)) {
            $RateRaw = (& ffprobe -v error -select_streams v:0 -show_entries stream=r_frame_rate -of default=noprint_wrappers=1:nokey=1 "$PatchBaseVideo" 2>$null | Select-Object -First 1)
            if ($RateRaw -match '^\s*(\d+(?:\.\d+)?)\s*/\s*(\d+(?:\.\d+)?)\s*$') {
                $Num = [double]::Parse($Matches[1], $Invariant)
                $Den = [double]::Parse($Matches[2], $Invariant)
                if ($Den -gt 0) {
                    $ResolvedFps = $Num / $Den
                }
            }
            elseif ($RateRaw -match '^\s*(\d+(?:\.\d+)?)\s*$') {
                $ResolvedFps = [double]::Parse($Matches[1], $Invariant)
            }
        }
        if ($ResolvedFps -le 0) {
            $ResolvedFps = 60.0
        }
        $FpsStr = $ResolvedFps.ToString("0.######", $Invariant)

        $NextFrame = $EndFrame + 1
        $StartSec = ($StartFrame / $ResolvedFps).ToString("0.######", $Invariant)
        $EndSec = ($NextFrame / $ResolvedFps).ToString("0.######", $Invariant)

        $PatchDir = Join-Path $EngineDir "cache\patches"
        if (-not (Test-Path -LiteralPath $PatchDir)) {
            New-Item -ItemType Directory -Path $PatchDir -Force | Out-Null
        }
        $PatchPath = Join-Path $PatchDir "${CompId}_${StartFrame}_${EndFrame}.mp4"

        $OutDir = Split-Path -Parent $OutPath
        if ($OutDir -and -not (Test-Path -LiteralPath $OutDir)) {
            New-Item -ItemType Directory -Path $OutDir -Force | Out-Null
        }

        $ResolvedBase = [System.IO.Path]::GetFullPath($PatchBaseVideo)
        $ResolvedOut = [System.IO.Path]::GetFullPath($OutPath)
        $OverwriteInPlace = [string]::Equals($ResolvedBase, $ResolvedOut, [System.StringComparison]::OrdinalIgnoreCase)
        $FfmpegOutPath = if ($OverwriteInPlace) { "$OutPath.tmp_patch.mp4" } else { $OutPath }

        $TotalSw = [System.Diagnostics.Stopwatch]::StartNew()

        Write-Host "[PATCH 1/2] Rendering $CompId frames $StartFrame-$EndFrame (${StartSec}s -> ${EndSec}s @ ${FpsStr}fps) -> $PatchPath" -ForegroundColor Cyan
        $RemotionSw = [System.Diagnostics.Stopwatch]::StartNew()
        & npx remotion render $Entry $CompId "$PatchPath" --frames="$StartFrame-$EndFrame" --codec=h264 --pixel-format=yuv420p --image-format=png --crf=$Crf --browser-executable="$BrowserExecutable"
        $RemotionSw.Stop()
        if ($LASTEXITCODE -ne 0) {
            throw "Remotion patch render failed with exit code $LASTEXITCODE"
        }

        $FilterComplex = "[0:v]trim=start_frame=0:end_frame=$StartFrame,setpts=PTS-STARTPTS[v0]; " +
                         "[0:a]atrim=start=0:end=$StartSec,asetpts=PTS-STARTPTS[a0]; " +
                         "[1:v]setpts=PTS-STARTPTS[v1]; " +
                         "[1:a]asetpts=PTS-STARTPTS[a1]; " +
                         "[0:v]trim=start_frame=$NextFrame,setpts=PTS-STARTPTS[v2]; " +
                         "[0:a]atrim=start=$EndSec,asetpts=PTS-STARTPTS[a2]; " +
                         "[v0][a0][v1][a1][v2][a2]concat=n=3:v=1:a=1[vout][aout]"

        Write-Host "[PATCH 2/2] Splicing patch onto base video -> $OutPath" -ForegroundColor Cyan
        $FfmpegSw = [System.Diagnostics.Stopwatch]::StartNew()
        & ffmpeg -y -i "$PatchBaseVideo" -i "$PatchPath" `
            -filter_complex "$FilterComplex" `
            -map "[vout]" -map "[aout]" `
            -c:v libx264 -preset veryfast -crf $Crf -pix_fmt yuv420p -r $FpsStr `
            -c:a aac -b:a 192k -ar 48000 -ac 2 `
            "$FfmpegOutPath"
        $FfmpegSw.Stop()
        if ($LASTEXITCODE -ne 0) {
            throw "FFmpeg splice failed with exit code $LASTEXITCODE"
        }

        if ($OverwriteInPlace) {
            Move-Item -LiteralPath $FfmpegOutPath -Destination $OutPath -Force
        }

        $TotalSw.Stop()

        Write-Host ("[DONE] Patched video saved: {0}" -f $OutPath) -ForegroundColor Green
        Write-Host ("[TIMING] Remotion patch: {0:N2}s | FFmpeg splice: {1:N2}s | Total: {2:N2}s" -f $RemotionSw.Elapsed.TotalSeconds, $FfmpegSw.Elapsed.TotalSeconds, $TotalSw.Elapsed.TotalSeconds) -ForegroundColor Magenta
        Show-FFProbeSummary -FilePath $OutPath
    }
    else {
        $RenderArgs = @("remotion", "render", $Entry, $CompId)

        if ([string]::IsNullOrWhiteSpace($OutPath)) {
            $DefaultFile = if ($Draft) { "${CompId}_DRAFT.mp4" } else { "${CompId}.mp4" }
            $OutPath = Join-Path $SocialRoot "my style videos\$DefaultFile"
        }
        $OutDir = Split-Path -Parent $OutPath
        if ($OutDir -and -not (Test-Path -LiteralPath $OutDir)) {
            New-Item -ItemType Directory -Path $OutDir -Force | Out-Null
        }

        $RenderArgs += $OutPath
        if (-not [string]::IsNullOrWhiteSpace($Frames)) {
            $RenderArgs += "--frames=$Frames"
        }

        if ($Draft) {
            $RenderArgs += @("--codec=h264", "--pixel-format=yuv420p", "--scale=0.45", "--image-format=jpeg", "--jpeg-quality=65", "--crf=28", "--x264-preset=ultrafast", "--browser-executable=$BrowserExecutable")
            Write-Host "[DRAFT 486x864 JPEG ultrafast] $CompId -> $OutPath" -ForegroundColor Cyan
        }
        else {
            $RenderArgs += @("--codec=h264", "--pixel-format=yuv420p", "--image-format=png", "--crf=$Crf", "--browser-executable=$BrowserExecutable")
            Write-Host "[RENDER 60FPS PNG] $CompId -> $OutPath" -ForegroundColor Cyan
        }

        $Sw = [System.Diagnostics.Stopwatch]::StartNew()
        & npx @RenderArgs
        $Sw.Stop()
        if ($LASTEXITCODE -ne 0) {
            throw "Remotion render failed with exit code $LASTEXITCODE"
        }
        Write-Host ("[DONE] Video saved: {0} ({1:N2}s)" -f $OutPath, $Sw.Elapsed.TotalSeconds) -ForegroundColor Green
        Show-FFProbeSummary -FilePath $OutPath
    }
}
finally {
    Pop-Location
}
