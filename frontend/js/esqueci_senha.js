// frontend/js/esqueci_senha.js

document.addEventListener('DOMContentLoaded', () => {
    const form = document.getElementById('form-esqueci');
    const divMensagem = document.getElementById('mensagem');
    const areaLink = document.getElementById('area-link-reset');

    form.addEventListener('submit', (e) => {
        e.preventDefault();

        const dadosForm = new FormData(form);
        const dados = Object.fromEntries(dadosForm.entries());

        fetch('http://localhost/gestao_financeira/backend/api/pedido_recuperacao.php', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(dados)
        })
        .then(response => response.json())
        .then(data => {
            divMensagem.textContent = data.mensagem || 'Pedido processado.';
            divMensagem.className = 'mensagem sucesso';

            areaLink.innerHTML = '';
            if (data.link_recuperacao) {
                const info = document.createElement('p');
                info.textContent = 'Para testes no projeto, pode usar o link abaixo:';
                info.style.marginBottom = '0.3rem';

                const a = document.createElement('a');
                a.href = data.link_recuperacao;
                a.textContent = 'Abrir página de redefinição de senha';
                a.style.color = '#22c55e';

                areaLink.appendChild(info);
                areaLink.appendChild(a);
            }

            form.reset();
        })
        .catch(error => {
            console.error('Erro no pedido de recuperação:', error);
            divMensagem.textContent = 'Erro ao processar o pedido. Tente novamente.';
            divMensagem.className = 'mensagem erro';
        });
    });
});