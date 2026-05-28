const rotas = {
    '/': (req, res) => {
        res.writeHead(200, { 'Content-Type': 'text/plain; charset=utf-8' });
        res.end('Home');
    },
    '/api': (req, res) => {
        res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
        res.end(JSON.stringify({ mensagem: 'Otávio' }));
    },
    '/sobre': (req, res) => {
        res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
        res.end(JSON.stringify({ mensagem: 'Meu nome é Otávio e estudo no BQ' }));
    }
};

module.exports = rotas;