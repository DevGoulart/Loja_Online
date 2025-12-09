# Sistema de Códigos de Erro HTTP

Este projeto implementa um sistema completo de tratamento de erros HTTP com códigos de status apropriados.

## Códigos de Status Implementados

### 2xx - Sucesso
- **200 OK**: Requisição bem-sucedida (GET, PUT, PATCH)
- **201 Created**: Recurso criado com sucesso (POST)
- **202 Accepted**: Requisição aceita para processamento
- **204 No Content**: Requisição bem-sucedida sem conteúdo de retorno

### 4xx - Erros do Cliente
- **400 Bad Request**: Requisição inválida (dados malformados, parâmetros faltando)
- **401 Unauthorized**: Não autenticado (requer login)
- **403 Forbidden**: Acesso negado (sem permissão)
- **404 Not Found**: Recurso não encontrado
- **408 Request Timeout**: Tempo de requisição esgotado
- **409 Conflict**: Conflito (recurso já existe)
- **422 Unprocessable Entity**: Dados inválidos
- **429 Too Many Requests**: Limite de requisições excedido

### 5xx - Erros do Servidor
- **500 Internal Server Error**: Erro interno do servidor
- **502 Bad Gateway**: Servidor indisponível
- **503 Service Unavailable**: Serviço temporariamente indisponível
- **504 Gateway Timeout**: Tempo limite do servidor excedido

## Componentes

### HTTPError (api.js)
Classe customizada para erros HTTP com informações detalhadas:
```javascript
throw new HTTPError('Mensagem', 404, { data: 'adicional' });
```

### ErrorMessage (componente)
Componente visual para exibir erros com:
- Ícone específico por código de status
- Título descritivo
- Mensagem de erro
- Botão de retry
- Botão de dismiss

### NotFound (página 404)
Página personalizada para rotas não encontradas.

## Exemplos de Uso

### Frontend
```javascript
try {
  const data = await api.getProduct(id);
} catch (error) {
  if (error.status === 404) {
    // Produto não encontrado
  } else if (error.status === 503) {
    // Servidor offline
  }
  // Exibir ErrorMessage
  setError(error);
}
```

### Backend
```javascript
// Recurso não encontrado
if (!product) {
  return res.status(404).json({ 
    error: 'Produto não encontrado',
    status: 404 
  });
}

// Validação de entrada
if (!req.body.name) {
  return res.status(400).json({ 
    error: 'Nome é obrigatório',
    status: 400 
  });
}

// Sucesso na criação
res.status(201).json(newProduct);
```

## Tratamento Automático

O sistema inclui:
- ✅ Timeout automático (10s)
- ✅ Detecção de servidor offline (503)
- ✅ Mensagens amigáveis por código
- ✅ Middleware global de erro no backend
- ✅ Página 404 para rotas não encontradas
- ✅ Retry automático em componentes
- ✅ Logs detalhados no console
