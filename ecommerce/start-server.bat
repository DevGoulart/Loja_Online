@echo off
echo ========================================
echo   Servidor Spring Boot - VassCommerce
echo ========================================
echo.
echo Iniciando servidor na porta 3001...
echo.

cd /d "%~dp0"
set JAVA_HOME=C:\Users\User\Documents\Loja_Online\oracleJdk-21
call mvnw.cmd spring-boot:run

pause

