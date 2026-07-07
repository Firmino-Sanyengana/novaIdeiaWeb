const containerNoticias = document.getElementById("noticiasTempoReal");

// Múltiplas queries para melhor cobertura
const queries = [
    "mercado+financeiro+Angola",
    "bolsa+de+valores+Angola",
    "BODIVA",
    "economia+Angola",
    "investimentos+Angola",
    "sector+bancário+Angola"
];

// Escolher uma query aleatória ou rodar várias
const randomQuery = queries[Math.floor(Math.random() * queries.length)];
const rssURL = `https://news.google.com/rss/search?q=${randomQuery}&hl=pt-PT&gl=AO&ceid=AO:pt-PT`;

const apiURL = `https://api.rss2json.com/v1/api.json?rss_url=${encodeURIComponent(rssURL)}`;

fetch(apiURL)
    .then(res => res.json())
    .then(data => {
        containerNoticias.innerHTML = "";

        if (!data.items || data.items.length === 0) {
            containerNoticias.innerHTML = "<p>Sem notícias disponíveis no momento.</p>";
            return;
        }

        // Filtrar e limitar a 6 notícias
        const noticias = data.items.slice(0, 6);

        noticias.forEach(item => {
            const div = document.createElement("div");
            div.className = "noticia-item";
            
            div.innerHTML = `
                <a href="${item.link}" target="_blank" rel="noopener noreferrer">
                    <h5>${item.title}</h5>
                </a>
                ${item.description ? `<p>${item.description.substring(0, 150)}...</p>` : ''}
            `;
            containerNoticias.appendChild(div);
        });
    })
    .catch(err => {
        console.error("Erro ao carregar notícias:", err);
        containerNoticias.innerHTML = "<p>Erro ao carregar notícias financeiras.</p>";
    });