# Comando para Iniciar o Servidor

## Opção 1: Usando o script batch (mais fácil)
Execute o arquivo `start-server.bat` na pasta `ecommerce`:
```batch
.\start-server.bat
```

Ou dê duplo clique no arquivo `start-server.bat`

## Opção 2: Comando PowerShell completo
Abra um PowerShell e execute:
```powershell
cd C:\Users\User\Documents\Loja_Online\ecommerce
$env:JAVA_HOME = "C:\Users\User\Documents\Loja_Online\oracleJdk-21"
.\mvnw.cmd spring-boot:run
```

## Opção 3: PowerShell em nova janela
Para abrir em uma nova janela do PowerShell:
```powershell
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd 'C:\Users\User\Documents\Loja_Online\ecommerce'; `$env:JAVA_HOME = 'C:\Users\User\Documents\Loja_Online\oracleJdk-21'; .\mvnw.cmd spring-boot:run"
```

## Verificar se o servidor está rodando
O servidor estará disponível em: `http://localhost:3001`

Para verificar se está funcionando:
```powershell
Invoke-WebRequest -Uri "http://localhost:3001/api/products" -UseBasicParsing
```

## Parar o servidor
No terminal onde o servidor está rodando, pressione `Ctrl + C`

