// frontend/js/main.js
const linkAdmin = document.getElementById('link-admin');

document.addEventListener('DOMContentLoaded', function() {
    const spanNome        = document.getElementById('nome-utilizador');
    const btnLogout       = document.getElementById('btn-logout');

    // Câmbio
    const spanCambioTexto = document.getElementById('texto-cambio');

    // Contas
    const formConta       = document.getElementById('form-conta');
    const tbodyContas     = document.getElementById('tbody-contas');
    const divMsgConta     = document.getElementById('mensagem-conta');
    const spanSaldoTotal  = document.getElementById('saldo-total');
    const spanMoedaBase   = document.getElementById('moeda-base');

    // Movimentos
    const formMovimento   = document.getElementById('form-movimento');
    const tbodyMovimentos = document.getElementById('tbody-movimentos');
    const divMsgMovimento = document.getElementById('mensagem-movimento');
    const selectMovConta  = document.getElementById('mov_conta_id');
    const inputDataMov    = document.getElementById('data_movimento');
    const btnExportMov    = document.getElementById('btn-export-mov');

    // Cache de contas
    let contasCache = [];

    // Definir data de hoje no formulário de movimento
    if (inputDataMov) {
        const hoje = new Date().toISOString().split('T')[0];
        inputDataMov.value = hoje;
    }

    // ========================
    // 1. Verificar sessão
    // ========================
    fetch('http://localhost/gestao_financeira/backend/api/verificar_sessao.php')
        .then(response => {
            if (response.status === 401) {
                window.location.href = 'login.html';
                return null;
            }
            return response.json();
        })

        .then(data => {
            if (data && data.logado) {
                if (spanNome) spanNome.textContent = data.user.nome;
                if (linkAdmin && data.user.tipo === 'admin') {
                    linkAdmin.style.display = 'inline-block';
                }

                carregarCambio();
                carregarContas();
                carregarMovimentos();
            }
        })
        .catch(error => {
            console.error('Erro ao verificar sessão:', error);
            window.location.href = 'login.html';
        });

    // ========================
    // 2. Logout
    // ========================
    if (btnLogout) {
        btnLogout.addEventListener('click', function() {
            fetch('http://localhost/gestao_financeira/backend/api/logout.php')
                .then(response => response.json())
                .then(data => {
                    console.log(data.mensagem);
                    window.location.href = 'login.html';
                })
                .catch(error => console.error('Erro ao fazer logout:', error));
        });
    }

    // ========================
    // 3. Exportar movimentos CSV
    // ========================
    if (btnExportMov) {
        btnExportMov.addEventListener('click', function() {
            window.location.href = 'http://localhost/gestao_financeira/backend/api/exportar_movimentos_csv.php';
        });
    }

    // ========================
    // 4. Câmbio (API externa)
    // ========================
    function carregarCambio() {
        if (!spanCambioTexto) return;

        spanCambioTexto.textContent = 'A carregar taxa de câmbio (EUR → USD)...';

        fetch('http://localhost/gestao_financeira/backend/api/cambio.php')
            .then(response => response.json().then(body => ({ status: response.status, body })))
            .then(({ status, body }) => {
                if (status === 200 && body && typeof body.rate !== 'undefined') {
                    const base   = body.base   || 'EUR';
                    const target = body.target || 'USD';
                    const rate   = parseFloat(body.rate).toFixed(4);

                    spanCambioTexto.textContent = `1 ${base} = ${rate} ${target}`;
                } else {
                    spanCambioTexto.textContent = 'Não foi possível obter a taxa de câmbio.';
                }
            })
            .catch(error => {
                console.error('Erro ao obter taxa de câmbio:', error);
                spanCambioTexto.textContent = 'Erro ao carregar taxa de câmbio.';
            });
    }

    // ========================
    // 5. Formulário de Conta
    // ========================
    if (formConta) {
        formConta.addEventListener('submit', function(e) {
            e.preventDefault();

            const dadosForm = new FormData(formConta);
            const dados = Object.fromEntries(dadosForm.entries());

            const contaId = dados.conta_id;
            let url, acaoTexto;

            if (contaId) {
                dados.id = contaId;
                url = 'http://localhost/gestao_financeira/backend/api/contas_atualizar.php';
                acaoTexto = 'atualizada';
            } else {
                url = 'http://localhost/gestao_financeira/backend/api/contas_criar.php';
                acaoTexto = 'criada';
            }

            fetch(url, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(dados)
            })
            .then(response => response.json().then(body => ({ status: response.status, body })))
            .then(({ status, body }) => {
                divMsgConta.textContent = body.mensagem || `Conta ${acaoTexto}.`;
                if (status >= 200 && status < 300) {
                    divMsgConta.className = 'mensagem sucesso';
                    formConta.reset();
                    document.getElementById('conta_id').value = '';
                    document.getElementById('btn-salvar-conta').textContent = 'Criar conta';
                    carregarContas();
                } else {
                    divMsgConta.className = 'mensagem erro';
                }
            })
            .catch(error => {
                console.error('Erro ao salvar conta:', error);
                divMsgConta.textContent = 'Erro ao salvar conta. Tente novamente.';
                divMsgConta.className = 'mensagem erro';
            });
        });
    }

    // ========================
    // 6. Carregar contas
    // ========================
    function carregarContas() {
        fetch('http://localhost/gestao_financeira/backend/api/contas_listar.php')
            .then(response => {
                if (!response.ok) {
                    throw new Error('Não foi possível carregar as contas.');
                }
                return response.json();
            })
            .then(contas => {
                contasCache = contas || [];
                tbodyContas.innerHTML = '';

                if (!contasCache || contasCache.length === 0) {
                    tbodyContas.innerHTML = '<tr><td colspan="5" style="padding:0.75rem;">Ainda não existem contas. Crie a primeira acima.</td></tr>';
                    spanSaldoTotal.textContent = '0.00';
                    if (selectMovConta) {
                        selectMovConta.innerHTML = '<option value="">Selecione uma conta</option>';
                    }
                    return;
                }

                let saldoTotal = 0;
                let moedaBase  = contasCache[0].moeda || 'EUR';

                contasCache.forEach(conta => {
                    saldoTotal += parseFloat(conta.saldo_inicial);

                    const tr = document.createElement('tr');
                    tr.style.borderBottom = '1px solid #ccc';

                    const saldoFormatado = parseFloat(conta.saldo_inicial).toFixed(2);

                    tr.innerHTML = `
                        <td style="padding:0.5rem;">${conta.nome_conta}</td>
                        <td style="padding:0.5rem;">${formataTipoConta(conta.tipo_conta)}</td>
                        <td style="padding:0.5rem;">${conta.moeda}</td>
                        <td style="padding:0.5rem; text-align:right;">${saldoFormatado}</td>
                        <td style="padding:0.5rem;">
                            <button class="btn-editar" data-id="${conta.id}" style="width:auto; padding:0.3rem 0.6rem; margin-right:0.3rem;">Editar</button>
                            <button class="btn-apagar" data-id="${conta.id}" style="width:auto; padding:0.3rem 0.6rem; background-color:#dc3545;">Apagar</button>
                        </td>
                    `;

                    tbodyContas.appendChild(tr);
                });

                spanSaldoTotal.textContent = saldoTotal.toFixed(2);
                spanMoedaBase.textContent = moedaBase;

                if (selectMovConta) {
                    selectMovConta.innerHTML = '<option value="">Selecione uma conta</option>';
                    contasCache.forEach(conta => {
                        const opt = document.createElement('option');
                        opt.value = conta.id;
                        opt.textContent = `${conta.nome_conta} (${conta.moeda})`;
                        selectMovConta.appendChild(opt);
                    });
                }

                document.querySelectorAll('.btn-editar').forEach(btn => {
                    btn.addEventListener('click', () => {
                        const id = btn.getAttribute('data-id');
                        const conta = contasCache.find(c => c.id == id);
                        if (conta) {
                            preencherFormularioConta(conta);
                        }
                    });
                });

                document.querySelectorAll('.btn-apagar').forEach(btn => {
                    btn.addEventListener('click', () => {
                        const id = btn.getAttribute('data-id');
                        if (confirm('Tem a certeza que deseja apagar esta conta?')) {
                            apagarConta(id);
                        }
                    });
                });
            })
            .catch(error => {
                console.error('Erro ao carregar contas:', error);
                tbodyContas.innerHTML = '<tr><td colspan="5" style="padding:0.75rem;">Erro ao carregar contas.</td></tr>';
            });
    }

    function formataTipoConta(tipo) {
        switch (tipo) {
            case 'carteira':        return 'Carteira';
            case 'conta_corrente':  return 'Conta Corrente';
            case 'poupanca':        return 'Poupança';
            case 'cartao_credito':  return 'Cartão de Crédito';
            default:                return 'Outro';
        }
    }

    function preencherFormularioConta(conta) {
        document.getElementById('conta_id').value      = conta.id;
        document.getElementById('nome_conta').value    = conta.nome_conta;
        document.getElementById('tipo_conta').value    = conta.tipo_conta;
        document.getElementById('moeda').value         = conta.moeda;
        document.getElementById('saldo_inicial').value = conta.saldo_inicial;
        document.getElementById('btn-salvar-conta').textContent = 'Atualizar conta';
    }

    function apagarConta(id) {
        fetch('http://localhost/gestao_financeira/backend/api/contas_apagar.php', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ id })
        })
        .then(response => response.json().then(body => ({ status: response.status, body })))
        .then(({ status, body }) => {
            divMsgConta.textContent = body.mensagem || 'Operação concluída.';
            if (status === 200) {
                divMsgConta.className = 'mensagem sucesso';
                carregarContas();
                carregarMovimentos();
            } else {
                divMsgConta.className = 'mensagem erro';
            }
        })
        .catch(error => {
            console.error('Erro ao apagar conta:', error);
            divMsgConta.textContent = 'Erro ao apagar conta.';
            divMsgConta.className = 'mensagem erro';
        });
    }

    // ========================
    // 7. Formulário de Movimento
    // ========================
    if (formMovimento) {
        formMovimento.addEventListener('submit', function(e) {
            e.preventDefault();

            const dadosForm = new FormData(formMovimento);
            const dados = Object.fromEntries(dadosForm.entries());

            dados.valor = parseFloat(dados.valor);

            fetch('http://localhost/gestao_financeira/backend/api/movimentos_criar.php', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(dados)
            })
            .then(response => response.json().then(body => ({ status: response.status, body })))
            .then(({ status, body }) => {
                divMsgMovimento.textContent = body.mensagem || 'Movimento registado.';
                if (status === 201) {
                    divMsgMovimento.className = 'mensagem sucesso';
                    formMovimento.reset();
                    if (inputDataMov) {
                        const hoje = new Date().toISOString().split('T')[0];
                        inputDataMov.value = hoje;
                    }
                    document.getElementById('tipo').value = 'receita';
                    carregarMovimentos();
                } else {
                    divMsgMovimento.className = 'mensagem erro';
                }
            })
            .catch(error => {
                console.error('Erro ao registar movimento:', error);
                divMsgMovimento.textContent = 'Erro ao registar movimento. Tente novamente.';
                divMsgMovimento.className = 'mensagem erro';
            });
        });
    }

    // ========================
    // 8. Carregar movimentos
    // ========================
    function carregarMovimentos(contaId) {
        let url = 'http://localhost/gestao_financeira/backend/api/movimentos_listar.php';
        if (contaId) {
            url += '?conta_id=' + encodeURIComponent(contaId);
        }

        fetch(url)
            .then(response => {
                if (!response.ok) {
                    throw new Error('Não foi possível carregar os movimentos.');
                }
                return response.json();
            })
            .then(movimentos => {
                tbodyMovimentos.innerHTML = '';

                if (!movimentos || movimentos.length === 0) {
                    tbodyMovimentos.innerHTML = '<tr><td colspan="7" style="padding:0.75rem;">Ainda não existem movimentos registados.</td></tr>';
                    return;
                }

                movimentos.forEach(mov => {
                    const tr = document.createElement('tr');
                    tr.style.borderBottom = '1px solid #ccc';

                    const valorFormatado = parseFloat(mov.valor).toFixed(2);
                    const prefixo = mov.tipo === 'despesa' ? '-' : '+';

                    tr.innerHTML = `
                        <td style="padding:0.5rem;">${mov.data_movimento}</td>
                        <td style="padding:0.5rem;">${mov.nome_conta}</td>
                        <td style="padding:0.5rem;">${mov.tipo}</td>
                        <td style="padding:0.5rem;">${mov.categoria}</td>
                        <td style="padding:0.5rem;">${mov.descricao || ''}</td>
                        <td style="padding:0.5rem; text-align:right;">${prefixo} ${valorFormatado} ${mov.moeda}</td>
                        <td style="padding:0.5rem;">
                            <button class="btn-apagar-mov" data-id="${mov.id}" style="width:auto; padding:0.3rem 0.6rem; background-color:#dc3545;">Apagar</button>
                        </td>
                    `;

                    tbodyMovimentos.appendChild(tr);
                });

                document.querySelectorAll('.btn-apagar-mov').forEach(btn => {
                    btn.addEventListener('click', () => {
                        const id = btn.getAttribute('data-id');
                        if (confirm('Tem a certeza que deseja apagar este movimento?')) {
                            apagarMovimento(id);
                        }
                    });
                });
            })
            .catch(error => {
                console.error('Erro ao carregar movimentos:', error);
                tbodyMovimentos.innerHTML = '<tr><td colspan="7" style="padding:0.75rem;">Erro ao carregar movimentos.</td></tr>';
            });
    }

    function apagarMovimento(id) {
        fetch('http://localhost/gestao_financeira/backend/api/movimentos_apagar.php', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ id })
        })
        .then(response => response.json().then(body => ({ status: response.status, body })))
        .then(({ status, body }) => {
            divMsgMovimento.textContent = body.mensagem || 'Operação concluída.';
            if (status === 200) {
                divMsgMovimento.className = 'mensagem sucesso';
                carregarMovimentos();
            } else {
                divMsgMovimento.className = 'mensagem erro';
            }
        })
        .catch(error => {
            console.error('Erro ao apagar movimento:', error);
            divMsgMovimento.textContent = 'Erro ao apagar movimento.';
            divMsgMovimento.className = 'mensagem erro';
        });
    }
});