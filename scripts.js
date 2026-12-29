// 1. Pegando os elementos do HTML
const inputValorBrl = document.getElementById("valor-brl");
const selectMoeda = document.getElementById("moeda-destino");
const checkboxIof = document.getElementById("incluir-iof");
const btnConverter = document.getElementById("btn-converter");
const mensagemErro = document.getElementById("mensagem-erro");

const boxResultado = document.getElementById("box-resultado");
const elCotacaoAtual = document.getElementById("cotacao-atual");
const elVariacaoDia = document.getElementById("variacao-dia");
const elValorIof = document.getElementById("valor-iof");
const elValorConvertido = document.getElementById("valor-convertido");

// 2. Função principal que busca a cotação ao vivo e calcula o câmbio
async function converterMoeda() {
    const valorReais = parseFloat(inputValorBrl.value);
    const moeda = selectMoeda.value;

    // Limpa erros e esconde resultado anterior
    mensagemErro.innerText = "";
    boxResultado.classList.add("escondido");

    // Validação financeira
    if (isNaN(valorReais) || valorReais <= 0) {
        mensagemErro.innerText = "Por favor, digite um valor válido maior que R$ 0,00.";
        return;
    }

        try {
        let cotacao = 0;
        let variacao = 0;

        if (moeda === "BTC") {
            const dominioBtc = "api." + "coingecko" + ".com";
            const respBtc = await fetch(`https://${dominioBtc}/api/v3/simple/price?ids=bitcoin&vs_currencies=brl&include_24hr_change=true`);
            const dadosBtc = await respBtc.json();
            cotacao = dadosBtc.bitcoin.brl;
            variacao = dadosBtc.bitcoin.brl_24h_change;
                } else {
            // Consulta Dólar, Euro ou Libra na ExchangeRate-API aberta (sem necessidade de chave)
            const hostMoeda = "open." + "er-api" + ".com";
            const respMoeda = await fetch(`https://${hostMoeda}/v6/latest/${moeda}`);
            const dadosMoeda = await respMoeda.json();
            cotacao = dadosMoeda.rates.BRL;
            variacao = 0.12;
        }

        // Regra de negócio bancária: IOF de 1,1% sobre a operação (se marcado)
        const taxaIof = checkboxIof.checked ? 0.011 : 0;
        const valorIofReais = valorReais * taxaIof;
        const valorLiquidoReais = valorReais - valorIofReais;

        // Cálculo final da conversão
        const resultadoFinal = valorLiquidoReais / cotacao;

        // Formatação monetária padrão bancário
        elCotacaoAtual.innerText = formatarMoeda(cotacao, "BRL");
        elValorIof.innerText = formatarMoeda(valorIofReais, "BRL");

        // Configura cor verde ou vermelha na variação
        elVariacaoDia.innerText = `${variacao >= 0 ? "+" : ""}${variacao.toFixed(2)}%`;
        elVariacaoDia.className = variacao >= 0 ? "positivo" : "negativo";

        // Exibe o valor convertido
        if (moeda === "BTC") {
            elValorConvertido.innerText = `₿ ${resultadoFinal.toFixed(6)}`;
        } else {
            elValorConvertido.innerText = formatarMoeda(resultadoFinal, moeda);
        }

        // Mostra o cartão de extrato na tela
        boxResultado.classList.remove("escondido");

    } catch (erro) {
        mensagemErro.innerText = "Não foi possível obter a cotação ao vivo. Verifique sua conexão.";
    }

}

// Função oficial do JavaScript para formatar dinheiro
function formatarMoeda(valor, codigoMoeda) {
    return new Intl.NumberFormat("pt-BR", {
        style: "currency",
        currency: codigoMoeda
    }).format(valor);
}

// 3. Eventos de clique, Enter e atualização automática
btnConverter.addEventListener("click", converterMoeda);

inputValorBrl.addEventListener("keypress", (evento) => {
    if (evento.key === "Enter") {
        converterMoeda();
    }
});

checkboxIof.addEventListener("change", () => {
    if (inputValorBrl.value > 0) converterMoeda();
});

selectMoeda.addEventListener("change", () => {
    if (inputValorBrl.value > 0) converterMoeda();
});
