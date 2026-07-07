// Variáveis globais
let grafico = null;
let dadosGrafico = null;

// Função para formatar números no padrão usado em Angola
function formatarNumero(num) {
    return num.toLocaleString('pt-AO', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
    });
}

// Função para formatar moeda
function formatarMoeda(num) {
    return num.toLocaleString('pt-AO', {
        style: 'currency',
        currency: 'AOA',
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
    });
}

// Função para calcular juros compostos
function calcularJurosCompostos(capital, taxa, periodo, periodicidade, ajusteInflacao) {
    const resultados = [];
    const taxaPeriodica = taxa / 100 / periodicidade;
    const totalPeriodos = periodo * periodicidade;
    
    let montanteAtual = capital;
    let totalInvestido = capital;
    
    for (let i = 1; i <= periodo; i++) {
        const periodosAno = Math.min(periodicidade, totalPeriodos - ((i - 1) * periodicidade));
        
        for (let j = 1; j <= periodosAno; j++) {
            const jurosPeriodo = montanteAtual * taxaPeriodica;
            montanteAtual += jurosPeriodo;
        }
        
        const jurosAcumulados = montanteAtual - totalInvestido;
        
        resultados.push({
            ano: i,
            capital: totalInvestido,
            juros: jurosAcumulados,
            montante: montanteAtual,
            crescimento: ((montanteAtual - capital) / capital * 100)
        });
    }
    
    // Cálculo do montante real ajustado pela inflação
    let montanteReal = montanteAtual;
    if (ajusteInflacao) {
        const inflacaoAnual = 22.1 / 100;
        const desvalorizacao = Math.pow(1 + inflacaoAnual, periodo);
        montanteReal = montanteAtual / desvalorizacao;
    }
    
    return {
        resultados,
        resumo: {
            montante: montanteAtual,
            montanteReal: ajusteInflacao ? montanteReal : montanteAtual,
            jurosTotais: montanteAtual - totalInvestido,
            capital: totalInvestido
        }
    };
}

// Função para exibir resultados resumidos
function exibirResultadosResumidos(resumo, ajusteInflacao) {
    const conteudoResultado = document.getElementById("conteudoResultado");
    
    let html = `
        <div class="item-resultado">
            <span>Capital Total Investido:</span>
            <span class="valor-resultado">${formatarMoeda(resumo.capital)}</span>
        </div>
        <div class="item-resultado">
            <span>Juros Totais Ganhos:</span>
            <span class="valor-resultado">${formatarMoeda(resumo.jurosTotais)}</span>
        </div>
        <div class="item-resultado">
            <span>Montante Final:</span>
            <span class="valor-resultado valor-destaque">${formatarMoeda(resumo.montante)}</span>
        </div>
    `;
    
    if (ajusteInflacao) {
        html += `
            <div class="item-resultado">
                <span>Montante Ajustado (Inflação 22.1%):</span>
                <span class="valor-resultado">${formatarMoeda(resumo.montanteReal)}</span>
            </div>
            <div class="item-resultado">
                <span>Perda pelo Efeito Inflação:</span>
                <span class="valor-resultado">${formatarMoeda(resumo.montante - resumo.montanteReal)}</span>
            </div>
        `;
    }
    
    conteudoResultado.innerHTML = html;
}

// Função para criar/atualizar o gráfico
function criarGrafico(resultados) {
    const ctx = document.getElementById('graficoJuros').getContext('2d');
    
    const labels = resultados.map(r => `Ano ${r.ano}`);
    const dadosMontante = resultados.map(r => r.montante);
    const dadosJuros = resultados.map(r => r.juros);
    const dadosCapital = resultados.map(r => r.capital);
    
    // Destruir gráfico anterior se existir
    if (grafico) {
        grafico.destroy();
    }
    
    grafico = new Chart(ctx, {
        type: 'line',
        data: {
            labels: labels,
            datasets: [
                {
                    label: 'Montante Total',
                    data: dadosMontante,
                    borderColor: '#0066CC',
                    backgroundColor: 'rgba(0, 102, 204, 0.1)',
                    borderWidth: 3,
                    fill: true,
                    tension: 0.3
                },
                {
                    label: 'Juros Acumulados',
                    data: dadosJuros,
                    borderColor: '#28a745',
                    backgroundColor: 'rgba(40, 167, 69, 0.1)',
                    borderWidth: 3,
                    fill: true,
                    tension: 0.3
                },
                {
                    label: 'Capital Investido',
                    data: dadosCapital,
                    borderColor: '#FF9900',
                    backgroundColor: 'rgba(255, 153, 0, 0.1)',
                    borderWidth: 3,
                    fill: true,
                    tension: 0.3
                }
            ]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    position: 'top',
                },
                tooltip: {
                    mode: 'index',
                    intersect: false,
                    callbacks: {
                        label: function(context) {
                            return `${context.dataset.label}: ${formatarMoeda(context.parsed.y)}`;
                        }
                    }
                }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    ticks: {
                        callback: function(value) {
                            return formatarMoeda(value);
                        }
                    }
                }
            },
            interaction: {
                intersect: false,
                mode: 'nearest'
            }
        }
    });
    
    // Atualizar legenda
    const legendaGrafico = document.getElementById('legendaGrafico');
    legendaGrafico.innerHTML = `
        <div class="item-legenda">
            <div class="cor-legenda" style="background-color: #0066CC"></div>
            <span>Montante Total</span>
        </div>
        <div class="item-legenda">
            <div class="cor-legenda" style="background-color: #28a745"></div>
            <span>Juros Acumulados</span>
        </div>
        <div class="item-legenda">
            <div class="cor-legenda" style="background-color: #FF9900"></div>
            <span>Capital Investido</span>
        </div>
    `;
    
    // Adicionar eventos aos botões de controle
    document.querySelectorAll('.botao-controle').forEach(botao => {
        botao.addEventListener('click', function() {
            const tipo = this.dataset.tipo;
            
            // Atualizar botões ativos
            document.querySelectorAll('.botao-controle').forEach(b => b.classList.remove('ativo'));
            this.classList.add('ativo');
            
            // Mostrar/ocultar datasets
            grafico.data.datasets.forEach((dataset, index) => {
                if (tipo === 'montante') {
                    dataset.hidden = index !== 0;
                } else if (tipo === 'juros') {
                    dataset.hidden = index !== 1;
                } else if (tipo === 'capital') {
                    dataset.hidden = index !== 2;
                }
            });
            
            grafico.update();
        });
    });
}

