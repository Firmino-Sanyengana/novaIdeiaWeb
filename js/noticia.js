// Dados das notícias
const dadosNoticias = [
    {
        id: 1,
        titulo: "BNA mantém taxa de juro em 19,5% para controlar inflação",
        resumo: "Banco Nacional de Angola decidiu manter a taxa básica de juro em 19,5% na última reunião do Comité de Política Monetária.",
        categoria: "bna",
        data: "15 Mar 2024",
        imagem: "https://images.unsplash.com/photo-1554224155-6726b3ff858f?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80",
        classeCategoria: "analise"
    },
    {
        id: 2,
        titulo: "BODIVA regista aumento de 12% nas transações no primeiro trimestre",
        resumo: "Bolsa de Dívida e Valores de Angola registou crescimento nas transações, impulsionado por títulos do Tesouro.",
        categoria: "bodiva",
        data: "12 Mar 2024",
        imagem: "https://images.unsplash.com/photo-1611974789855-9c2a0a7236a3?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80",
        classeCategoria: ""
    },
    {
        id: 3,
        titulo: "Nova legislação fiscal para pequenas empresas entra em vigor",
        resumo: "Governo aprova novo regime simplificado de tributação para micro e pequenas empresas angolanas.",
        categoria: "impostos",
        data: "10 Mar 2024",
        imagem: "https://images.unsplash.com/photo-1554224155-8d04cb21cd6c?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80",
        classeCategoria: ""
    },
    {
        id: 4,
        titulo: "Dólar comercial atinge nova máxima frente ao Kwanza em 2024",
        resumo: "Câmbio USD/AOA atinge 865,50 no mercado comercial, pressionado por pressões inflacionárias globais.",
        categoria: "cambio",
        data: "8 Mar 2024",
        imagem: "https://images.unsplash.com/photo-1580519542036-c47de6196ba5?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80",
        classeCategoria: "cambio"
    },
    {
        id: 5,
        titulo: "Mercado imobiliário de Luanda mostra sinais de recuperação",
        resumo: "Setor imobiliário regista aumento de 8% nos preços após dois anos de estagnação, segundo estudo.",
        categoria: "imobiliario",
        data: "5 Mar 2024",
        imagem: "https://images.unsplash.com/photo-1560518883-ce09059eeffa?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80",
        classeCategoria: "imobiliario"
    },
    {
        id: 6,
        titulo: "Criptomoedas ganham espaço entre jovens investidores angolanos",
        resumo: "Pesquisa revela que 34% dos investidores com menos de 30 anos já investiram em criptomoedas.",
        categoria: "cripto",
        data: "3 Mar 2024",
        imagem: "https://images.unsplash.com/photo-1604594849809-dfedbc827105?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80",
        classeCategoria: "cripto"
    },
    {
        id: 7,
        titulo: "BNA lança novo programa de financiamento à agricultura",
        resumo: "Iniciativa visa disponibilizar 500 milhões de USD para financiar projetos agrícolas em todo o país.",
        categoria: "bna",
        data: "28 Fev 2024",
        imagem: "https://images.unsplash.com/photo-1461354464878-ad92f492a5a0?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80",
        classeCategoria: ""
    },
    {
        id: 8,
        titulo: "Imposto sobre mais-valias de ações deve ser reformulado",
        resumo: "Especialistas sugerem alterações na tributação de ganhos de capital no mercado de ações angolano.",
        categoria: "impostos",
        data: "25 Fev 2024",
        imagem: "https://images.unsplash.com/photo-1554224155-6726b3ff858f?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80",
        classeCategoria: "analise"
    }
];

// Função para renderizar notícias
function renderizarNoticias(filtro = "todas") {
    const gradeNoticias = document.getElementById("gradeNoticias");
    let noticiasFiltradas = dadosNoticias;
    
    if (filtro !== "todas") {
        noticiasFiltradas = dadosNoticias.filter(noticia => noticia.categoria === filtro);
    }
    
    gradeNoticias.innerHTML = noticiasFiltradas.map(noticia => `
        <div class="cartao-noticia" data-category="${noticia.categoria}">
            <img src="${noticia.imagem}" alt="${noticia.titulo}">
            <div class="conteudo-noticia">
                <span class="categoria-noticia ${noticia.classeCategoria}">${noticia.categoria.toUpperCase()}</span>
                <h3 class="titulo-noticia-cartao">${noticia.titulo}</h3>
                <p class="resumo-noticia">${noticia.resumo}</p>
                <div class="data-noticia">
                    <i class="far fa-calendar"></i> ${noticia.data}
                </div>
            </div>
        </div>
    `).join("");
}

document.addEventListener('DOMContentLoaded', function() {
    // Inicializar notícias
    if (typeof renderizarNoticias === 'function') {
        renderizarNoticias();
    }
    
    // Configurar botões de categoria
    const botoesCategoria = document.querySelectorAll('.botao-categoria');
    botoesCategoria.forEach(botao => {
        botao.addEventListener('click', function() {
            
            botoesCategoria.forEach(b => b.classList.remove('ativo'));
           
            this.classList.add('ativo');
            // Filtrar notícias
            const categoria = this.getAttribute('data-category');
            renderizarNoticias(categoria);
        });
    });
});