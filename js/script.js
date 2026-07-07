// Controlo do menu de navegação em dispositivos móveis
document.addEventListener('DOMContentLoaded', () => {
    const botaoMenu = document.getElementById('botaoMenuMovel');
    const menu = document.getElementById('menuNavegacao');

    if (!botaoMenu || !menu) return;

    botaoMenu.addEventListener('click', () => {
        const aberto = menu.classList.toggle('mostrar');
        botaoMenu.setAttribute('aria-expanded', aberto ? 'true' : 'false');
        const icone = botaoMenu.querySelector('i');
        if (icone) {
            icone.classList.toggle('fa-bars', !aberto);
            icone.classList.toggle('fa-times', aberto);
        }
    });

    // Fecha o menu ao clicar num link (útil em telemóveis)
    menu.querySelectorAll('a').forEach(link => {
        link.addEventListener('click', () => {
            menu.classList.remove('mostrar');
            botaoMenu.setAttribute('aria-expanded', 'false');
            const icone = botaoMenu.querySelector('i');
            if (icone) {
                icone.classList.add('fa-bars');
                icone.classList.remove('fa-times');
            }
        });
    });

    // Fecha o menu se a janela for redimensionada para desktop
    window.addEventListener('resize', () => {
        if (window.innerWidth > 768) {
            menu.classList.remove('mostrar');
            botaoMenu.setAttribute('aria-expanded', 'false');
        }
    });
});