// Função para preencher a tabela detalhada
function preencherTabela(resultados) {
    const tbody = document.querySelector('#tabelaDetalhada tbody');
    tbody.innerHTML = '';
    
    resultados.forEach(resultado => {
        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td>${resultado.ano}</td>
            <td>${formatarMoeda(resultado.capital)}</td>
            <td>${formatarMoeda(resultado.juros)}</td>
            <td>${formatarMoeda(resultado.montante)}</td>
            <td>${resultado.crescimento.toFixed(2)}%</td>
        `;
        tbody.appendChild(tr);
    });
}

// Função principal para executar o cálculo
function executarCalculoJuros() {
    // Obter valores dos inputs
    const capital = parseFloat(document.getElementById('capital').value) || 0;
    const taxa = parseFloat(document.getElementById('taxa').value) || 0;
    const periodo = parseInt(document.getElementById('periodo').value) || 1;
    const periodicidade = parseInt(document.getElementById('periodicidade').value);
    const ajusteInflacao = document.getElementById('ajusteInflacao').checked;
    
    // Validar entradas
    if (capital <= 0 || taxa <= 0 || periodo <= 0) {
        alert('Por favor, preencha valores válidos maiores que zero.');
        return;
    }
    
    // Calcular resultados
    const { resultados, resumo } = calcularJurosCompostos(
        capital, 
        taxa, 
        periodo, 
        periodicidade, 
        ajusteInflacao
    );
    
    // Armazenar dados para exportação
    dadosGrafico = { resultados, resumo };
    
    // Exibir resultados
    exibirResultadosResumidos(resumo, ajusteInflacao);
    criarGrafico(resultados);
    preencherTabela(resultados);
    
    // Animar a seção de resultados
    document.querySelector('.resultados-resumidos').style.animation = 'none';
    setTimeout(() => {
        document.querySelector('.resultados-resumidos').style.animation = 'pulse 0.5s';
    }, 10);
}

// Função para sincronizar inputs range com number
function sincronizarInputs() {
    // Taxa
    const taxaInput = document.getElementById('taxa');
    const taxaRange = document.getElementById('taxaRange');
    
    taxaInput.addEventListener('input', function() {
        taxaRange.value = this.value;
    });
    
    taxaRange.addEventListener('input', function() {
        taxaInput.value = this.value;
    });
    
    // Período
    const periodoInput = document.getElementById('periodo');
    const periodoRange = document.getElementById('periodoRange');
    
    periodoInput.addEventListener('input', function() {
        periodoRange.value = this.value;
    });
    
    periodoRange.addEventListener('input', function() {
        periodoInput.value = this.value;
    });
}

// Função para configurar atalhos de valores
function configurarAtalhos() {
    document.querySelectorAll('.atalho').forEach(atalho => {
        atalho.addEventListener('click', function() {
            const valor = parseFloat(this.dataset.valor);
            document.getElementById('capital').value = valor;
            document.getElementById('capital').dispatchEvent(new Event('input'));
        });
    });
}

// Event Listeners após carregamento do DOM
document.addEventListener('DOMContentLoaded', function() {
    // Configurar componentes
    sincronizarInputs();
    configurarAtalhos();
    
    // Configurar botão de cálculo
    const botaoCalcular = document.getElementById('botaoCalcular');
    botaoCalcular.addEventListener('click', executarCalculoJuros);
    
    // Calcular automaticamente ao carregar
    setTimeout(executarCalculoJuros, 500);
    
    // Adicionar animação CSS
    const style = document.createElement('style');
    style.textContent = `
        @keyframes pulse {
            0% { transform: scale(1); }
            50% { transform: scale(1.02); }
            100% { transform: scale(1); }
        }
    `;
    document.head.appendChild(style);
});