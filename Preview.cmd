@echo off
setlocal
cd /d "%~dp0"
set "PYTHON=%USERPROFILE%\.cache\codex-runtimes\codex-primary-runtime\dependencies\python\python.exe"
if exist "%PYTHON%" (
  "%PYTHON%" build.py --watch
) else (
  py -3 build.py --watch
)
if errorlevel 1 pause
