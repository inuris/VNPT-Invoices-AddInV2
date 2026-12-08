@echo off
git -C "%~dp0." pull --prune --no-edit
if errorlevel 1 exit /b %errorlevel%
git -C "%~dp0." push
exit /b %errorlevel%