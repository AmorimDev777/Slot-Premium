const simbolos = [

    {emoji:"🍒", valor:1},
    {emoji:"🍉", valor:2},
    {emoji:"🍍", valor:3},
    {emoji:"🥝", valor:5},
    {emoji:"🍇", valor:8},
    {emoji:"🍊", valor:12}

];

const linhas = 4;
const colunas = 5;

let aposta = 10;

let saldo = 10000;

const slot = document.getElementById("slot");

function criarGrid(){

    slot.innerHTML = "";

    for(let i=0;i<linhas*colunas;i++){

        const div = document.createElement("div");

        div.classList.add("cell");

        div.innerHTML = "❔";

        slot.appendChild(div);
    }
}

criarGrid();

function multiplicador(qtd){

    if(qtd >= 20) return 100;
    if(qtd >= 15) return 20;
    if(qtd >= 12) return 10;
    if(qtd >= 10) return 6;
    if(qtd >= 9) return 4;
    if(qtd >= 8) return 2;

    return 0;
}

function atualizarSaldo(){

    document.getElementById("money").innerHTML = saldo;
}

function atualizarAposta(){

    document.getElementById("valorAposta")
    .innerHTML = aposta;
}

function aumentarAposta(){

    if(aposta < 1000){

        aposta += 10;

        atualizarAposta();
    }
}

function diminuirAposta(){

    if(aposta > 10){

        aposta -= 10;

        atualizarAposta();
    }
}

async function animarGiro(){

    const cells = document.querySelectorAll(".cell");

    for(let i=0;i<20;i++){

        cells.forEach(cell => {

            let random =
            simbolos[Math.floor(Math.random()*simbolos.length)];

            cell.innerHTML = random.emoji;

            cell.classList.add("spinning");
        });

        await new Promise(resolve =>
            setTimeout(resolve, 80)
        );
    }

    cells.forEach(cell => {

        cell.classList.remove("spinning");
    });
}

async function girar(
    bonus = false,
    multiplicadorBonus = 1,
    rodadaAtual = 0,
    rodadasRestantes = 0
){

    if(!bonus){

        if(saldo < aposta){

            alert("Saldo insuficiente!");
            return;
        }

        saldo -= aposta;
    }

    atualizarSaldo();

    document.getElementById("resultado").innerHTML =
    "🎰 Girando...";

    const cells = document.querySelectorAll(".cell");

    cells.forEach(c => c.classList.remove("winner"));

    await animarGiro();

    let contagem = {};
    let valores = {};

    for(let i=0;i<linhas*colunas;i++){

        let simbolo;

        // MODO BONUS
        if(bonus){

            let rand = Math.random();

            if(rand < 0.20) simbolo = simbolos[2];
            else if(rand < 0.45) simbolo = simbolos[3];
            else if(rand < 0.75) simbolo = simbolos[4];
            else simbolo = simbolos[5];

        }else{

            // MODO NORMAL
            let rand = Math.random();

            if(rand < 0.30) simbolo = simbolos[0];
            else if(rand < 0.52) simbolo = simbolos[1];
            else if(rand < 0.70) simbolo = simbolos[2];
            else if(rand < 0.84) simbolo = simbolos[3];
            else if(rand < 0.95) simbolo = simbolos[4];
            else simbolo = simbolos[5];
        }

        contagem[simbolo.emoji] =
        (contagem[simbolo.emoji] || 0) + 1;

        valores[simbolo.emoji] = simbolo.valor;

        cells[i].innerHTML = simbolo.emoji;
    }

    let maiorQtd = 0;
    let simboloVencedor = "";

    for(let simb in contagem){

        if(contagem[simb] > maiorQtd){

            maiorQtd = contagem[simb];
            simboloVencedor = simb;
        }
    }

    let multi = multiplicador(maiorQtd);

    let valorSimbolo = valores[simboloVencedor];

    let premio =
    aposta *
    multi *
    valorSimbolo *
    multiplicadorBonus;

    premio = Math.floor(premio);

    // GANHOU
    if(maiorQtd >= 8){

        saldo += premio;

        let textoBonus = bonus
        ? `
        🔥 BONUS x1.5 ATIVO!<br>
        🎁 Giro ${rodadaAtual}/10<br>
        🎯 Restam ${rodadasRestantes} rodadas
        `
        : "";

        document.getElementById("resultado").innerHTML =
        `
        ${textoBonus}<br>

        🎉 ${maiorQtd}x ${simboloVencedor}<br>

        💎 Símbolo x${valorSimbolo}<br>

        💰 Você ganhou R$ ${premio}!
        `;

        cells.forEach(c => {

            if(c.innerHTML === simboloVencedor){

                c.classList.add("winner");
            }
        });

    }else{

        if(bonus){

            document.getElementById("resultado").innerHTML =
            `
            🔥 BONUS x1.5 ATIVO!<br>
            🎁 Giro ${rodadaAtual}/10<br>
            🎯 Restam ${rodadasRestantes} rodadas<br><br>

            😢 Nenhuma vitória.
            `;

        }else{

            document.getElementById("resultado").innerHTML =
            "😢 Nenhuma combinação vencedora.";
        }
    }

    atualizarSaldo();
}

async function comprarBonus(){

    let custoBonus = aposta * 100;

    if(saldo < custoBonus){

        alert(
        `Você precisa de R$${custoBonus} para comprar o bônus!`
        );

        return;
    }

    saldo -= custoBonus;

    atualizarSaldo();

    document.getElementById("resultado").innerHTML =
    `
    🔥 BONUS COMPRADO!<br>
    🎁 10 Giros Grátis<br>
    💎 Pagamentos x1.5
    `;

    await new Promise(resolve =>
        setTimeout(resolve, 1500)
    );

    for(let i=1;i<=10;i++){

        let restantes = 10 - i;

        await girar(
            true,
            1.5,
            i,
            restantes
        );

        await new Promise(resolve =>
            setTimeout(resolve, 1400)
        );
    }

    document.getElementById("resultado").innerHTML =
    `
    ✅ BONUS FINALIZADO!<br>
    🎁 Todas as rodadas foram usadas.
    `;
}