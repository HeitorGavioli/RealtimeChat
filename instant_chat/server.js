const http = require('http');
const fs = require('fs');
const path = require('path');
const { WebSocketServer, WebSocket } = require('ws'); // Novo: importamos o WebSocket

const server = http.createServer((req, res) => {
  const filePath = path.join(__dirname, 'index.html');

  fs.readFile(filePath, (erro, conteudo) => {
    if (erro) {
      res.writeHead(500);
      res.end('Erro ao ler o arquivo');
      return;
    }

    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
    res.end(conteudo);
  });
});

// Novo: criamos o servidor WebSocket acoplado ao servidor HTTP (mesma porta 3000)
const wss = new WebSocketServer({ server });

// Esse bloco roda toda vez que uma aba/computador abre conexão WebSocket
wss.on('connection', (ws) => {
  console.log('Novo usuário conectado! Total:', wss.clients.size);

  // Fica escutando mensagens enviadas por esse usuário (ws)
  ws.on('message', (mensagem) => {
    const texto = mensagem.toString();
    console.log('Mensagem recebida:', texto);

    // Envia a mensagem para TODOS os usuários conectados (Broadcast)
    wss.clients.forEach((cliente) => {
      if (cliente.readyState === WebSocket.OPEN) {
        cliente.send(texto);
      }
    });
  });

  ws.on('close', () => {
    console.log('Usuário desconectou. Total:', wss.clients.size);
  });
});

server.listen(3000, () => {
  console.log('Servidor rodando! Abra: http://localhost:3000');
});