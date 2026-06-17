const http = require('http');
const urlModule = require('url'); 

const PORT = 3000;

let listaAlunos = [
    { id: 1, nome: "senhor giravaldi", turma: "3A", curso: "desenvolvimento de baralhos" },
    { id: 2, nome: "tiki tiki phonk", turma: "1B", curso: "mecânica de cadeiras" },
    { id: 3, nome: "cristiano ronaldo", turma: "2A", curso: "administração de petshops" },
    { id: 4, nome: "erre passa", turma: "3B", curso: "logística de pesca" },
    { id: 5, nome: "fazionildo", turma: "2B", curso: "eletrônica do xadrez" }
];

const listaProdutos = [
    { id: 1, nome: "detergente (ype)", categoria: "limpeza", preco: 2.50 },
    { id: 2, nome: "toalha descartável", categoria: "limpeza", preco: 12.00 },
    { id: 3, nome: "arroz 5kg", categoria: "alimento", preco: 22.90 },
    { id: 4, nome: "picanha 1kg", categoria: "alimento", preco: 199.90 },
    { id: 5, nome: "caderno", categoria: "papelaria", preco: 15.90 }
];

const server = http.createServer((req, res) => {
    res.setHeader('Content-Type', 'application/json; charset=utf-8');

    const parsedUrl = urlModule.parse(req.url, true);
    const pathname = parsedUrl.pathname;
    const query = parsedUrl.query;
    const method = req.method;

    // ROTAS GET
    if (method === 'GET') {
        if (pathname === '/') {
            res.statusCode = 200;
            return res.end(JSON.stringify({ mensagem: "Bem vindo a nossa API nativa. nós oferecemos /sobre, /status, /alunos, /produtos" }));
        } 
        
        if (pathname === '/sobre') {
            res.statusCode = 200;
            return res.end(JSON.stringify({ mensagem: "esta é a rota sobre, bom dia!" }));
        } 
        
        if (pathname === '/status') {
            res.statusCode = 200;
            return res.end(JSON.stringify({ 
                mensagem: "status do sistema consultado com sucesso.",
                ativo: true,
                timestamp: new Date().toISOString()
            }));
        }

        if (pathname === '/alunos') {
            res.statusCode = 200;
            return res.end(JSON.stringify(listaAlunos));
        }

        if (pathname.startsWith('/alunos/')) {
            const partesUrl = pathname.split('/');
            const idParam = partesUrl[2]; 
            const idAluno = parseInt(idParam, 10);
            const alunoEncontrado = listaAlunos.find(aluno => aluno.id === idAluno);

            if (alunoEncontrado) {
                res.statusCode = 200;
                return res.end(JSON.stringify(alunoEncontrado));
            } else {
                res.statusCode = 404;
                return res.end(JSON.stringify({ erro: `aluno com o ID ${idParam} não foi encontrado.` }));
            }
        }

        if (pathname === '/produtos') {
            res.statusCode = 200;
            if (query.categoria) {
                const produtosFiltrados = listaProdutos.filter(
                    produto => produto.categoria.toLowerCase() === query.categoria.toLowerCase()
                );
                return res.end(JSON.stringify(produtosFiltrados));
            }
            return res.end(JSON.stringify(listaProdutos));
        }
    }

    // ROTAS POST
    if (method === 'POST') {
        if (pathname === '/alunos') {
            let corpoRaw = '';
            req.on('data', (chunk) => { corpoRaw += chunk; });
            req.on('end', () => {
                try {
                    const dadosNovoAluno = JSON.parse(corpoRaw);
                    if (!dadosNovoAluno.nome || !dadosNovoAluno.turma) {
                        res.statusCode = 400;
                        return res.end(JSON.stringify({ erro: "campos obrigatórios ausentes. certifique-se de enviar 'nome' e 'turma'." }));
                    }
                    const novoId = listaAlunos.length > 0 ? listaAlunos[listaAlunos.length - 1].id + 1 : 1;
                    const novoAluno = {
                        id: novoId,
                        nome: dadosNovoAluno.nome,
                        turma: dadosNovoAluno.turma,
                        curso: dadosNovoAluno.curso || "mão informado"
                    };
                    listaAlunos.push(novoAluno);
                    res.statusCode = 201;
                    return res.end(JSON.stringify({ mensagem: "aluno cadastrado com sucesso!", aluno: novoAluno }));
                } catch (error) {
                    res.statusCode = 400;
                    return res.end(JSON.stringify({ erro: "o corpo da requisição não contém um formato válido. (JSON)" }));
                }
            });
            return;
        }
    }

    // ROTAS PUT
    if (method === 'PUT') {
        // verifica a rota
        if (pathname.startsWith('/alunos/')) {
            const partesUrl = pathname.split('/');
            const idParam = partesUrl[2];
            const idAluno = parseInt(idParam, 10);

            // encontra o índice do aluno na lista pelo ID
            const indiceAluno = listaAlunos.findIndex(aluno => aluno.id === idAluno);

            // erro 404 caso o aluno não seja encontrado
            if (indiceAluno === -1) {
                res.statusCode = 404;
                return res.end(JSON.stringify({ erro: `aluno com o ID ${idParam} não foi encontrado.` }));
            }

            let corpoRaw = '';
            req.on('data', (chunk) => { corpoRaw += chunk; });
            req.on('end', () => {
                try {
                    const dadosAtualizados = JSON.parse(corpoRaw);

                    if (!dadosAtualizados.nome && !dadosAtualizados.turma && !dadosAtualizados.curso) {
                        res.statusCode = 400;
                        return res.end(JSON.stringify({ erro: "envie pelo menos um campo ('nome', 'turma' ou 'curso') para atualizar." }));
                    }

                    listaAlunos[indiceAluno] = {
                        ...listaAlunos[indiceAluno],
                        nome: dadosAtualizados.nome || listaAlunos[indiceAluno].nome,
                        turma: dadosAtualizados.turma || listaAlunos[indiceAluno].turma,
                        curso: dadosAtualizados.curso || listaAlunos[indiceAluno].curso
                    };

                    res.statusCode = 200;
                    return res.end(JSON.stringify({
                        mensagem: "aluno atualizado com sucesso!",
                        aluno: listaAlunos[indiceAluno]
                    }));

                } catch (error) {
                    res.statusCode = 400;
                    return res.end(JSON.stringify({ erro: "o corpo da requisição não contém um formato JSON válido." }));
                }
            });
            return;
        }
    }

    // Caso a rota global ou o método não correspondam (404 Not Found)
    res.statusCode = 404;
    return res.end(JSON.stringify({ erro: "rota não encontrada ou método inválido." }));
});

// Inicializa o servidor
server.listen(PORT, () => {
    console.log(`servidor rodando com sucesso em http://localhost:${PORT}`);
});