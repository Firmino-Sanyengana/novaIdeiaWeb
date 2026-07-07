document.addEventListener('DOMContentLoaded', () => {
    const utilizador = Auth.utilizadorActual();

    const nomeUtilizadorEl = document.getElementById('nomeUtilizador');
    if (nomeUtilizadorEl && utilizador) {
        nomeUtilizadorEl.textContent = `Olá, ${utilizador.nome.split(' ')[0]}`;
    }

    const botaoSair = document.getElementById('botaoSair');
    if (botaoSair) {
        botaoSair.addEventListener('click', () => {
            Auth.sair();
            window.location.replace('login.html');
        });
    }
});
