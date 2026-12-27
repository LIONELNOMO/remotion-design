param(
  [string]$ProjectRoot = (Get-Location).Path
)
$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.Runtime.WindowsRuntime
$null = [Windows.Media.SpeechSynthesis.SpeechSynthesizer, Windows.Media.SpeechSynthesis, ContentType=WindowsRuntime]
$null = [Windows.Media.SpeechSynthesis.SpeechSynthesisStream, Windows.Media.SpeechSynthesis, ContentType=WindowsRuntime]
$asTaskMethod = [System.WindowsRuntimeSystemExtensions].GetMethods() | Where-Object {
  $_.Name -eq 'AsTask' -and $_.GetParameters().Count -eq 1 -and
  $_.GetParameters()[0].ParameterType.Name -eq 'IAsyncOperation`1'
} | Select-Object -First 1
function Get-WinRtResult($Operation, [Type]$ResultType) {
  $task = $asTaskMethod.MakeGenericMethod($ResultType).Invoke($null, @($Operation))
  $task.Wait()
  return $task.Result
}
$synth = [Windows.Media.SpeechSynthesis.SpeechSynthesizer]::new()
$voice = [Windows.Media.SpeechSynthesis.SpeechSynthesizer]::AllVoices | Where-Object {
  $_.Language -eq 'fr-FR' -and $_.DisplayName -match 'Julie'
} | Select-Object -First 1
if (-not $voice) { throw 'La voix française Julie est introuvable.' }
$synth.Voice = $voice
$synth.Options.SpeakingRate = 0.95
$lines = Get-Content -LiteralPath (Join-Path $ProjectRoot 'studio/src/films/essebe/voix.json') -Raw -Encoding UTF8 | ConvertFrom-Json
$outDir = Join-Path $ProjectRoot 'studio/public/essebe-v1/voix'
New-Item -ItemType Directory -Force -Path $outDir | Out-Null
for ($i = 0; $i -lt $lines.Count; $i++) {
  $stream = Get-WinRtResult ($synth.SynthesizeTextToStreamAsync($lines[$i].text)) ([Windows.Media.SpeechSynthesis.SpeechSynthesisStream])
  $inputStream = [System.IO.WindowsRuntimeStreamExtensions]::AsStreamForRead($stream)
  $outputStream = [System.IO.File]::Create((Join-Path $outDir ("phrase-{0:D2}.wav" -f ($i + 1))))
  try { $inputStream.CopyTo($outputStream) }
  finally { $outputStream.Dispose(); $inputStream.Dispose(); $stream.Dispose() }
}
$synth.Dispose()
