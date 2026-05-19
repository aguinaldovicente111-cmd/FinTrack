// frontend/js/admin.js

document.addEventListener('DOMContentLoaded', () => {
    const tbody = document.getElementById('tbody-utilizadores');
    const divMensagem = document.getElementById('mensagem-admin');
    const btnLogout = document.getElementById('btn-logout');
    const spanNome = document.getElementById('nome-utilizador');

    // Logout
    if (btnLogout) {
        btnLogout.addEventListener('click', () => {
            fetch('http://localhost/gestao_financeira/backend/api/logout.php')
                .then(r => r.json())
                .then(data => {
                    console.log(data.mensagem);
                    window.location.href = 'login.html';
                })
                .catch(err => console.error('Erro ao fazer logout:', err));
        });
    }

    // Verificar sessão + se é admin
    fetch('http://localhost/gestao_financeira/backend/api/verificar_sessao.php')
        .then(response => {
            if (response.status === 401) {
                window.location.href = 'login.html';
                return null;
            }
            return response.json();
        })
        .then(data => {
            if (!data || !data.logado) {
                window.location.href = 'login.html';
                return;
            }
            if (spanNome) spanNome.textContent = data.user.nome;

            if (data.user.tipo !== 'admin') {
                alert('Acesso negado. Esta área é apenas para administradores.');
                window.location.href = 'index.html';
                return;
            }

            carregarUtilizadores();
        })
        .catch(error => {
            console.error('Erro ao verificar sessão:', error);
            window.location.href = 'login.html';
        });

    function carregarUtilizadores() {
        fetch('http://localhost/gestao_financeira/backend/api/admin_utilizadores.php')
            .then(r => r.json())
            .then(utilizadores => {
                tbody.innerHTML = '';

                if (!utilizadores || utilizadores.length === 0) {
                    tbody.innerHTML = '<tr><td colspan="5" style="padding:0.75rem;">Nenhum utilizador encontrado.</td></tr>';
                    return;
                }

                utilizadores.forEach(u => {
                    const tr = document.createElement('tr');
                    tr.innerHTML = `
                        <td>${u.id}</td>
                        <td>${u.nome_utilizador}</td>
                        <td>${u.email}</td>
                        <td>${u.tipo_utilizador}</td>
                        <td>
                            <button class="btn-alterar-tipo" data-id="${u.id}" data-tipo="${u.tipo_utilizador === 'admin' ? 'normal' : 'admin'}">
                                ${u.tipo_utilizador === 'admin' ? 'Tornar Normal' : 'Tornar Admin'}
                            </button>
                        </td>
                    `;
                    tbody.appendChild(tr);
                });

                document.querySelectorAll('.btn-alterar-tipo').forEach(btn => {
                    btn.addEventListener('click', () => {
                        const id = btn.getAttribute('data-id');
                        const novo_tipo = btn.getAttribute('data-tipo');
                        atualizarTipoUtilizador(id, novo_tipo);
                    });
                });
            })
            .catch(error => {
                console.error('Erro ao carregar utilizadores:', error);
                tbody.innerHTML = '<tr><td colspan="5" style="padding:0.75rem;">Erro ao carregar utilizadores.</td></tr>';
            });
    }

    function atualizarTipoUtilizador(id, novo_tipo) {
        fetch('http://localhost/gestao_financeira/backend/api/admin_utilizadores.php', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ id, novo_tipo })
        })
        .then(r => r.json())
        .then(data => {
            mostrarMensagem(data.mensagem, 'sucesso');
            carregarUtilizadores();
        })
        .catch(error => {
            console.error('Erro ao atualizar tipo de utilizador:', error);
            mostrarMensagem('Erro ao atualizar tipo de utilizador.', 'erro');
        });
    }

    function mostrarMensagem(texto, tipo) {
        divMensagem.textContent = texto;
        divMensagem.className = 'mensagem ' + (tipo === 'sucesso' ? 'sucesso' : 'erro');
        divMensagem.style.display = 'block';
        setTimeout(() => { divMensagem.style.display = 'none'; }, 3000);
    }
});