const http = require('http');
const fs = require('fs');
const path = require('path');
const rotas = require('./routes/routes');
const server = http.createServer((req, res) => {
    if (rotas[req.url]) {
        rotas[req.url](req, res);
    } else {
        const filePath = path.join(__dirname, 'public', '404.html');
        
        fs.readFile(filePath, (err, content) => {
            if (err) {
                res.writeHead(500, { 'Content-Type': 'text/plain; charset=utf-8' });
                res.end('Erro interno no servidor, quack duplo!');
            } else {
                res.writeHead(404, { 'Content-Type': 'text/html; charset=utf-8' });
                res.end(content);
            }
        });
    }
});

const PORT = 3011;
server.listen(PORT, () => {
    console.log(`Servidor rodando em http://localhost:${PORT}`);
});