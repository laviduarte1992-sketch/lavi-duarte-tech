// ==========================================
// ROTA GB EXPRESS - LÓGICA DO CLIENTE (FRONTEND)
// ==========================================

let mapa;
let centroBissau = [11.8631, -15.5984]; // Coordenadas centrais de Bissau
let hotelAtual = null;
let quartoAtual = null;
let markerCarro = null;

// ==========================================
// 1. BASE DE DADOS DOS HOTÉIS DE BISSAU
// ==========================================

// ==========================================
// 2. GESTÃO DE TARIFAS E DGVTT
// ==========================================
async function consultarPrecoOficial(origem, destino) {
    try {
        const response = await fetch('tariffs.json');
        const data = await response.json();
        
        const rotaEncontrada = data.tariffs.find(t => 
            t.origin.toLowerCase() === origem.toLowerCase() && 
            t.destination.toLowerCase() === destino.toLowerCase()
        );

        if (rotaEncontrada) {
            return rotaEncontrada.price;
        } else {
            return null;
        }
    } catch (error) {
        console.error("Erro ao carregar as tarifas:", error);
        return null;
    }
}

function updatePrice() {
    const select = document.getElementById("routeSelect") || document.getElementById("rotaSelect");
    if (!select) return;

    let base = 225;
    try {
        const textoOpcao = select.options[select.selectedIndex].text;
        const match = textoOpcao.match(/\((\d+)\s*XOF\)/i);
        if (match && match[1]) {
            base = parseFloat(match[1]);
        } else {
            base = parseFloat(select.value) || 225;
        }
    } catch (e) {
        base = 225;
    }

    const valorTaxi = Math.round(base * 2);
    const valorPrivado = Math.round(base * 2.6);
    const valorMoto = Math.round(base * 1.4);

    const elTaxi = document.getElementById("precoTaxi");
    const elPrivado = document.getElementById("precoPrivado");
    const elMoto = document.getElementById("precoMoto");

    if (elTaxi) elTaxi.innerText = `${valorTaxi} XOF`;
    if (elPrivado) elPrivado.innerText = `${valorPrivado} XOF`;
    if (elMoto) elMoto.innerText = `${valorMoto} XOF`;
    // Guarda dinamicamente os preços calculados para todos os tipos de veículo
    window.precoTaxiOficial = valorTaxi;
    window.precoCarroPrivado = valorPrivado;
    window.precoMotoTaxi = valorMoto;
}

// ==========================================
// 1. BASE DE DADOS COMPLETA DOS HOTÉIS DE BISSAU (FOTOS REAIS + FALLBACK)
// ==========================================
const hoteisBissau = [
    {
        id: "ceiba",
        nome: "Hotel Ceiba Bissau",
        estrelas: "⭐⭐⭐⭐⭐",
        nota: "9.1 Fantástico",
        zona: "Avenida Francisco Mendes, Bissau",
        telefone: "+245 969 189 292",
        imagemPrincipal: "img/hoteis/ceiba_fachada.jpg",
        fallbackImg: "https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=800&q=80",
        quartos: [
            { tipo: "Quarto Superior Individual", preco: 75000, desc: "1 Cama Queen • Wi-Fi Grátis • Piscina • Pequeno-almoço", img: "img/hoteis/ceiba_quarto1.jpg", fallback: "https://images.unsplash.com/photo-1631049307264-da0ec9d70304?auto=format&fit=crop&w=400&q=80" },
            { tipo: "Quarto Executivo Duplo", preco: 90000, desc: "1 Cama King • Secretária • Piscina • Pequeno-almoço incluído", img: "img/hoteis/ceiba_quarto2.jpg", fallback: "https://images.unsplash.com/photo-1611892440504-42a792e24d32?auto=format&fit=crop&w=400&q=80" },
            { tipo: "Quarto Twin (2 Camas)", preco: 95000, desc: "2 Camas individuais • Vista Jardim • Pequeno-almoço", img: "img/hoteis/ceiba_twin.jpg", fallback: "https://images.unsplash.com/photo-1595576508898-0ad5c879a061?auto=format&fit=crop&w=400&q=80" },
            { tipo: "Suite Júnior", preco: 120000, desc: "Área de estar • Varanda • Acesso Ginásio e Piscina", img: "img/hoteis/ceiba_junior.jpg", fallback: "https://images.unsplash.com/photo-1590490360182-c33d57733427?auto=format&fit=crop&w=400&q=80" },
            { tipo: "Suite Presidencial", preco: 165000, desc: "Sala privada • Vista panorâmica • Transfer Aeroporto VIP", img: "img/hoteis/ceiba_suite.jpg", fallback: "https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=400&q=80" }
        ]
    },
    {
        id: "royal",
        nome: "Bissau Royal Hotel",
        estrelas: "⭐⭐⭐⭐",
        nota: "8.6 Muito Bom",
        zona: "Avenida Amílcar Cabral, Bissau",
        telefone: "+245 955 888 888",
        imagemPrincipal: "img/hoteis/royal_fachada.jpg",
        fallbackImg: "https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?auto=format&fit=crop&w=800&q=80",
        quartos: [
            { tipo: "Quarto Standard Individual", preco: 45000, desc: "Ar condicionado • TV Cabo • Wi-Fi Grátis", img: "img/hoteis/royal_quarto1.jpg", fallback: "https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?auto=format&fit=crop&w=400&q=80" },
            { tipo: "Quarto Twin (2 Camas)", preco: 55000, desc: "2 Camas • Casa de banho privativa • Pequeno-almoço", img: "img/hoteis/royal_twin.jpg", fallback: "https://images.unsplash.com/photo-1595576508898-0ad5c879a061?auto=format&fit=crop&w=400&q=80" },
            { tipo: "Quarto Duplo Superior", preco: 65000, desc: "Cama casal • Varanda • Pequeno-almoço incluído", img: "img/hoteis/royal_quarto2.jpg", fallback: "https://images.unsplash.com/photo-1590490360182-c33d57733427?auto=format&fit=crop&w=400&q=80" },
            { tipo: "Suite Royal Executiva", preco: 85000, desc: "Sala de estar • Minibar • Pequeno-almoço VIP", img: "img/hoteis/royal_suite.jpg", fallback: "https://images.unsplash.com/photo-1618773928121-c32242e63f39?auto=format&fit=crop&w=400&q=80" }
        ]
    },
    {
        id: "coimbra",
        nome: "Coimbra Hotel and SPA",
        estrelas: "⭐⭐⭐⭐",
        nota: "8.8 Fabuloso",
        zona: "Centro da Cidade, Bissau",
        telefone: "+245 966 568 526",
        imagemPrincipal: "img/hoteis/coimbra_fachada.jpg",
        fallbackImg: "https://images.unsplash.com/photo-1571896349842-33c89424de2d?auto=format&fit=crop&w=800&q=80",
        quartos: [
            { tipo: "Quarto Standard", preco: 40000, desc: "Acesso à piscina • Wi-Fi • Ar condicionado", img: "img/hoteis/coimbra_quarto1.jpg", fallback: "https://images.unsplash.com/photo-1566665797739-1674de7a421a?auto=format&fit=crop&w=400&q=80" },
            { tipo: "Quarto Duplo Conforto", preco: 52000, desc: "Cama King • Pequeno-almoço • Piscina", img: "img/hoteis/coimbra_quarto2.jpg", fallback: "https://images.unsplash.com/photo-1611892440504-42a792e24d32?auto=format&fit=crop&w=400&q=80" },
            { tipo: "Suite SPA", preco: 70000, desc: "Cama King • Acesso livre ao SPA e Ginásio", img: "img/hoteis/coimbra_suite.jpg", fallback: "https://images.unsplash.com/photo-1560448204-603b3fc33ddc?auto=format&fit=crop&w=400&q=80" },
            { tipo: "Suite Familiar", preco: 90000, desc: "2 Quartos ligados • Ideal para famílias • Pequeno-almoço", img: "img/hoteis/coimbra_familiar.jpg", fallback: "https://images.unsplash.com/photo-1578683010236-d716f9a3f461?auto=format&fit=crop&w=400&q=80" }
        ]
    },
    {
        id: "dunia",
        nome: "Dunia Hotel Bissau",
        estrelas: "⭐⭐⭐⭐",
        nota: "8.4 Muito Bom",
        zona: "Avenida Pansau Na Isna, Santa Luzia, Bissau",
        telefone: "+245 955 803 000",
        imagemPrincipal: "img/hoteis/dunia_fachada.jpg",
        fallbackImg: "https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?auto=format&fit=crop&w=800&q=80",
        quartos: [
            { tipo: "Quarto Individual", preco: 35000, desc: "Ar condicionado • Wi-Fi rápido • Pequeno-almoço", img: "img/hoteis/dunia_quarto1.jpg", fallback: "https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?auto=format&fit=crop&w=400&q=80" },
            { tipo: "Quarto Duplo Standard", preco: 48000, desc: "Cama casal • TV • Pequeno-almoço incluído", img: "img/hoteis/dunia_duplo.jpg", fallback: "https://images.unsplash.com/photo-1631049307264-da0ec9d70304?auto=format&fit=crop&w=400&q=80" },
            { tipo: "Quarto Executivo", preco: 58000, desc: "Secretária de trabalho • Cama casal • Pequeno-almoço", img: "img/hoteis/dunia_quarto2.jpg", fallback: "https://images.unsplash.com/photo-1618773928121-c32242e63f39?auto=format&fit=crop&w=400&q=80" },
            { tipo: "Suite Dunia", preco: 78000, desc: "Sala de estar • Varanda • Acesso Piscina", img: "img/hoteis/dunia_suite.jpg", fallback: "https://images.unsplash.com/photo-1591088398332-8a7791972843?auto=format&fit=crop&w=400&q=80" }
        ]
    },
    {
        id: "imperio",
        nome: "Hôtel Império",
        estrelas: "⭐⭐⭐",
        nota: "8.1 Bom",
        zona: "Centro Histórico, Bissau",
        telefone: "+245 955 767 973",
        imagemPrincipal: "img/hoteis/imperio_fachada.jpg",
        fallbackImg: "https://images.unsplash.com/photo-1551882547-ff40c63fe5fa?auto=format&fit=crop&w=800&q=80",
        quartos: [
            { tipo: "Quarto Económico", preco: 25000, desc: "1 Cama • Ar condicionado • Wi-Fi", img: "img/hoteis/imperio_eco.jpg", fallback: "https://images.unsplash.com/photo-1566665797739-1674de7a421a?auto=format&fit=crop&w=400&q=80" },
            { tipo: "Quarto Clássico", preco: 35000, desc: "Localização central • Ar condicionado • TV • Pequeno-almoço", img: "img/hoteis/imperio_quarto1.jpg", fallback: "https://images.unsplash.com/photo-1595576508898-0ad5c879a061?auto=format&fit=crop&w=400&q=80" },
            { tipo: "Suite Império", preco: 50000, desc: "Varanda para a avenida • Pequeno-almoço incluído", img: "img/hoteis/imperio_suite.jpg", fallback: "https://images.unsplash.com/photo-1578683010236-d716f9a3f461?auto=format&fit=crop&w=400&q=80" }
        ]
    },
{
    id: "ledger",
    nome: "Hotel Ledger Plaza Bissau",
    estrelas: "⭐⭐⭐⭐⭐",
    nota: "9.2 Excecional",
    zona: "Centro de Bissau",
    telefone: "+245 321 000 000",
    imagemPrincipal: "img/hoteis/ledger_fachada.jpg",
    fallbackImg: "https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=800&q=80",
    quartos: [
        { tipo: "Quarto Standard", preco: 65000, desc: "Cama King • Ar condicionado • Wi-Fi • Pequeno-almoço", img: "img/hoteis/ledger_quarto1.jpg", fallback: "https://images.unsplash.com/photo-1591088398332-8a7791972843?auto=format&fit=crop&w=400&q=80" },
        { tipo: "Quarto Executivo", preco: 85000, desc: "Vista piscina • Secretária • Minibar • Pequeno-almoço", img: "img/hoteis/ledger_quarto2.jpg", fallback: "https://images.unsplash.com/photo-1618773928121-c32242e63f39?auto=format&fit=crop&w=400&q=80" },
        { tipo: "Suite Ledger", preco: 120000, desc: "Sala de estar separada • Conforto superior • Pequeno-almoço", img: "img/hoteis/ledger_suite.jpg", fallback: "https://images.unsplash.com/photo-1578683010236-d716f9a3f461?auto=format&fit=crop&w=400&q=80" }
    ]
}
];
// ==========================================
// 3. GESTÃO DO MODAL ESTILO BOOKING (AUTO-CRIADO SEM MEXER NO INDEX.HTML)
// ==========================================
function garantirModalHoteisNoDOM() {
    if (document.getElementById("modalHoteis")) return;

    const overlay = document.createElement("div");
    overlay.id = "modalHoteisOverlay";
    overlay.style.cssText = "display:none; position:fixed; inset:0; background:rgba(0,0,0,0.65); z-index:9998;";
    overlay.onclick = fecharModalHoteis;

    const modalHTML = `
    <div id="modalHoteis" style="display: none; position: fixed; top: 50%; left: 50%; transform: translate(-50%, -50%); width: 92%; max-width: 520px; max-height: 88vh; background: #f5f7fa; z-index: 9999; border-radius: 16px; box-shadow: 0 12px 35px rgba(0,0,0,0.45); overflow-y: auto; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;">
        <div style="background: #003580; color: white; padding: 16px 20px; display: flex; justify-content: space-between; align-items: center; position: sticky; top: 0; z-index: 10;">
            <div>
                <h3 style="margin: 0; font-size: 18px;">🏨 Hotéis em Bissau</h3>
                <span style="font-size: 12px; opacity: 0.85;">Reserva imediata • Confirmação ROTA GB</span>
            </div>
            <div style="display: flex; gap: 8px; align-items: center;">
                <button onclick="voltarListaHoteis()" id="btnVoltarHoteis" style="display: none; background: rgba(255,255,255,0.2); color: white; border: none; padding: 6px 12px; border-radius: 6px; cursor: pointer; font-weight: 600;">⬅ Voltar</button>
                <button onclick="fecharModalHoteis()" style="background: rgba(255,255,255,0.2); color: white; border: none; width: 32px; height: 32px; border-radius: 50%; font-weight: bold; cursor: pointer; font-size: 15px;">✕</button>
            </div>
        </div>

        <div style="padding: 16px;">
            <div id="listaHoteisContainer" style="display: flex; flex-direction: column; gap: 14px;"></div>

            <div id="detalhesHotelContainer" style="display: none;">
                <div style="background: white; padding: 14px; border-radius: 12px; margin-bottom: 12px; box-shadow: 0 2px 6px rgba(0,0,0,0.06);">
                    <h2 id="detalheHotelNome" style="margin: 0 0 4px 0; font-size: 19px; color: #111;"></h2>
                    <p id="detalheHotelZona" style="margin: 0; color: #555; font-size: 13px;"></p>
                </div>

                <h4 style="margin: 0 0 10px 0; font-size: 14px; color: #222;">Escolha o seu quarto:</h4>
                <div id="listaQuartosContainer" style="display: flex; flex-direction: column; gap: 10px; margin-bottom: 15px;"></div>

               <div style="background: white; padding: 14px; border-radius: 12px; border: 1px solid #dce3ec; box-shadow: 0 2px 8px rgba(0,0,0,0.05);">
                <h4 style="margin: 0 0 6px 0; font-size: 13px; color: #555;">Resumo da Reserva</h4>
                <p id="resumoQuartoEscolhido" style="font-weight: bold; color: #008751; margin: 0 0 12px 0; font-size: 14px;">Selecione um quarto acima</p>

                <!-- Linha 1: Datas de Check-in e Check-out -->
                <div style="display: flex; gap: 10px; margin-bottom: 10px;">
                    <div style="flex: 1;">
                        <label style="font-size: 12px; font-weight: 600; color: #444;">Check-in:</label>
                        <input type="date" id="checkin" onchange="calcularTotalReserva()" style="width: 100%; padding: 8px; margin-top: 4px; border: 1px solid #ccc; border-radius: 8px; box-sizing: border-box;">
                    </div>
                    <div style="flex: 1;">
                        <label style="font-size: 12px; font-weight: 600; color: #444;">Check-out:</label>
                        <input type="date" id="checkout" onchange="calcularTotalReserva()" style="width: 100%; padding: 8px; margin-top: 4px; border: 1px solid #ccc; border-radius: 8px; box-sizing: border-box;">
                    </div>
                </div>

                <!-- Linha 2: Número de Hóspedes (Adultos e Crianças) -->
                <div style="display: flex; gap: 10px; margin-bottom: 10px;">
                    <div style="flex: 1;">
                        <label style="font-size: 12px; font-weight: 600; color: #444;">Adultos:</label>
                        <select id="adultos" style="width: 100%; padding: 8px; margin-top: 4px; border: 1px solid #ccc; border-radius: 8px; box-sizing: border-box;">
                            <option value="1">1 Adulto</option>
                            <option value="2" selected>2 Adultos</option>
                            <option value="3">3 Adultos</option>
                            <option value="4">4 Adultos</option>
                        </select>
                    </div>
                    <div style="flex: 1;">
                        <label style="font-size: 12px; font-weight: 600; color: #444;">Crianças:</label>
                        <select id="criancas" style="width: 100%; padding: 8px; margin-top: 4px; border: 1px solid #ccc; border-radius: 8px; box-sizing: border-box;">
                            <option value="0" selected>0 Crianças</option>
                            <option value="1">1 Criança</option>
                            <option value="2">2 Crianças</option>
                            <option value="3">3 Crianças</option>
                        </select>
                    </div>
                </div>

                <!-- Linha 3: Método de Pagamento -->
                <label style="font-size: 12px; font-weight: 600; color: #444;">Método de Pagamento:</label>
                <select id="pagamentoHotelMetodo" style="width: 100%; padding: 8px; margin: 4px 0 12px 0; border: 1px solid #ccc; border-radius: 8px; box-sizing: border-box;">
                    <option value="Orange Money">Orange Money</option>
                    <option value="Telecel Money">Telecel Money</option>
                    <option value="Pagar no Check-in (Hotel)">Pagar no Check-in (Hotel)</option>
                    <option value="Cartão de Débito/Crédito">Cartão de Débito / Crédito</option>
                </select>

                <!-- Resumo Dinâmico de Noites e Valor Total -->
                <div style="background: #f8f9fa; padding: 10px; border-radius: 8px; margin-bottom: 12px; font-size: 13px; color: #333; border: 1px solid #e9ecef;">
                    Estadia: <span id="total-noites" style="font-weight: 600;">0 noites</span> • Total: <strong id="valor-total" style="color: #006ce4;">0 XOF</strong>
                </div>

                <button type="button" onclick="finalizarReservaHotel()" style="width: 100%; background: #006ce4; color: white; border: none; padding: 12px; border-radius: 8px; font-size: 15px; font-weight: bold; cursor: pointer;">
                    Reservar Agora
                </button>
            </div>
            </div>
        </div>
    </div>`;

    document.body.appendChild(overlay);
    document.body.insertAdjacentHTML("beforeend", modalHTML);
}

function abrirModalHoteis() {
    garantirModalHoteisNoDOM();
    const modal = document.getElementById("modalHoteis");
    const overlay = document.getElementById("modalHoteisOverlay");
    if (modal) modal.style.display = "block";
    if (overlay) overlay.style.display = "block";
    voltarListaHoteis();
    renderizarHoteis();
}

function fecharModalHoteis() {
    const modal = document.getElementById("modalHoteis");
    const overlay = document.getElementById("modalHoteisOverlay");
    if (modal) modal.style.display = "none";
    if (overlay) overlay.style.display = "none";
}

function renderizarHoteis() {
    const container = document.getElementById("listaHoteisContainer");
    if (!container) return;

    container.innerHTML = hoteisBissau.map(hotel => {
        const menorPreco = Math.min(...hotel.quartos.map(q => q.preco));
        return `
        <div style="border: 1px solid #e0e6ed; border-radius: 12px; overflow: hidden; box-shadow: 0 3px 10px rgba(0,0,0,0.06); background: #fff;">
            <div style="position: relative;">
                <img src="${hotel.imagemPrincipal}" onerror="this.onerror=null;this.src='${hotel.fallbackImg}';" alt="${hotel.nome}" style="width: 100%; height: 165px; object-fit: cover; display: block;">
                <span style="position: absolute; top: 10px; right: 10px; background: #003580; color: white; padding: 4px 8px; border-radius: 6px; font-size: 12px; font-weight: bold;">${hotel.nota}</span>
            </div>
            <div style="padding: 14px;">
                <div style="display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 4px;">
                    <h4 style="margin: 0; font-size: 16px; color: #111;">${hotel.nome}</h4>
                    <span style="font-size: 11px;">${hotel.estrelas}</span>
                </div>
                <p style="margin: 0 0 10px 0; font-size: 12px; color: #006ce4;">📍 ${hotel.zona}</p>
                <div style="display: flex; justify-content: space-between; align-items: center; border-top: 1px solid #f0f0f0; padding-top: 10px;">
                    <div>
                        <span style="font-size: 11px; color: #666; display: block;">A partir de</span>
                        <span style="font-weight: bold; font-size: 16px; color: #111;">${menorPreco.toLocaleString()} XOF</span>
                        <span style="font-size: 11px; color: #666;">/ noite</span>
                    </div>
                    <button onclick="abrirQuartosHotel('${hotel.id}')" style="background: #006ce4; color: #fff; border: none; padding: 10px 16px; border-radius: 8px; font-weight: bold; font-size: 13px; cursor: pointer;">
                        Ver disponibilidade
                    </button>
                </div>
            </div>
        </div>`;
    }).join("");
}

function abrirQuartosHotel(hotelId) {
    hotelAtual = hoteisBissau.find(h => h.id === hotelId);
    if (!hotelAtual) return;

    quartoAtual = null;
    document.getElementById("listaHoteisContainer").style.display = "none";
    document.getElementById("detalhesHotelContainer").style.display = "block";
    document.getElementById("btnVoltarHoteis").style.display = "inline-block";

    document.getElementById("detalheHotelNome").innerText = `${hotelAtual.nome} ${hotelAtual.estrelas}`;
    document.getElementById("detalheHotelZona").innerText = `📍 ${hotelAtual.zona}  •  📞 ${hotelAtual.telefone}`;
    document.getElementById("resumoQuartoEscolhido").innerText = "Selecione um quarto acima para continuar";

    const quartosContainer = document.getElementById("listaQuartosContainer");
    quartosContainer.innerHTML = hotelAtual.quartos.map((q, index) => `
        <div class="cartao-quarto" onclick="escolherQuarto(${index}, this)" style="border: 2px solid #e0e6ed; border-radius: 10px; padding: 10px; display: flex; gap: 12px; cursor: pointer; align-items: center; background: #fff; transition: 0.2s;">
            <img src="${q.img}" onerror="this.onerror=null;this.src='${q.fallback}';" alt="${q.tipo}" style="width: 95px; height: 80px; object-fit: cover; border-radius: 8px;">
            <div style="flex: 1;">
                <h5 style="margin: 0 0 4px 0; font-size: 15px; color: #111;">${q.tipo}</h5>
                <p style="margin: 0 0 6px 0; font-size: 12px; color: #555; line-height: 1.3;">${q.desc}</p>
                <span style="font-weight: bold; color: #008751; font-size: 14px;">${q.preco.toLocaleString()} XOF <small style="color:#666; font-weight:normal;">/ noite</small></span>
            </div>
        </div>
    `).join("");
}

function escolherQuarto(index, elemento) {
    quartoAtual = hotelAtual.quartos[index];
    document.querySelectorAll(".cartao-quarto").forEach(el => el.style.borderColor = "#e0e6ed");
    elemento.style.borderColor = "#006ce4";
    atualizarTotalHotel();
}

function atualizarTotalHotel() {
    if (!quartoAtual) return;
    const inputNoites = document.getElementById("numNoites");
    const noites = inputNoites ? (parseInt(inputNoites.value) || 1) : 1;
    const total = quartoAtual.preco * noites;
    document.getElementById("resumoQuartoEscolhido").innerText = `${quartoAtual.tipo} (${noites} noite(s)) — Total: ${total.toLocaleString()} XOF`;
}

function voltarListaHoteis() {
    const detalhes = document.getElementById("detalhesHotelContainer");
    const btnVoltar = document.getElementById("btnVoltarHoteis");
    const lista = document.getElementById("listaHoteisContainer");
    if (detalhes) detalhes.style.display = "none";
    if (btnVoltar) btnVoltar.style.display = "none";
    if (lista) lista.style.display = "flex";
}

function calcularTotalReserva() {
    const checkinInput = document.getElementById("checkin");
    const checkoutInput = document.getElementById("checkout");
    const totalNoitesSpan = document.getElementById("total-noites");
    const valorTotalSpan = document.getElementById("valor-total");

    if (!checkinInput || !checkinInput.value) return;

    // Impede selecionar data de saída igual ou anterior à entrada
    const dataEntrada = new Date(checkinInput.value);
    const dataMinimaSaida = new Date(dataEntrada);
    dataMinimaSaida.setDate(dataMinimaSaida.getDate() + 1);
    if (checkoutInput) {
        checkoutInput.min = dataMinimaSaida.toISOString().split("T")[0];
    }

    if (checkinInput.value && checkoutInput && checkoutInput.value && quartoAtual) {
        const dataSaida = new Date(checkoutInput.value);
        const diferencaTempo = dataSaida - dataEntrada;
        const noites = Math.ceil(diferencaTempo / (1000 * 60 * 60 * 24));

        if (noites > 0) {
            const total = noites * quartoAtual.preco;
            if (totalNoitesSpan) totalNoitesSpan.textContent = `${noites} ${noites === 1 ? 'noite' : 'noites'}`;
            if (valorTotalSpan) valorTotalSpan.textContent = `${total.toLocaleString()} XOF`;
        } else {
            if (totalNoitesSpan) totalNoitesSpan.textContent = "Data inválida";
            if (valorTotalSpan) valorTotalSpan.textContent = "0 XOF";
        }
    }
}

function finalizarReservaHotel() {
    if (!quartoAtual) {
        alert("Por favor, clique num quarto para o selecionar antes de reservar.");
        return;
    }

    const checkin = document.getElementById("checkin")?.value;
    const checkout = document.getElementById("checkout")?.value;

    if (!checkin || !checkout) {
        alert("Por favor, selecione as datas de Check-in e Check-out.");
        return;
    }

    const dataEntrada = new Date(checkin);
    const dataSaida = new Date(checkout);
    const noites = Math.ceil((dataSaida - dataEntrada) / (1000 * 60 * 60 * 24));

    if (noites <= 0) {
        alert("A data de saída (Check-out) deve ser posterior à data de entrada.");
        return;
    }

    const adultos = document.getElementById("adultos")?.value || "1";
    const criancas = document.getElementById("criancas")?.value || "0";
    const total = quartoAtual.preco * noites;
    const metodo = document.getElementById("pagamentoHotelMetodo")?.value || "Mobile Money";

    alert(`✅ Reserva confirmada no ${hotelAtual.nome}!\nQuarto: ${quartoAtual.tipo}\nCheck-in: ${checkin} | Check-out: ${checkout} (${noites} noites)\nHóspedes: ${adultos} Adulto(s), ${criancas} Criança(s)\nTotal: ${total.toLocaleString()} XOF (${metodo})`);
    
    voltarListaHoteis();
    fecharModalHoteis();
}
// ==========================================
// 4. MAPA DE BISSAU E CARTÃO ROTA GB EXPRESS
// ==========================================
document.addEventListener("DOMContentLoaded", function() {
    // 1. Atualiza tarifas de táxi
    updatePrice();
    const selectRoute = document.getElementById("routeSelect") || document.getElementById("rotaSelect");
    if (selectRoute) {
        selectRoute.addEventListener("change", updatePrice);
    }

    // 2. Inicializa o Mapa Leaflet sem ficar cinzento
    if (document.getElementById("map")) {
        mapa = L.map('map', {
            center: centroBissau,
            zoom: 15,
            zoomControl: false
        });

        L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
            attribution: '© OpenStreetMap'
        }).addTo(mapa);

        // Cartão flutuante idêntico à imagem de referência
        const rotaIcon = L.divIcon({
            className: 'rota-gb-marker',
            html: '<div style="background: white; padding: 8px 14px; border-radius: 14px; box-shadow: 0 4px 12px rgba(0,0,0,0.25); font-weight: bold; font-size: 13px; display: flex; align-items: center; gap: 8px; white-space: nowrap; border: 1px solid #eee;">🚗 <div style="line-height: 1.2;">ROTA GB<br><span style="font-weight: normal; font-size: 12px;">Express</span></div></div>',
            iconSize: [140, 45],
            iconAnchor: [70, 22]
        });

        L.marker(centroBissau, { icon: rotaIcon }).addTo(mapa);

        // Força o redesenho dos tiles do mapa
        setTimeout(() => {
            if (mapa) mapa.invalidateSize();
        }, 300);
    }

    // 3. Botão de confirmar localização
    const botaoConfirmar = document.querySelector("button[onclick*='confirmarLocalizacao']") || document.querySelector("button");
    if (botaoConfirmar) {
        botaoConfirmar.removeAttribute("onclick");
        botaoConfirmar.addEventListener("click", async function(event) {
            if (event) event.preventDefault();
            if (!mapa) {
                alert("O mapa ainda está a carregar.");
                return;
            }
            const centroAtual = mapa.getCenter();
            const lat = centroAtual.lat.toFixed(5);
            const lng = centroAtual.lng.toFixed(5);
            let preco = await consultarPrecoOficial("Cidade", "Aeroporto");
            if (preco) {
                alert(`Destino confirmado! (${lat}, ${lng})\nPreço Oficial DGVTT: ${preco} XOF`);
            } else {
                alert(`Localização registada com sucesso: ${lat}, ${lng}`);
            }
        });
    }

    // 4. Renderiza os hotéis inicialmente
    renderizarHoteis();
});
(function () {
  const EMAILJS_CONFIG = {
    enabled: false,
    publicKey: "SUA_PUBLIC_KEY_AQUI",
    serviceId: "SEU_SERVICE_ID_AQUI",
    templateId: "SEU_TEMPLATE_ID_AQUI"
  };

  let pesquisaRealizada = false;

  function carregarEmailJSSDK(callback) {
    if (!EMAILJS_CONFIG.enabled) return callback(false);
    if (window.emailjs) return callback(true);

    const existente = document.getElementById("emailjs-sdk-script");
    if (existente) {
      existente.addEventListener("load", () => callback(Boolean(window.emailjs)));
      return;
    }

    const script = document.createElement("script");
    script.id = "emailjs-sdk-script";
    script.src = "https://cdn.jsdelivr.net/npm/@emailjs/browser@4/dist/email.min.js";
    script.onload = () => {
      try {
        if (window.emailjs && EMAILJS_CONFIG.publicKey) {
          window.emailjs.init({ publicKey: EMAILJS_CONFIG.publicKey });
        }
        callback(Boolean(window.emailjs));
      } catch (e) {
        callback(false);
      }
    };
    script.onerror = () => callback(false);
    document.head.appendChild(script);
  }

  function calcularValorLocalTexto(texto) {
    const limpo = (texto || "").trim().toLowerCase();
    if (!limpo) return 290000;

    if (/bissau|oxb|dakar|senegal|banjul|gambia|conakry|guine|guiné|praia|cabo verde|abidjan|lome|lomé|accra|lagos|nigeria|nigéria|bamako|mali/.test(limpo)) {
      return 110000;
    }
    if (/casablanca|marrocos|tunes|tunisia|tunísia|argel|argelia|argélia|cairo|egito/.test(limpo)) {
      return 185000;
    }
    if (/lisboa|porto|portugal|madrid|barcelona|espanha|paris|franca|frança|londres|uk|reino unido|bruxelas|amsterdao|amsterdão|roma|italia|itália|berlim|alemanha/.test(limpo)) {
      return 295000;
    }
    if (/brasil|sao paulo|são paulo|rio|estados unidos|eua|miami|nova iorque|new york|toronto|canada|canadá/.test(limpo)) {
      return 390000;
    }

    let hash = 0;
    for (let i = 0; i < limpo.length; i++) {
      hash = (hash * 31 + limpo.charCodeAt(i)) % 100000;
    }
    return 150000 + ((hash % 160) * 1000);
  }

  function calcularBasePorRota(origemTexto, destinoTexto) {
    const orig = (origemTexto || "Bissau (OXB)").trim().toLowerCase();
    const dest = (destinoTexto || "Lisboa").trim().toLowerCase();

    // Se for a mesma cidade/país, tarifa regional/curta base
    if (orig === dest) return 115000;

    // Rota direta Bissau <-> Dakar
    const envolveBissau = /bissau|oxb/.test(orig) || /bissau|oxb/.test(dest);
    const envolveDakar = /dakar|senegal/.test(orig) || /dakar|senegal/.test(dest);
    if (envolveBissau && envolveDakar) return 105000;

    const vOrig = calcularValorLocalTexto(orig);
    const vDest = calcularValorLocalTexto(dest);

    // Combina origem e destino para que qualquer sentido (ex: Lisboa -> Bissau ou Dakar -> Lisboa) tenha tarifa coerente
    const base = Math.round(((vOrig * 0.35 + vDest * 0.85)) / 1000) * 1000;
    return Math.max(95000, base);
  }

  function calcularPrecoParaData(baseRota, dataObj, multiplicadorViagem, passageiros, fatorCompanhia, fatorClasse) {
    const hoje = new Date();
    hoje.setHours(0, 0, 0, 0);

    const alvo = new Date(dataObj.getFullYear(), dataObj.getMonth(), dataObj.getDate());
    const diffDias = Math.round((alvo - hoje) / (1000 * 60 * 60 * 24));
    const diaSemana = alvo.getDay();

    let fatorAntecedencia = 1.0;
    if (diffDias <= 1) fatorAntecedencia = 1.14;
    else if (diffDias <= 3) fatorAntecedencia = 1.08;
    else if (diffDias <= 7) fatorAntecedencia = 1.04;
    else if (diffDias >= 21) fatorAntecedencia = 0.90;
    else if (diffDias >= 14) fatorAntecedencia = 0.95;

    const fatoresDiaSemana = [1.05, 0.96, 0.93, 0.94, 0.98, 1.06, 1.03];
    const fatorSemana = fatoresDiaSemana[diaSemana] || 1.0;
    const fatorDia = 0.97 + ((alvo.getDate() % 5) * 0.012);

    const bruto = baseRota * fatorAntecedencia * fatorSemana * fatorDia * multiplicadorViagem * passageiros * fatorCompanhia * fatorClasse;
    return Math.round(bruto / 1000) * 1000;
  }

  function formatarDataISO(dataObj) {
    const y = dataObj.getFullYear();
    const m = String(dataObj.getMonth() + 1).padStart(2, "0");
    const d = String(dataObj.getDate()).padStart(2, "0");
    return `${y}-${m}-${d}`;
  }

  function formatarDataCurta(dataObj) {
    return dataObj.toLocaleDateString("pt-PT", { weekday: "short", day: "2-digit", month: "2-digit" });
  }

  function encontrarCampoOrigem(destinoInput) {
    const modal = document.getElementById("voosModal");
    if (!modal) return null;

    const porId = document.getElementById("vooOrigemInput") || document.getElementById("origemVoo") || document.getElementById("vooOrigem");
    if (porId) return porId;

    const inputs = Array.from(modal.querySelectorAll('input[type="text"], input:not([type])'));
    for (const inp of inputs) {
      if (inp === destinoInput) continue;
      const val = (inp.value || inp.placeholder || "").toLowerCase();
      if (val.includes("bissau") || val.includes("oxb") || val.includes("origem")) {
        return inp;
      }
    }
    return null;
  }

  function habilitarOrigemLivre() {
    const destinoInput = document.getElementById("vooDestinoInput");
    if (!destinoInput) return;

    const origemInput = encontrarCampoOrigem(destinoInput);
    if (origemInput) {
      origemInput.id = origemInput.id || "vooOrigemInput";
      origemInput.readOnly = false;
      origemInput.disabled = false;
      origemInput.style.backgroundColor = "#ffffff";
      origemInput.style.cursor = "text";
      origemInput.placeholder = "Origem (Ex: Bissau (OXB), Lisboa, Dakar...)";
      if (!origemInput.value || origemInput.value.trim() === "") {
        origemInput.value = "Bissau (OXB)";
      }
    }

    if (!document.getElementById("btnInverterRotaAuto") && destinoInput.parentNode) {
      const btnSwap = document.createElement("button");
      btnSwap.id = "btnInverterRotaAuto";
      btnSwap.type = "button";
      btnSwap.textContent = "⇄ Inverter Origem e Destino";
      btnSwap.style.cssText = `
        width: 100%;
        margin: 4px 0 6px;
        padding: 7px 10px;
        border: 1px solid #cbd5e1;
        border-radius: 8px;
        background: #f1f5f9;
        color: #0f172a;
        font-weight: 600;
        font-size: 11px;
        cursor: pointer;
      `;
      destinoInput.parentNode.insertBefore(btnSwap, destinoInput);

      btnSwap.addEventListener("click", () => {
        const origEl = encontrarCampoOrigem(destinoInput);
        if (!origEl) return;
        const atualOrig = (origEl.value || "Bissau (OXB)").trim();
        const atualDest = (destinoInput.value || "").trim();
        origEl.value = atualDest || "Lisboa";
        destinoInput.value = atualOrig || "Bissau (OXB)";
        if (pesquisaRealizada) {
          window.atualizarMotorVoosAutomatico();
        }
      });
    }
  }

  function limparPrecoFixoCabecalho() {
    const captionEl = document.getElementById("voosCaption");
    const phoneEl = document.getElementById("voosPhone");
    const lista = (typeof voosDatasets !== "undefined" && Array.isArray(voosDatasets)) ? voosDatasets : [];
    const idx = (typeof currentVooIndex === "number") ? currentVooIndex : 0;
    const itemAtual = lista[idx] || {
      text: "Atlantic",
      phone: "Guichê Atlantic Bissau: +245 955 700 800"
    };

    const companhia = (itemAtual.text.split("(")[0] || "Companhia Aérea").trim();
    if (captionEl) {
      captionEl.textContent = `${companhia} • Voos Internacionais & Regionais`;
    }
    if (phoneEl && itemAtual.phone) {
      phoneEl.textContent = itemAtual.phone;
    }
  }

  function gerarCodigoReserva() {
    const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
    let codigo = "FLT";
    for (let i = 0; i < 5; i++) {
      codigo += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return codigo;
  }

  function obterMetodoPagamentoAtual() {
    const modal = document.getElementById("voosModal");
    if (!modal) return "Mobile Money (Orange / Telecel)";
    const selects = modal.querySelectorAll("select");
    for (const sel of selects) {
      if (sel.id !== "classeCabineBooking" && sel.id !== "vooTipo" && sel.id !== "vooPassageiros") {
        return sel.value || "Mobile Money (Orange / Telecel)";
      }
    }
    return "Mobile Money (Orange / Telecel)";
  }

  function lerDadosPassageiro() {
    const nome = (document.getElementById("passNomeCompleto")?.value || "").trim();
    const email = (document.getElementById("passEmailBilhete")?.value || "").trim();
    const telefone = (document.getElementById("passTelefoneContacto")?.value || "").trim();
    return { nome, email, telefone };
  }

  async function emitirBilheteEEnviarEmail(passageiro, voo, statusTargetEl) {
    const pnr = gerarCodigoReserva();
    const valorFormatado = `${Number(voo.precoXOF || 0).toLocaleString("pt-PT")} XOF`;
    const metodoPagamento = obterMetodoPagamentoAtual();

    const statusEmailTexto = EMAILJS_CONFIG.enabled
      ? "A enviar e-mail automático..."
      : "Pronto para envio por e-mail (configure EmailJS para envio 100% automático).";

    const areaBilhete = renderizarBilheteEletronico({
      pnr,
      passageiro,
      voo,
      valorFormatado,
      metodoPagamento,
      statusEmailTexto
    });

    const alvoStatus = statusTargetEl || areaBilhete?.querySelector("#statusEnvioEmailAuto");

    if (EMAILJS_CONFIG.enabled && EMAILJS_CONFIG.publicKey && EMAILJS_CONFIG.serviceId && EMAILJS_CONFIG.templateId) {
      carregarEmailJSSDK(async (ok) => {
        if (!ok || !window.emailjs) {
          if (alvoStatus) {
            alvoStatus.textContent = "Não foi possível carregar o serviço de e-mail automático. Use o botão de e-mail abaixo.";
          }
          return;
        }
        try {
          await window.emailjs.send(EMAILJS_CONFIG.serviceId, EMAILJS_CONFIG.templateId, {
            to_email: passageiro.email,
            passenger_name: passageiro.nome,
            passenger_phone: passageiro.telefone,
            pnr_code: pnr,
            airline: voo.companhia,
            origin: voo.origem,
            destination: voo.destino,
            route: `${voo.origem} -> ${voo.destino}`,
            trip_type: voo.tipo,
            departure_date: voo.dataTexto,
            passengers_count: voo.passageiros,
            total_price: valorFormatado,
            payment_method: metodoPagamento
          });
          if (alvoStatus) {
            alvoStatus.style.color = "#007a33";
            alvoStatus.textContent = `✅ Bilhete eletrónico enviado automaticamente para ${passageiro.email}!`;
          }
        } catch (err) {
          if (alvoStatus) {
            alvoStatus.style.color = "#b45309";
            alvoStatus.textContent = "Aviso no envio automático. Pode enviar usando o botão 'Enviar por E-mail' abaixo.";
          }
        }
      });
    }
  }

  function renderizarBilheteEletronico({ pnr, passageiro, voo, valorFormatado, metodoPagamento, statusEmailTexto }) {
    const modal = document.getElementById("voosModal");
    if (!modal) return null;

    let areaBilhete = document.getElementById("bilheteEletronicoGerado");
    if (!areaBilhete) {
      areaBilhete = document.createElement("div");
      areaBilhete.id = "bilheteEletronicoGerado";
      areaBilhete.style.cssText = `
        margin-top: 12px;
        padding: 14px;
        border-radius: 12px;
        border: 2px dashed #006ce4;
        background: #ffffff;
        color: #111;
        font-size: 12px;
      `;
      modal.appendChild(areaBilhete);
    }

    const assunto = encodeURIComponent(`Bilhete Eletrónico (${pnr}) - ${voo.origem} -> ${voo.destino}`);
    const corpo = encodeURIComponent(
`BILHETE ELETRÓNICO (E-TICKET)
Código de Reserva: ${pnr}
Passageiro: ${passageiro.nome}
Telefone: ${passageiro.telefone}
E-mail: ${passageiro.email}

Companhia: ${voo.companhia}
Rota: ${voo.origem} -> ${voo.destino}
Tipo de Viagem: ${voo.tipo}
Data de Ida: ${voo.dataTexto}
Passageiros: ${voo.passageiros}
Pagamento: ${metodoPagamento}
Total: ${valorFormatado}`
    );

    areaBilhete.innerHTML = `
      <div style="display:flex; justify-content:space-between; align-items:center; border-bottom:1px solid #e5e7eb; padding-bottom:8px; margin-bottom:10px;">
        <div>
          <div style="font-size:11px; color:#006ce4; font-weight:bold;">BILHETE ELETRÓNICO EMITIDO</div>
          <div style="font-size:15px; font-weight:bold;">Reserva: ${pnr}</div>
        </div>
        <span style="background:#e6f7ed; color:#007a33; padding:4px 8px; border-radius:999px; font-size:10px; font-weight:bold;">E-TICKET</span>
      </div>

      <div style="line-height:1.6; margin-bottom:10px;">
        <div><strong>Passageiro:</strong> ${passageiro.nome}</div>
        <div><strong>E-mail:</strong> ${passageiro.email}</div>
        <div><strong>Contacto:</strong> ${passageiro.telefone}</div>
        <div><strong>Companhia:</strong> ${voo.companhia}</div>
        <div><strong>Rota:</strong> ${voo.origem} → ${voo.destino} (${voo.tipo})</div>
        <div><strong>Data de Ida:</strong> ${voo.dataTexto} | <strong>Passageiros:</strong> ${voo.passageiros}</div>
        <div><strong>Pagamento:</strong> ${metodoPagamento}</div>
        <div style="margin-top:4px; font-size:13px; color:#007a33;"><strong>Valor:</strong> ${valorFormatado}</div>
      </div>

      <div id="statusEnvioEmailAuto" style="margin-bottom:10px; font-size:11px; font-weight:600; color:#334155;">
        ${statusEmailTexto}
      </div>

      <div style="display:flex; flex-wrap:wrap; gap:8px;">
        <a href="mailto:${encodeURIComponent(passageiro.email)}?subject=${assunto}&body=${corpo}" style="
          flex:1 1 45%;
          text-align:center;
          text-decoration:none;
          padding:9px 10px;
          border-radius:8px;
          background:#006ce4;
          color:#fff;
          font-weight:bold;
          font-size:11px;
        ">✉️ Enviar por E-mail</a>

        <button type="button" id="btnImprimirBilheteAuto" style="
          flex:1 1 45%;
          padding:9px 10px;
          border-radius:8px;
          border:1px solid #006ce4;
          background:#eef5ff;
          color:#006ce4;
          font-weight:bold;
          font-size:11px;
          cursor:pointer;
        ">🖨️ Imprimir / Guardar PDF</button>
      </div>
    `;

    areaBilhete.scrollIntoView({ behavior: "smooth", block: "nearest" });

    document.getElementById("btnImprimirBilheteAuto")?.addEventListener("click", () => {
      const janela = window.open("", "_blank", "width=600,height=700");
      if (!janela) return;
      janela.document.write(`
        <html>
          <head><title>Bilhete Eletrónico - ${pnr}</title></head>
          <body style="font-family:Arial,sans-serif; padding:24px; color:#111;">
            <h2>Bilhete Eletrónico (E-Ticket)</h2>
            <p><strong>Código de Reserva:</strong> ${pnr}</p>
            <hr>
            <p><strong>Passageiro:</strong> ${passageiro.nome}</p>
            <p><strong>E-mail:</strong> ${passageiro.email}</p>
            <p><strong>Contacto:</strong> ${passageiro.telefone}</p>
            <p><strong>Companhia:</strong> ${voo.companhia}</p>
            <p><strong>Rota:</strong> ${voo.origem} → ${voo.destino} (${voo.tipo})</p>
            <p><strong>Data de Ida:</strong> ${voo.dataTexto}</p>
            <p><strong>Passageiros:</strong> ${voo.passageiros}</p>
            <p><strong>Pagamento:</strong> ${metodoPagamento}</p>
            <p><strong>Total:</strong> ${valorFormatado}</p>
            <script>window.onload = function(){ window.print(); };<\/script>
          </body>
        </html>
      `);
      janela.document.close();
    });

    return areaBilhete;
  }

  function garantirFormularioPassageiro(vooAtual) {
    const painelDias = document.getElementById("voosDiasPrecosAuto");
    if (!painelDias || painelDias.style.display === "none") return;

    if (!document.getElementById("btnAvancarDadosPassageiro")) {
      const btnAvancar = document.createElement("button");
      btnAvancar.id = "btnAvancarDadosPassageiro";
      btnAvancar.type = "button";
      btnAvancar.textContent = "Avançar para Dados do Passageiro →";
      btnAvancar.style.cssText = `
        width: 100%;
        margin-top: 8px;
        padding: 10px;
        border: none;
        border-radius: 8px;
        background: #007a33;
        color: #fff;
        font-weight: bold;
        font-size: 12px;
        cursor: pointer;
      `;
      painelDias.appendChild(btnAvancar);

      btnAvancar.addEventListener("click", () => {
        let formBox = document.getElementById("formDadosPassageiroVoo");
        if (!formBox) {
          formBox = document.createElement("div");
          formBox.id = "formDadosPassageiroVoo";
          formBox.style.cssText = `
            margin-top: 10px;
            padding: 12px;
            border-radius: 10px;
            background: #f8fafc;
            border: 1px solid #cbd5e1;
          `;
          painelDias.parentNode.insertBefore(formBox, painelDias.nextSibling);
        }

        const estado = window.__ultimoEstadoVoo || vooAtual;
        formBox.style.display = "block";
        formBox.innerHTML = `
          <div style="font-size:12px; font-weight:bold; margin-bottom:8px; color:#0f172a;">
            Dados do Passageiro (${estado.origem} → ${estado.destino}) — ${estado.dataTexto} (${Number(estado.precoXOF || 0).toLocaleString("pt-PT")} XOF)
          </div>

          <div style="margin-bottom:8px;">
            <label style="display:block; font-size:11px; font-weight:600; margin-bottom:3px;">Nome completo</label>
            <input id="passNomeCompleto" type="text" placeholder="Ex: Mamadu Baldé" style="width:100%; padding:8px; border:1px solid #cbd5e1; border-radius:8px; font-size:12px;">
          </div>

          <div style="margin-bottom:8px;">
            <label style="display:block; font-size:11px; font-weight:600; margin-bottom:3px;">E-mail para receber o bilhete eletrónico</label>
            <input id="passEmailBilhete" type="email" placeholder="Ex: cliente@email.com" style="width:100%; padding:8px; border:1px solid #cbd5e1; border-radius:8px; font-size:12px;">
          </div>

          <div style="margin-bottom:10px;">
            <label style="display:block; font-size:11px; font-weight:600; margin-bottom:3px;">Contacto / Telefone</label>
            <input id="passTelefoneContacto" type="tel" placeholder="Ex: +245 955 000 000" style="width:100%; padding:8px; border:1px solid #cbd5e1; border-radius:8px; font-size:12px;">
          </div>

          <button id="btnEmitirBilheteEletronico" type="button" style="
            width:100%;
            padding:10px;
            border:none;
            border-radius:8px;
            background:#006ce4;
            color:#fff;
            font-weight:bold;
            font-size:12px;
            cursor:pointer;
          ">🎫 Emitir e Enviar Bilhete Eletrónico</button>
        `;

        formBox.scrollIntoView({ behavior: "smooth", block: "nearest" });

        document.getElementById("btnEmitirBilheteEletronico")?.addEventListener("click", () => {
          const passageiro = lerDadosPassageiro();
          if (!passageiro.nome || !passageiro.email || !passageiro.telefone) {
            alert("Preencha o nome completo, o e-mail e o contacto para emitir o bilhete eletrónico.");
            return;
          }
          emitirBilheteEEnviarEmail(passageiro, window.__ultimoEstadoVoo || estado);
        });
      });
    }
  }

  function ligarBotaoConfirmarEPagar() {
    const modal = document.getElementById("voosModal");
    if (!modal || modal.dataset.checkoutLigado === "1") return;
    modal.dataset.checkoutLigado = "1";

    modal.addEventListener("click", (e) => {
      const btn = e.target.closest("button");
      if (!btn) return;
      const textoBtn = (btn.textContent || "").toLowerCase();
      if (textoBtn.includes("confirmar") && textoBtn.includes("pagar")) {
        const passageiro = lerDadosPassageiro();
        const estado = window.__ultimoEstadoVoo;
        if (estado && passageiro.nome && passageiro.email && passageiro.telefone) {
          setTimeout(() => {
            emitirBilheteEEnviarEmail(passageiro, estado);
          }, 50);
        }
      }
    });
  }

  function garantirBarraBookingEBotao() {
    const destinoInput = document.getElementById("vooDestinoInput");
    const tipoEl = document.getElementById("vooTipo");
    const voltaEl = document.getElementById("dataVolta");
    const idaEl = document.getElementById("dataIda");
    if (!destinoInput) return;

    habilitarOrigemLivre();
    ligarBotaoConfirmarEPagar();

    const containerDatas = idaEl ? idaEl.closest("div")?.parentElement : null;
    if (containerDatas && !document.getElementById("barraOpcoesVooBooking")) {
      const barra = document.createElement("div");
      barra.id = "barraOpcoesVooBooking";
      barra.style.cssText = `
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
        margin: 8px 0;
        padding: 8px 10px;
        border-radius: 10px;
        border: 1.5px solid #febb02;
        background: #ffffff;
        font-size: 12px;
        color: #1a1a1a;
      `;
      barra.innerHTML = `
        <div style="display:flex; align-items:center; gap:12px;">
          <label style="display:flex; align-items:center; gap:5px; cursor:pointer; font-weight:600;">
            <input type="radio" name="tipoViagemBooking" value="Ida e Volta" checked style="accent-color:#006ce4; width:15px; height:15px;">
            Ida e Volta
          </label>
          <label style="display:flex; align-items:center; gap:5px; cursor:pointer; font-weight:600;">
            <input type="radio" name="tipoViagemBooking" value="Só Ida" style="accent-color:#006ce4; width:15px; height:15px;">
            Só Ida
          </label>
        </div>
        <select id="classeCabineBooking" style="border:none; background:transparent; font-size:12px; font-weight:600; color:#1a1a1a; cursor:pointer; outline:none;">
          <option value="economica">Classe: Económica</option>
          <option value="executiva">Classe: Executiva</option>
        </select>
      `;
      containerDatas.parentNode.insertBefore(barra, containerDatas);

      barra.querySelectorAll('input[name="tipoViagemBooking"]').forEach((radio) => {
        radio.addEventListener("change", () => {
          if (tipoEl) {
            const alvo = radio.value.toLowerCase();
            for (let i = 0; i < tipoEl.options.length; i++) {
              const txt = tipoEl.options[i].text.toLowerCase();
              if ((alvo.includes("só") && (txt.includes("só") || txt.includes("so"))) ||
                  (!alvo.includes("só") && txt.includes("volta"))) {
                tipoEl.selectedIndex = i;
                break;
              }
            }
          }
          window.atualizarMotorVoosAutomatico();
        });
      });

      document.getElementById("classeCabineBooking")?.addEventListener("change", () => {
        window.atualizarMotorVoosAutomatico();
      });
    }

    const radioSelecionado = document.querySelector('input[name="tipoViagemBooking"]:checked');
    const valorTipoAtual = (radioSelecionado ? radioSelecionado.value : (tipoEl?.value || "Ida e Volta")).toLowerCase();
    const finalIsSoIda = valorTipoAtual.includes("só") || valorTipoAtual.includes("so");

    if (voltaEl) {
      voltaEl.disabled = finalIsSoIda;
      voltaEl.style.opacity = finalIsSoIda ? "0.4" : "1";
      voltaEl.style.backgroundColor = finalIsSoIda ? "#f0f2f5" : "";
      if (finalIsSoIda) voltaEl.value = "";
    }

    if (!document.getElementById("btnPesquisarVoosAuto")) {
      const btn = document.createElement("button");
      btn.id = "btnPesquisarVoosAuto";
      btn.type = "button";
      btn.textContent = "🔍 Pesquisar Voos & Datas";
      btn.style.cssText = `
        width: 100%;
        margin: 8px 0 10px;
        padding: 11px;
        border: none;
        border-radius: 10px;
        background: #006ce4;
        color: #ffffff;
        font-weight: bold;
        font-size: 13px;
        cursor: pointer;
      `;
      destinoInput.parentNode.insertBefore(btn, destinoInput.nextSibling);

      btn.addEventListener("click", () => {
        const destVal = (destinoInput.value || "").trim();
        if (!destVal) {
          alert("Por favor, digite o país ou cidade de destino (Ex: Lisboa, Dakar, Bissau, Brasil...).");
          destinoInput.focus();
          return;
        }
        pesquisaRealizada = true;
        window.atualizarMotorVoosAutomatico();
      });
    }
  }

  window.atualizarMotorVoosAutomatico = function () {
    limparPrecoFixoCabecalho();
    garantirBarraBookingEBotao();

    const destinoEl = document.getElementById("vooDestinoInput");
    const origemEl = encontrarCampoOrigem(destinoEl);
    const idaEl = document.getElementById("dataIda");
    const tipoEl = document.getElementById("vooTipo");
    const passEl = document.getElementById("vooPassageiros");
    const classeEl = document.getElementById("classeCabineBooking");
    const btnPesquisar = document.getElementById("btnPesquisarVoosAuto");

    let painelDias = document.getElementById("voosDiasPrecosAuto");

    if (!pesquisaRealizada) {
      if (painelDias) painelDias.style.display = "none";
      return;
    }

    const origemLabel = (origemEl?.value || "").trim() || "Bissau (OXB)";
    const destinoLabel = (destinoEl?.value || "").trim();
    if (!destinoLabel) {
      if (painelDias) painelDias.style.display = "none";
      return;
    }

    const lista = (typeof voosDatasets !== "undefined" && Array.isArray(voosDatasets)) ? voosDatasets : [];
    const idx = (typeof currentVooIndex === "number") ? currentVooIndex : 0;
    const itemAtual = lista[idx] || { text: "Atlantic" };
    const companhia = (itemAtual.text.split("(")[0] || "Voo").trim();

    let fatorCompanhia = 1.0;
    const compLower = companhia.toLowerCase();
    if (compLower.includes("tap")) fatorCompanhia = 1.04;
    else if (compLower.includes("royal")) fatorCompanhia = 0.96;
    else if (compLower.includes("asky")) fatorCompanhia = 0.90;

    let passageiros = 1;
    const matchPass = (passEl?.value || "").match(/(\d+)/);
    if (matchPass) {
      passageiros = Math.max(1, parseInt(matchPass[1], 10));
    }

    const radioSel = document.querySelector('input[name="tipoViagemBooking"]:checked');
    const tipoTexto = (radioSel ? radioSel.value : (tipoEl?.value || "Ida e Volta")).toLowerCase();
    const isSoIda = tipoTexto.includes("só") || tipoTexto.includes("so");
    const tipoLabel = isSoIda ? "Só Ida" : "Ida e Volta";
    const multiplicadorViagem = isSoIda ? 1.0 : 1.65;
    const fatorClasse = (classeEl && classeEl.value === "executiva") ? 1.45 : 1.0;

    const baseRota = calcularBasePorRota(origemLabel, destinoLabel);
    const dataBase = (idaEl && idaEl.value)
      ? new Date(idaEl.value + "T00:00:00")
      : new Date();

    const precoAtual = calcularPrecoParaData(baseRota, dataBase, multiplicadorViagem, passageiros, fatorCompanhia, fatorClasse);
    window.precoVooCalculado = precoAtual;
    window.__ultimoEstadoVoo = {
      dataISO: formatarDataISO(dataBase),
      dataTexto: dataBase.toLocaleDateString("pt-PT", { weekday: "short", day: "2-digit", month: "2-digit", year: "numeric" }),
      precoXOF: precoAtual,
      tipo: tipoLabel,
      passageiros,
      origem: origemLabel,
      destino: destinoLabel,
      companhia
    };

    if (!painelDias && btnPesquisar) {
      painelDias = document.createElement("div");
      painelDias.id = "voosDiasPrecosAuto";
      painelDias.style.cssText = "margin: 4px 0 10px; padding: 8px; border-radius: 10px; background: #f5f8fc; border: 1px solid #dce5f2;";
      btnPesquisar.parentNode.insertBefore(painelDias, btnPesquisar.nextSibling);
    }

    if (!painelDias) return;
    painelDias.style.display = "block";

    const offsets = [0, 1, 2, 3, 5, 7];
    const botoesHTML = offsets.map((offset) => {
      const d = new Date(dataBase.getFullYear(), dataBase.getMonth(), dataBase.getDate() + offset);
      const precoDia = calcularPrecoParaData(baseRota, d, multiplicadorViagem, passageiros, fatorCompanhia, fatorClasse);
      const iso = formatarDataISO(d);
      const ativa = idaEl && idaEl.value === iso;

      return `
        <button type="button" data-data-voo="${iso}" data-preco-voo="${precoDia}" style="
          flex: 1 1 30%;
          min-width: 92px;
          padding: 6px;
          border-radius: 8px;
          border: 1px solid ${ativa ? "#006ce4" : "#d0d7de"};
          background: ${ativa ? "#e6f0ff" : "#ffffff"};
          color: #111;
          font-size: 10px;
          cursor: pointer;
          text-align: center;
          line-height: 1.3;
        ">
          <div style="font-weight: bold;">${formatarDataCurta(d)}</div>
          <div style="color: #007a33; font-weight: bold;">${precoDia.toLocaleString("pt-PT")} XOF</div>
          <div style="color: #555; font-size: 9px;">${tipoLabel} • ${passageiros} Pass.</div>
        </button>
      `;
    }).join("");

    painelDias.innerHTML = `
      <div style="font-size: 11px; font-weight: bold; color: #1a1a1a; margin-bottom: 6px;">
        Resultados (${tipoLabel}) — ${origemLabel} → ${destinoLabel} (${companhia}):
      </div>
      <div style="display: flex; flex-wrap: wrap; gap: 6px;">
        ${botoesHTML}
      </div>
      <div style="margin-top: 6px; font-size: 11px; color: #006ce4; font-weight: bold; text-align: right;">
        Selecionado: ${precoAtual.toLocaleString("pt-PT")} XOF (${tipoLabel})
      </div>
    `;

    painelDias.querySelectorAll("button[data-data-voo]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const novaData = btn.getAttribute("data-data-voo");
        if (idaEl && novaData) {
          idaEl.value = novaData;
        }
        window.atualizarMotorVoosAutomatico();
      });
    });

    garantirFormularioPassageiro(window.__ultimoEstadoVoo);
  };

  ["change", "input", "click"].forEach((ev) => {
    document.addEventListener(ev, (e) => {
      if (e.target && e.target.closest && e.target.closest("#voosModal")) {
        setTimeout(() => {
          limparPrecoFixoCabecalho();
          garantirBarraBookingEBotao();
          if (pesquisaRealizada) {
            window.atualizarMotorVoosAutomatico();
          }
        }, 25);
      }
    });
  });

  document.addEventListener("DOMContentLoaded", () => {
    setTimeout(() => {
      limparPrecoFixoCabecalho();
      garantirBarraBookingEBotao();
    }, 150);
  });
})();
(function () {
  if (window.__superAppMobilidadeV8) return;
  window.__superAppMobilidadeV8 = true;

 const GRUPOS_ROTAS_DGVTT = [
  {
    grupo: "📍 Partidas: Centro da Cidade (Praça / Centro)",
    rotas: [
      { nome: "Cidade → Mercado de Bandim", baseXOF: 225 },
      { nome: "Cidade → Cristo Redentor", baseXOF: 250 },
      { nome: "Cidade → Belém / Missira", baseXOF: 325 },
      { nome: "Cidade → Bairro d'Ajuda 1º e 2º fase", baseXOF: 350 },
      { nome: "Cidade → Hospital 3 de Agosto", baseXOF: 375 },
      { nome: "Cidade → Bairro Internacional", baseXOF: 425 },
      { nome: "Cidade → Hotel Emb. América", baseXOF: 200 },
      { nome: "Cidade → Bairro Militar / Prédio Nino", baseXOF: 450 },
      { nome: "Cidade → Bairro Militar Feira", baseXOF: 450 },
      { nome: "Cidade → Bairro Militar Somec", baseXOF: 475 },
      { nome: "Cidade → B. Militar / Terminal TUB", baseXOF: 525 },
      { nome: "Cidade → Brá / Seminário", baseXOF: 550 },
      { nome: "Cidade → Paragem Central", baseXOF: 475 },
      { nome: "Cidade → Guimetal", baseXOF: 525 },
      { nome: "Cidade → São Paulo", baseXOF: 550 },
      { nome: "Cidade → Háfia / Cruzamento", baseXOF: 575 },
      { nome: "Cidade → Paragem Manjaco", baseXOF: 650 },
      { nome: "Cidade → Rotunda do Aeroporto", baseXOF: 675 },
      { nome: "Cidade → Aeroporto", baseXOF: 700 },
      { nome: "Cidade → Base Aérea / PRAKLAS", baseXOF: 750 },
      { nome: "Cidade → Bissalanca Poilão", baseXOF: 800 },
      { nome: "Cidade → Enterramento", baseXOF: 200 },
      { nome: "Cidade → STENACKS / Safim", baseXOF: 950 },
      { nome: "Cidade → ENA (CENFA)", baseXOF: 650 },
      { nome: "Cidade → Bairro Cupul", baseXOF: 575 },
      { nome: "Cidade → Av. Brasil", baseXOF: 700 },
      { nome: "Cidade → Paulo Barros", baseXOF: 775 },
      { nome: "Cidade → Caracol", baseXOF: 175 },
      { nome: "Cidade → Padaria Nhonho", baseXOF: 250 },
      { nome: "Cidade → Zona 7", baseXOF: 275 },
      { nome: "Cidade → Bairro Plano", baseXOF: 325 },
      { nome: "Cidade → Bairro Ministro", baseXOF: 375 },
      { nome: "Cidade → Cuntum Madina", baseXOF: 375 },
      { nome: "Cidade → SHEL Quelelê", baseXOF: 425 },
      { nome: "Cidade → Sobrade", baseXOF: 475 },
      { nome: "Cidade → Quelelê (Entroncamento)", baseXOF: 500 },
      { nome: "Cidade → Ponta Neto", baseXOF: 525 },
      { nome: "Cidade → Bôr / Terminal TUB", baseXOF: 550 },
      { nome: "Cidade → Aldeia SOS", baseXOF: 575 },
      { nome: "Cidade → Cemitério de N'hala", baseXOF: 600 },
      { nome: "Cidade → Bairro Bissack (Ponte Cibe)", baseXOF: 275 },
      { nome: "Cidade → Bissack / Terminal TUB", baseXOF: 325 },
      { nome: "Cidade → Estado Major / QG", baseXOF: 275 },
      { nome: "Cidade → Igreja Católica de Antula", baseXOF: 450 },
      { nome: "Cidade → Pluba / Abílio Santos", baseXOF: 475 },
      { nome: "Cidade → Pefine", baseXOF: 650 },
      { nome: "Cidade → Estádio 24 de Setembro", baseXOF: 800 }
    ]
  },
  {
    grupo: "📍 Partidas: Mercado de Bandim",
    rotas: [
      { nome: "Mercado Bandim → SHEL / Palmeiras", baseXOF: 225 },
      { nome: "Mercado Bandim → Chapa de Bissau", baseXOF: 275 },
      { nome: "Mercado Bandim → Belém / Missira", baseXOF: 275 },
      { nome: "Mercado Bandim → Bairro d'Ajuda", baseXOF: 325 },
      { nome: "Mercado Bandim → Hospital 3 de Agosto", baseXOF: 350 },
      { nome: "Mercado Bandim → Bairro Internacional", baseXOF: 375 },
      { nome: "Mercado Bandim → Embaixada América", baseXOF: 425 },
      { nome: "Mercado Bandim → Bairro Militar Prédio Nino", baseXOF: 450 },
      { nome: "Mercado Bandim → Bairro Militar Mercado", baseXOF: 475 },
      { nome: "Mercado Bandim → Bairro Militar Somec", baseXOF: 525 },
      { nome: "Mercado Bandim → Bº Militar / Terminal TUB", baseXOF: 525 },
      { nome: "Mercado Bandim → Paragem Central", baseXOF: 550 },
      { nome: "Mercado Bandim → Enterramento", baseXOF: 450 },
      { nome: "Mercado Bandim → Seminário Brá", baseXOF: 400 },
      { nome: "Mercado Bandim → Aeroporto", baseXOF: 325 },
      { nome: "Mercado Bandim → Safim", baseXOF: 550 }
    ]
  },
  {
    grupo: "📍 Partidas: Santa Luzia",
    rotas: [
      { nome: "Santa Luzia → Sobrade", baseXOF: 375 },
      { nome: "Santa Luzia → C. Quelelê", baseXOF: 450 }
    ]
  },
  {
    grupo: "📍 Partidas: Caracol & C. Quelelê",
    rotas: [
      { nome: "Caracol → Belém / Missira", baseXOF: 250 },
      { nome: "Caracol → Bº d'Ajuda 1º e 2º Fase", baseXOF: 225 },
      { nome: "Caracol → Bº Internacional", baseXOF: 250 },
      { nome: "Caracol → Hoti Hotel / Embaixada", baseXOF: 350 },
      { nome: "Caracol → Bº Militar / SOMEC", baseXOF: 375 },
      { nome: "Caracol → Paragem Central", baseXOF: 375 },
      { nome: "Caracol → Cruzamento Háfia", baseXOF: 450 },
      { nome: "Caracol → Aeroporto", baseXOF: 525 },
      { nome: "Caracol → Zona 7", baseXOF: 200 },
      { nome: "Caracol → Bº Plano", baseXOF: 200 },
      { nome: "Caracol → Bº Ministros", baseXOF: 250 },
      { nome: "Caracol → C. Madina / Terminal TUB", baseXOF: 375 },
      { nome: "Caracol → Guiné Visão", baseXOF: 200 },
      { nome: "Caracol → Sobrade", baseXOF: 225 },
      { nome: "Caracol → C. Quelelê", baseXOF: 250 },
      { nome: "Caracol → Rotunda 2ª Esquadra", baseXOF: 325 },
      { nome: "Caracol → Pefine Veterinária", baseXOF: 400 },
      { nome: "C. Quelelê → Guiné Visão", baseXOF: 200 },
      { nome: "C. Quelelê → Bº d'Ajuda 1º e 2º Fase", baseXOF: 250 },
      { nome: "C. Quelelê → Belém / Missira", baseXOF: 275 },
      { nome: "C. Quelelê → QG / Mercado", baseXOF: 550 },
      { nome: "C. Quelelê → B. Militar / SOMEC", baseXOF: 250 },
      { nome: "C. Quelelê → Paragem Central", baseXOF: 250 },
      { nome: "C. Quelelê → Cruzamento Háfia", baseXOF: 375 },
      { nome: "C. Quelelê → Háfia", baseXOF: 375 },
      { nome: "C. Quelelê → Av. Brasil", baseXOF: 250 },
      { nome: "C. Quelelê → Pefine", baseXOF: 525 }
    ]
  },
  {
    grupo: "📍 Partidas: Bairro Militar",
    rotas: [
      { nome: "Bairro Militar → Bairro Ajuda", baseXOF: 275 }
    ]
  },
  {
    grupo: "📍 Partidas: Safim, Pluba, ENA & Outros",
    rotas: [
      { nome: "Safim → Centro da Cidade", baseXOF: 950 },
      { nome: "Safim → Mercado Bandim", baseXOF: 550 },
      { nome: "Safim → Bairro Militar", baseXOF: 675 },
      { nome: "Safim → Antula", baseXOF: 775 },
      { nome: "Safim → Pluba", baseXOF: 850 },
      { nome: "Safim → Belém / Missira", baseXOF: 700 },
      { nome: "Safim → Penha", baseXOF: 600 },
      { nome: "Safim → Háfia", baseXOF: 500 },
      { nome: "Pluba → Quelelê", baseXOF: 450 },
      { nome: "Pluba → Enterramento", baseXOF: 550 },
      { nome: "Pluba → Centro Saúde de Luanda", baseXOF: 250 },
      { nome: "ENA → Pluba", baseXOF: 500 },
      { nome: "ENA → Belém / Missira", baseXOF: 350 },
      { nome: "ENA → QG", baseXOF: 550 },
      { nome: "ENA → Pefine", baseXOF: 375 },
      { nome: "ENA → Bôr", baseXOF: 300 },
      { nome: "ENA → Háfia", baseXOF: 250 }
    ]
  }
];
  
  const TODAS_ROTAS = GRUPOS_ROTAS_DGVTT.flatMap((g) => g.rotas);

(function () {
  if (window.__rotaGbForcarRealFinalAtivo) return;
  window.__rotaGbForcarRealFinalAtivo = true;

  const SUPABASE_URL = "https://ymuldaviwfbcvocfknaw.supabase.co";
  const SUPABASE_KEY = "sb_publishable_1UyOPoQPhgdMWZ4lN6fxgQ_eKNQCop3";

  const headersREST = {
    apikey: SUPABASE_KEY,
    Authorization: `Bearer ${SUPABASE_KEY}`,
    "Content-Type": "application/json",
    Prefer: "return=representation"
  };

  async function supaGet(tabela, query = "") {
    const res = await fetch(`${SUPABASE_URL}/rest/v1/${tabela}${query ? "?" + query : ""}`, {
      headers: headersREST
    });
    const txt = await res.text();
    const data = txt ? JSON.parse(txt) : null;
    if (!res.ok) throw new Error(data?.message || `HTTP ${res.status}`);
    return data;
  }

  async function supaPost(tabela, payload) {
    const res = await fetch(`${SUPABASE_URL}/rest/v1/${tabela}`, {
      method: "POST",
      headers: headersREST,
      body: JSON.stringify(payload)
    });
    const txt = await res.text();
    const data = txt ? JSON.parse(txt) : null;
    if (!res.ok) throw new Error(data?.message || `HTTP ${res.status}`);
    return Array.isArray(data) ? data[0] : data;
  }

  async function supaPatch(tabela, filtroQuery, payload) {
    const res = await fetch(`${SUPABASE_URL}/rest/v1/${tabela}?${filtroQuery}`, {
      method: "PATCH",
      headers: headersREST,
      body: JSON.stringify(payload)
    });
    const txt = await res.text();
    const data = txt ? JSON.parse(txt) : null;
    if (!res.ok) throw new Error(data?.message || `HTTP ${res.status}`);
    return data;
  }

function limparPaineisDemo(painelReal) {
    const padraoMarcador =
      /modo\s*demonstra[cç][aã]o\s*\/\s*parcerias\s*em\s*ativa[cç][aã]o|3\s*passos\s*r[aá]pidos\s*·\s*rota\s*oficial\s*dgvtt|m[eé]todo\s*e\s*dados\s*para\s*confirmar\s*o\s*pedido|comiss[aã]o\s*estimada\s*da\s*plataforma|pedir\s*viagem\s*para\s*outra\s*pessoa|pagar\s*&\s*pedir\s*viagem\s*agora/i;

    const marcadores = Array.from(document.querySelectorAll("*")).filter((node) => {
      if (!node || node === painelReal || painelReal.contains(node)) return false;
      if (node.children && node.children.length > 0) return false;
      const t = (node.textContent || "").trim();
      return padraoMarcador.test(t);
    });

    marcadores.forEach((marcador) => {
      let cartao = marcador;
      for (let i = 0; i < 8 && cartao && cartao.parentElement; i++) {
        if (cartao.parentElement === painelReal.parentElement) break;
        const estilo = window.getComputedStyle(cartao);
        const temBordaOuFundo =
          (estilo.borderRadius && estilo.borderRadius !== "0px") ||
          (estilo.boxShadow && estilo.boxShadow !== "none");
        cartao = cartao.parentElement;
        if (temBordaOuFundo && !cartao.contains(painelReal)) {
          break;
        }
      }

      if (cartao && cartao !== painelReal && !cartao.contains(painelReal) && cartao.parentElement) {
        cartao.style.setProperty("display", "none", "important");
      }
    });
  }

  const VEICULOS = [
    { id: "TAXI", rotulo: "TAXI", nome: "Táxi Oficial", emoji: "🚕", mult: 2.0 },
    { id: "PRIVADO", rotulo: "CARRO PRIVADO", nome: "Carro Privado", emoji: "🚗", mult: 2.6 },
    { id: "MOTO", rotulo: "MOTO-TAXI", nome: "Moto-Táxi", emoji: "🏍️", mult: 1.4 }
  ];

  const ROTAS_PADRAO = [
    { nome: "Cidade -> Mercado de Bandim", baseXOF: 225 },
    { nome: "Cidade -> Hotel Emb. América", baseXOF: 200 },
    { nome: "Caracol -> C. Quelelê", baseXOF: 250 }
  ];

  const rotas =
    Array.isArray(window.TODAS_ROTAS) && window.TODAS_ROTAS.length > 0
      ? window.TODAS_ROTAS
      : ROTAS_PADRAO;

  const estado = {
    aba: "CLIENTE",
    rota: rotas[0],
    veiculo: VEICULOS[0],
    metodo: "Orange Money",
    ref: "",
    tel: "",
    viagemId: null,
    codigo: "",
    status: "IDLE", // IDLE | pendente | a_caminho | em_curso | cancelada
    motoristaNome: "",
    motoristaTel: "",
    motoristaModelo: "",
    motoristaPlaca: "",
    segundos: 0,
    pinMotorista: "",
    motoristaLogado: null,
    pendentes: [],
    corridaAtiva: null,
    ultimaAssinaturaRender: ""
  };

  let loopPoll = null;
  let loopCrono = null;

  function precoAtual() {
    return Math.round((Number(estado.rota.baseXOF) || 225) * estado.veiculo.mult);
  }

  function fmtTempo(s) {
    return `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;
  }

  function iniciais(nome) {
    const p = String(nome || "RG").trim().split(/\s+/).filter(Boolean);
    return p.length >= 2 ? `${p[0][0]}${p[p.length - 1][0]}`.toUpperCase() : (p[0] || "RG").slice(0, 2).toUpperCase();
  }

  function pararLoops() {
    if (loopPoll) {
      clearInterval(loopPoll);
      loopPoll = null;
    }
    if (loopCrono) {
      clearInterval(loopCrono);
      loopCrono = null;
    }
  }

  function iniciarCrono(host) {
    if (loopCrono) clearInterval(loopCrono);
    estado.segundos = 0;
    loopCrono = setInterval(() => {
      estado.segundos += 1;
      const el = host.querySelector("#rotagb-crono-real");
      if (el) el.textContent = fmtTempo(estado.segundos);
    }, 1000);
  }

  function aplicarLinhaViagem(row, host) {
    if (!row) return;
    const st = String(row.status || "pendente").toLowerCase();
    estado.codigo = row.codigo_viagem || estado.codigo;
    estado.motoristaNome = row.motorista_nome || "";
    estado.motoristaTel = row.motorista_telefone || "";
    estado.motoristaModelo = row.motorista_veiculo || estado.veiculo.nome;
    estado.motoristaPlaca = row.motorista_matricula || "PENDENTE";

    if (st === "concluida") {
      pararLoops();
      estado.status = "IDLE";
      estado.viagemId = null;
      estado.motoristaNome = "";
    } else if (st === "cancelada") {
      pararLoops();
      estado.status = "cancelada";
      estado.viagemId = null;
    } else {
      estado.status = st;
    }

    render(host, true);
  }

  async function criarPedido(host) {
    const valor = precoAtual();
    const codigo = `ROTA-${Math.floor(100000 + Math.random() * 900000)}`;
    const telFinal =
      estado.metodo === "Dinheiro Vivo"
        ? "Dinheiro Vivo ao condutor"
        : estado.tel.trim() || null;

    try {
      const criado = await supaPost("viagens_rotagb", {
        codigo_viagem: codigo,
        rota: estado.rota.nome,
        ponto_referencia: estado.ref.trim() || null,
        tipo_veiculo: estado.veiculo.id,
        valor_xof: valor,
        metodo_pagamento: estado.metodo,
        telefone_cliente: telFinal,
        status: "pendente",
        atualizado_em: new Date().toISOString()
      });

      estado.viagemId = criado.id;
      estado.codigo = criado.codigo_viagem || codigo;
      estado.status = criado.status || "pendente";
      estado.motoristaNome = "";
      iniciarCrono(host);
      render(host, true);

      if (loopPoll) clearInterval(loopPoll);
      loopPoll = setInterval(async () => {
        if (!estado.viagemId) return;
        try {
          const rows = await supaGet(
            "viagens_rotagb",
            `id=eq.${encodeURIComponent(estado.viagemId)}&select=*`
          );
          if (Array.isArray(rows) && rows[0]) {
            aplicarLinhaViagem(rows[0], host);
          }
        } catch (_) {}
      }, 3000);
    } catch (e) {
      alert(`Erro ao enviar pedido: ${e.message}`);
    }
  }

  async function cancelarPedidoCliente(host) {
    if (estado.viagemId) {
      try {
        await supaPatch("viagens_rotagb", `id=eq.${encodeURIComponent(estado.viagemId)}`, {
          status: "cancelada",
          atualizado_em: new Date().toISOString()
        });
      } catch (_) {}
    }
    pararLoops();
    estado.status = "cancelada";
    estado.viagemId = null;
    render(host, true);
  }

  async function entrarMotorista(host) {
    const pin = estado.pinMotorista.trim();
    if (!pin) return alert("Introduza o seu PIN de motorista.");
    try {
      const rows = await supaGet("motoristas", `pin=eq.${encodeURIComponent(pin)}&select=*&limit=1`);
      if (!Array.isArray(rows) || rows.length === 0) {
        return alert("PIN de motorista não encontrado.");
      }
      if (rows[0].aprovado === false) {
        return alert("Motorista ainda aguarda aprovação.");
      }
      estado.motoristaLogado = rows[0];
      await atualizarMotorista(host, true);

      if (loopPoll) clearInterval(loopPoll);
      loopPoll = setInterval(() => atualizarMotorista(host, false), 3000);
    } catch (e) {
      alert(`Erro ao entrar: ${e.message}`);
    }
  }

  async function atualizarMotorista(host, forcar) {
    if (!estado.motoristaLogado) return;
    try {
      const idMot = estado.motoristaLogado.id;
      const ativas = idMot
        ? await supaGet(
            "viagens_rotagb",
            `motorista_id=eq.${encodeURIComponent(idMot)}&status=in.(a_caminho,em_curso)&select=*&order=atualizado_em.desc&limit=1`
          )
        : [];
      estado.corridaAtiva = Array.isArray(ativas) && ativas[0] ? ativas[0] : null;

      if (!estado.corridaAtiva) {
        const pend = await supaGet(
          "viagens_rotagb",
          `status=eq.pendente&select=*&order=id.desc&limit=20`
        );
        estado.pendentes = Array.isArray(pend) ? pend : [];
      } else {
        estado.pendentes = [];
      }

      render(host, forcar);
    } catch (_) {}
  }

  async function aceitarCorrida(idPedido, host) {
    const m = estado.motoristaLogado;
    if (!m) return;
    const nome = m.nome_completo || m.nome || "Condutor Registado";
    const modelo = m.modelo_veiculo || m.modelo || "Veículo Registado";
    const placa = m.placa_veiculo || m.matricula || "Sem matrícula";
    const tel = m.telefone || "";

    try {
      const atualizadas = await supaPatch(
        "viagens_rotagb",
        `id=eq.${encodeURIComponent(idPedido)}&status=eq.pendente`,
        {
          status: "a_caminho",
          motorista_id: m.id || null,
          motorista_nome: nome,
          motorista_telefone: tel || null,
          motorista_veiculo: modelo,
          motorista_matricula: placa,
          atualizado_em: new Date().toISOString()
        }
      );
      if (!Array.isArray(atualizadas) || atualizadas.length === 0) {
        alert("Corrida já aceite ou cancelada.");
      }
      await atualizarMotorista(host, true);
    } catch (e) {
      alert(`Erro ao aceitar: ${e.message}`);
    }
  }

  async function mudarStatusCorrida(idPedido, novoStatus, host) {
    try {
      await supaPatch("viagens_rotagb", `id=eq.${encodeURIComponent(idPedido)}`, {
        status: novoStatus,
        atualizado_em: new Date().toISOString()
      });
      await atualizarMotorista(host, true);
    } catch (e) {
      alert(`Erro ao atualizar corrida: ${e.message}`);
    }
  }

  function blocoViagemAtivaHTML(preco) {
    if (estado.status !== "pendente" && estado.status !== "a_caminho" && estado.status !== "em_curso") {
      if (estado.status === "cancelada") {
        return `<div style="margin-top:14px;padding:12px;border-radius:12px;background:#fef2f2;border:1px solid #fca5a5;color:#991b1b;font-weight:700;">Viagem cancelada.</div>`;
      }
      return "";
    }

    const titulo =
      estado.status === "pendente"
        ? `A aguardar motorista de ${estado.veiculo.nome} em Bissau...`
        : estado.status === "a_caminho"
        ? `Motorista a caminho: ${estado.motoristaNome} (${estado.veiculo.nome})`
        : `Viagem em curso com ${estado.motoristaNome} (${estado.veiculo.nome})`;

    const badge =
      estado.status === "em_curso" ? "Em viagem" : estado.status === "a_caminho" ? "A caminho" : "A aguardar";

    const nomeCard = estado.motoristaNome || "A aguardar atribuição de motorista";
    const telLimpo = (estado.motoristaTel || "").replace(/[^\d+]/g, "");
    const telDig = (estado.motoristaTel || "").replace(/\D/g, "");

    return `
      <div style="margin-top:16px;padding:16px;border-radius:16px;background:#ecfdf5;border:1.5px solid #6ee7b7;">
        <div style="font-size:18px;font-weight:800;color:#111827;margin-bottom:8px;">${titulo}</div>
        <div style="font-size:13px;color:#1f2937;margin-bottom:12px;">
          <strong>Valor:</strong> ${preco} XOF (${estado.veiculo.rotulo} · ${estado.metodo}) · <strong>Rota:</strong> ${estado.rota.nome}
        </div>
        <div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:14px;">
          <span style="padding:7px 12px;border-radius:12px;background:#fef3c7;color:#92400e;font-size:12px;font-weight:800;">1. A procurar motorista</span>
          <span style="padding:7px 12px;border-radius:12px;background:${estado.status !== "pendente" ? "#d1fae5" : "#f3f4f6"};color:${estado.status !== "pendente" ? "#065f46" : "#4b5563"};font-size:12px;font-weight:800;">2. A caminho</span>
          <span style="padding:7px 12px;border-radius:12px;background:${estado.status === "em_curso" ? "#d1fae5" : "#f3f4f6"};color:${estado.status === "em_curso" ? "#065f46" : "#4b5563"};font-size:12px;font-weight:800;">3. Viagem em curso</span>
        </div>

        <div style="border-radius:14px;overflow:hidden;border:1px solid #d1d5db;background:#0f172a;margin-bottom:12px;">
          <div style="display:flex;justify-content:space-between;align-items:center;padding:10px 12px;background:#0f172a;color:#fff;">
            <span style="font-size:12px;font-weight:800;">📡 RASTREIO AO VIVO · BISSAU</span>
            <span style="padding:4px 10px;border-radius:999px;background:#16a34a;color:#fff;font-size:11px;font-weight:800;">${badge}</span>
          </div>
          <div style="height:180px;background:linear-gradient(135deg,#e2e8f0,#cbd5e1);display:flex;align-items:center;justify-content:center;padding:12px;text-align:center;">
            <div style="background:rgba(255,255,255,0.95);padding:10px 14px;border-radius:12px;">
              <div style="font-size:20px;">${estado.veiculo.emoji}</div>
              <div style="font-size:12px;font-weight:800;color:#0f172a;">${estado.rota.nome}</div>
              <div style="font-size:11px;color:#475569;">${estado.ref || "Bissau"} · ${estado.codigo}</div>
            </div>
          </div>
        </div>

        <div style="padding:14px;border-radius:14px;background:#fff;border:1px solid #e5e7eb;margin-bottom:12px;">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
            <div style="display:flex;align-items:center;gap:10px;">
              <div style="width:42px;height:42px;border-radius:999px;background:#0284c7;color:#fff;font-weight:800;display:flex;align-items:center;justify-content:center;">${iniciais(nomeCard)}</div>
              <div>
                <div style="font-size:15px;font-weight:800;color:#111827;">${nomeCard}</div>
                <div style="font-size:12px;color:#4b5563;">${estado.motoristaModelo} · ${estado.motoristaPlaca}</div>
              </div>
            </div>
            <span style="font-size:12px;font-weight:800;background:#f3f4f6;padding:4px 10px;border-radius:10px;">${estado.motoristaPlaca}</span>
          </div>
          <div style="font-size:13px;color:#374151;margin-bottom:10px;"><strong>Telefone:</strong> ${estado.motoristaTel || "Aguardando aceitação"}</div>
          <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px;">
            <a href="${telLimpo ? "tel:" + telLimpo : "javascript:void(0)"}" style="text-align:center;text-decoration:none;padding:9px;border-radius:10px;background:#16a34a;color:#fff;font-weight:800;font-size:12px;">📞 Ligar</a>
            <a href="${telDig ? "https://wa.me/" + telDig : "https://wa.me/"}" target="_blank" rel="noopener noreferrer" style="text-align:center;text-decoration:none;padding:9px;border-radius:10px;background:#0f766e;color:#fff;font-weight:800;font-size:12px;">💬 WhatsApp</a>
            <a href="${telLimpo ? "sms:" + telLimpo : "javascript:void(0)"}" style="text-align:center;text-decoration:none;padding:9px;border-radius:10px;background:#2563eb;color:#fff;font-weight:800;font-size:12px;">✉️ SMS</a>
          </div>
        </div>

        <div id="rotagb-crono-real" style="font-size:22px;font-weight:800;color:#b45309;margin-bottom:10px;">${fmtTempo(estado.segundos)}</div>
        <button type="button" id="rotagb-btn-cancelar-real" style="width:100%;padding:13px;border:none;border-radius:12px;background:#dc2626;color:#fff;font-weight:800;font-size:14px;cursor:pointer;">Cancelar Viagem &amp; Reembolso Imediato</button>
      </div>
    `;
  }

  function motoristaHTML() {
    if (!estado.motoristaLogado) {
      return `
        <div>
          <div style="font-size:15px;font-weight:800;color:#111827;margin-bottom:6px;">🚖 Área do Motorista (Bissau)</div>
          <input id="rotagb-pin-real" type="password" value="${estado.pinMotorista.replace(/"/g, "&quot;")}" placeholder="Introduza o seu PIN" style="width:100%;padding:11px;border-radius:10px;border:1px solid #d1d5db;margin-bottom:10px;box-sizing:border-box;" />
          <button type="button" id="rotagb-btn-entrar-real" style="width:100%;padding:12px;border:none;border-radius:10px;background:#1d4ed8;color:#fff;font-weight:800;cursor:pointer;">Entrar como Motorista</button>
        </div>
      `;
    }

    const ativa = estado.corridaAtiva;
    const blocoAtiva = ativa
      ? `
        <div style="padding:12px;border-radius:12px;background:#ecfdf5;border:1.5px solid #10b981;margin-bottom:12px;">
          <div style="font-size:14px;font-weight:800;color:#111827;">${ativa.rota} · ${ativa.valor_xof} XOF</div>
          <div style="font-size:12px;color:#374151;margin:4px 0 10px 0;">Ref: ${ativa.ponto_referencia || "-"} · Cliente: ${ativa.telefone_cliente || "-"}</div>
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;">
            ${
              String(ativa.status).toLowerCase() === "a_caminho"
                ? `<button type="button" data-mot-iniciar="${ativa.id}" style="padding:10px;border:none;border-radius:9px;background:#2563eb;color:#fff;font-weight:800;cursor:pointer;">▶️ Iniciar Viagem</button>`
                : `<button type="button" data-mot-concluir="${ativa.id}" style="padding:10px;border:none;border-radius:9px;background:#16a34a;color:#fff;font-weight:800;cursor:pointer;">✅ Concluir Viagem</button>`
            }
            <button type="button" data-mot-cancelar="${ativa.id}" style="padding:10px;border:none;border-radius:9px;background:#dc2626;color:#fff;font-weight:800;cursor:pointer;">Cancelar</button>
          </div>
        </div>
      `
      : "";

    const lista =
      estado.pendentes.length === 0
        ? `<div style="padding:12px;border-radius:10px;background:#f9fafb;border:1px dashed #cbd5e1;font-size:13px;color:#4b5563;text-align:center;">A aguardar pedidos reais em tempo real...</div>`
        : estado.pendentes
            .map(
              (p) => `
              <div style="padding:12px;border-radius:12px;background:#fffbeb;border:1.5px solid #f59e0b;margin-bottom:10px;">
                <div style="display:flex;justify-content:space-between;font-weight:800;margin-bottom:4px;">
                  <span>🔔 ${p.codigo_viagem || "Pedido"}</span>
                  <span style="color:#15803d;">${p.valor_xof} XOF</span>
                </div>
                <div style="font-size:13px;font-weight:700;margin-bottom:4px;">${p.rota}</div>
                <div style="font-size:12px;color:#4b5563;margin-bottom:8px;">Ref: ${p.ponto_referencia || "-"} · ${p.metodo_pagamento}</div>
                <button type="button" data-mot-aceitar="${p.id}" style="width:100%;padding:10px;border:none;border-radius:9px;background:#16a34a;color:#fff;font-weight:800;cursor:pointer;">✅ Aceitar Corrida Agora</button>
              </div>
            `
            )
            .join("");

    return `
      <div>
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;">
          <div style="font-weight:800;color:#111827;">${estado.motoristaLogado.nome_completo || estado.motoristaLogado.nome || "Motorista"}</div>
          <button type="button" id="rotagb-btn-sair-real" style="padding:6px 10px;border:1px solid #cbd5e1;border-radius:8px;background:#fff;font-weight:700;cursor:pointer;">Sair</button>
        </div>
        ${blocoAtiva}
        ${!ativa ? lista : ""}
      </div>
    `;
  }

  function render(host, forcar = false) {
    if (!host) return;
    const preco = precoAtual();
    const assinatura = `${estado.aba}|${estado.rota.nome}|${estado.veiculo.id}|${estado.metodo}|${estado.status}|${estado.motoristaNome}|${estado.pendentes.length}|${estado.corridaAtiva?.id || ""}|${estado.corridaAtiva?.status || ""}`;
    if (!forcar && assinatura === estado.ultimaAssinaturaRender) {
      limparPaineisDemo(host);
      return;
    }
    estado.ultimaAssinaturaRender = assinatura;

    const cab = `
      <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:12px;">
        <span style="font-size:12px;font-weight:800;color:#065f46;background:#d1fae5;padding:4px 10px;border-radius:999px;">ROTA GB · BISSAU</span>
        <div style="display:flex;gap:6px;">
          <button type="button" data-aba-real="CLIENTE" style="padding:5px 10px;border-radius:999px;border:1px solid #16a34a;font-size:11px;font-weight:800;cursor:pointer;background:${estado.aba === "CLIENTE" ? "#16a34a" : "#fff"};color:${estado.aba === "CLIENTE" ? "#fff" : "#166534"};">🧍 Passageiro</button>
          <button type="button" data-aba-real="MOTORISTA" style="padding:5px 10px;border-radius:999px;border:1px solid #1d4ed8;font-size:11px;font-weight:800;cursor:pointer;background:${estado.aba === "MOTORISTA" ? "#1d4ed8" : "#fff"};color:${estado.aba === "MOTORISTA" ? "#fff" : "#1d4ed8"};">🚖 Motorista</button>
        </div>
      </div>
    `;

    host.innerHTML =
      estado.aba === "MOTORISTA"
        ? `<div style="background:#fff;border:1px solid #e5e7eb;border-radius:14px;padding:16px;">${cab}${motoristaHTML()}</div>`
        : `
          <div style="background:#fff;border:1px solid #e5e7eb;border-radius:14px;padding:16px;">
            ${cab}
            <label style="display:block;font-size:12px;font-weight:700;color:#374151;margin-bottom:6px;">1. Escolha para onde quer ir e o ponto de referência</label>
            <select id="rotagb-rota-real" style="width:100%;padding:11px;border-radius:10px;border:1px solid #d1d5db;margin-bottom:10px;background:#fff;">
              ${rotas.map((r) => `<option value="${r.baseXOF}" data-nome="${r.nome.replace(/"/g, "&quot;")}" ${r.nome === estado.rota.nome ? "selected" : ""}>${r.nome} (${r.baseXOF} XOF)</option>`).join("")}
            </select>
            <input id="rotagb-ref-real" type="text" value="${estado.ref.replace(/"/g, "&quot;")}" placeholder="Ponto de referência (ex: Perto do Mercado, portão...)" style="width:100%;padding:11px;border-radius:10px;border:1px solid #d1d5db;margin-bottom:14px;box-sizing:border-box;" />

            <label style="display:block;font-size:12px;font-weight:700;color:#374151;margin-bottom:6px;">2. Escolha o veículo</label>
            <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-bottom:14px;">
              ${VEICULOS.map((v) => {
                const ativo = v.id === estado.veiculo.id;
                const p = Math.round((Number(estado.rota.baseXOF) || 225) * v.mult);
                return `<button type="button" data-veic-real="${v.id}" style="padding:12px 8px;border-radius:12px;cursor:pointer;border:${ativo ? "2px solid #16a34a" : "1px solid #d1d5db"};background:${ativo ? "#f0fdf4" : "#fff"};">
                  <div style="font-size:18px;">${v.emoji}</div>
                  <div style="font-size:12px;font-weight:700;color:#111827;">${v.nome}</div>
                  <div style="font-size:15px;font-weight:800;color:#111827;">${p} XOF</div>
                </button>`;
              }).join("")}
            </div>

            <label style="display:block;font-size:12px;font-weight:700;color:#374151;margin-bottom:6px;">3. Método de pagamento e contacto</label>
            <select id="rotagb-met-real" style="width:100%;padding:11px;border-radius:10px;border:1px solid #d1d5db;margin-bottom:10px;background:#fff;">
              ${["Orange Money", "Telecel", "Cartão", "Dinheiro Vivo"].map((m) => `<option value="${m}" ${estado.metodo === m ? "selected" : ""}>${m}</option>`).join("")}
            </select>
            ${
              estado.metodo === "Dinheiro Vivo"
                ? `<div style="margin-bottom:12px;padding:10px;border-radius:10px;background:#f0fdf4;border:1px solid #86efac;font-size:12px;color:#166534;">💵 Pagamento em Dinheiro Vivo ao condutor.</div>`
                : `<input id="rotagb-tel-real" type="tel" value="${estado.tel.replace(/"/g, "&quot;")}" placeholder="Seu telefone em Bissau (+245 955...)" style="width:100%;padding:11px;border-radius:10px;border:1px solid #d1d5db;margin-bottom:12px;box-sizing:border-box;" />`
            }

            <button type="button" id="rotagb-btn-pedir-real" style="width:100%;padding:14px;border:none;border-radius:12px;background:#16a34a;color:#fff;font-weight:800;font-size:15px;cursor:pointer;">Pedir ${estado.veiculo.nome} · ${preco} XOF</button>
            ${blocoViagemAtivaHTML(preco)}
          </div>
        `;

    host.querySelectorAll("[data-aba-real]").forEach((b) =>
      b.addEventListener("click", () => {
        estado.aba = b.getAttribute("data-aba-real");
        render(host, true);
      })
    );
    host.querySelector("#rotagb-rota-real")?.addEventListener("change", (e) => {
      const opt = e.target.options[e.target.selectedIndex];
      estado.rota = rotas.find((r) => r.nome === opt?.getAttribute("data-nome")) || rotas[0];
      render(host, true);
    });
    host.querySelector("#rotagb-ref-real")?.addEventListener("input", (e) => {
      estado.ref = e.target.value;
    });
    host.querySelector("#rotagb-tel-real")?.addEventListener("input", (e) => {
      estado.tel = e.target.value;
    });
    host.querySelector("#rotagb-met-real")?.addEventListener("change", (e) => {
      estado.metodo = e.target.value;
      render(host, true);
    });
    host.querySelectorAll("[data-veic-real]").forEach((b) =>
      b.addEventListener("click", () => {
        estado.veiculo = VEICULOS.find((v) => v.id === b.getAttribute("data-veic-real")) || VEICULOS[0];
        render(host, true);
      })
    );
    host.querySelector("#rotagb-btn-pedir-real")?.addEventListener("click", () => criarPedido(host));
    host.querySelector("#rotagb-btn-cancelar-real")?.addEventListener("click", () => cancelarPedidoCliente(host));
    host.querySelector("#rotagb-pin-real")?.addEventListener("input", (e) => {
      estado.pinMotorista = e.target.value;
    });
    host.querySelector("#rotagb-btn-entrar-real")?.addEventListener("click", () => entrarMotorista(host));
    host.querySelector("#rotagb-btn-sair-real")?.addEventListener("click", () => {
      pararLoops();
      estado.motoristaLogado = null;
      render(host, true);
    });
    host.querySelectorAll("[data-mot-aceitar]").forEach((b) =>
      b.addEventListener("click", () => aceitarCorrida(b.getAttribute("data-mot-aceitar"), host))
    );
    host.querySelectorAll("[data-mot-iniciar]").forEach((b) =>
      b.addEventListener("click", () => mudarStatusCorrida(b.getAttribute("data-mot-iniciar"), "em_curso", host))
    );
    host.querySelectorAll("[data-mot-concluir]").forEach((b) =>
      b.addEventListener("click", () => mudarStatusCorrida(b.getAttribute("data-mot-concluir"), "concluida", host))
    );
    host.querySelectorAll("[data-mot-cancelar]").forEach((b) =>
      b.addEventListener("click", () => mudarStatusCorrida(b.getAttribute("data-mot-cancelar"), "cancelada", host))
    );

    limparPaineisDemo(host);
  }

  function montar() {
    let host = document.getElementById("rotagb-host-final-real");
    if (!host) {
      const alvo =
        document.getElementById("superapp-painel-viagem") ||
        Array.from(document.querySelectorAll("div, section")).find((el) =>
          /3\s*passos\s*r[aá]pidos\s*·\s*rota\s*oficial\s*dgvtt|pagar\s*&\s*pedir\s*viagem/i.test(
            el.textContent || ""
          )
        );
      if (!alvo || !alvo.parentElement) return;
      host = document.createElement("div");
      host.id = "rotagb-host-final-real";
      alvo.parentElement.insertBefore(host, alvo);
    }
    render(host, false);
  }

  setInterval(montar, 800);
  window.addEventListener("load", () => setTimeout(montar, 400));
  setTimeout(montar, 400);
})();
})();
(function () {
  if (window.__superAppCompletoV17) return;
  window.__superAppCompletoV17 = true;

  // =========================================================================
  // CONFIGURAÇÃO DA CONTA COMERCIANTE (ALTERE AQUI OS SEUS DADOS REAIS)
  // =========================================================================
  const MERCHANT_ORANGE = "955 00 00 00 (Código Merchant: 000000)";
  const MERCHANT_TELECEL = "966 00 00 00 (Conta Comerciante)";
  const WHATSAPP_SUPORTE = "245955000000";
  const PIN_CONDUTOR_PADRAO = "2450";
  const STORAGE_FOTOS_FARMACIAS = "rotagb_fotos_reais_farmacias_v1";

  // =========================================================================
  // 0. VISUAL MODERNO ESTILO UBER / BOOKING NOS BOTÕES DE SERVIÇO
  // =========================================================================
  const AJUSTES_SERVICOS_UI = {
    "trip / táxi": {
      titulo: "Táxi",
      imagem: "https://images.unsplash.com/photo-1556122071-e404eaedb77f?auto=format&fit=crop&w=600&q=80"
    },
    "táxi": {
      titulo: "Táxi",
      imagem: "https://images.unsplash.com/photo-1556122071-e404eaedb77f?auto=format&fit=crop&w=600&q=80"
    },
    "aluguer": {
      titulo: "Aluguer",
      imagem: "https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=600&q=80"
    },
    "toca-toca": {
      titulo: "Toca-toca",
      imagem: "https://images.unsplash.com/photo-1544620347-c4fd4a3d5957?auto=format&fit=crop&w=600&q=80"
    },
    "voos": {
      titulo: "Voos",
      imagem: "https://images.unsplash.com/photo-1436491865332-7a61a109cc05?auto=format&fit=crop&w=600&q=80"
    },
    "hotéis": {
      titulo: "Hotéis",
      imagem: "https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=600&q=80"
    },
    "apartamentos": {
      titulo: "Apartamentos",
      imagem: "https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&w=600&q=80"
    },
    "restaurantes": {
      titulo: "Restaurantes",
      imagem: "https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=600&q=80"
    },
    "lojas / mercado": {
      titulo: "Mercado",
      imagem: "https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=600&q=80"
    },
    "farmácias": {
      titulo: "Farmácias",
      imagem: "https://images.unsplash.com/photo-1587854692152-cbe660dbde88?auto=format&fit=crop&w=600&q=80"
    },
    "conveniência": {
      titulo: "Conveniência",
      imagem: "https://images.unsplash.com/photo-1604719312566-8912e9227c6a?auto=format&fit=crop&w=600&q=80"
    }
  };

  function injetarEstiloModernoBotoes() {
    if (document.getElementById("rotagb-estilo-uber-booking")) return;
    const style = document.createElement("style");
    style.id = "rotagb-estilo-uber-booking";
    style.textContent = `
      [data-rotagb-modern-card="1"] {
        background: #f6f6f6 !important;
        border: 1px solid #e5e7eb !important;
        border-radius: 14px !important;
        box-shadow: 0 1px 3px rgba(15, 23, 42, 0.05) !important;
        padding: 10px 8px !important;
        min-height: 98px !important;
        display: flex !important;
        flex-direction: column !important;
        align-items: center !important;
        justify-content: center !important;
        gap: 6px !important;
        transition: transform 0.14s ease, background-color 0.14s ease, border-color 0.14s ease !important;
      }
      [data-rotagb-modern-card="1"]:hover {
        background: #eef2f6 !important;
        border-color: #cbd5e1 !important;
        transform: translateY(-1px) !important;
      }
      [data-rotagb-modern-card="1"]:active {
        transform: scale(0.98) !important;
      }
      [data-rotagb-modern-card="1"] img {
        width: 44px !important;
        height: 44px !important;
        min-height: 44px !important;
        object-fit: cover !important;
        border-radius: 10px !important;
        margin: 0 !important;
        display: block !important;
      }
      [data-rotagb-badge-novo="1"] {
        position: static !important;
        display: inline-block !important;
        background: #dcfce7 !important;
        color: #166534 !important;
        font-size: 10px !important;
        font-weight: 800 !important;
        padding: 1px 6px !important;
        border-radius: 999px !important;
        line-height: 1.3 !important;
        margin-top: 2px !important;
      }
    `;
    document.head.appendChild(style);
  }

  function modernizarBotoesServicos() {
    injetarEstiloModernoBotoes();

    Array.from(document.querySelectorAll("h1, h2, h3, h4, p, div, span")).forEach((el) => {
      if (el.closest("#superapp-farmacia-moderna, #superapp-painel-viagem")) return;
      const t = (el.textContent || "").trim();
      if (t === "Go anywhere") el.textContent = "Ir a qualquer lugar";
      else if (t === "Get anything delivered") el.textContent = "Pedir entregas";
    });

    const candidatos = Array.from(document.querySelectorAll("button, [role='button'], a, div"));
    candidatos.forEach((el) => {
      if (el.closest("#superapp-farmacia-moderna, #superapp-painel-viagem, #bloqueio-ganhos-motorista, #wrapper-recarga-merchant")) {
        return;
      }
      if (el.children.length > 4) return;
      const textoLimpo = (el.textContent || "")
        .replace(/\s+/g, " ")
        .replace(/\bnovo\b/gi, "")
        .trim()
        .toLowerCase();

      const config = AJUSTES_SERVICOS_UI[textoLimpo];
      if (!config) return;

      const card = el.closest("button, [role='button']") || el;
      if (card.getAttribute("data-rotagb-modern-card") === "1") return;
      if (card.querySelector("input, select, textarea")) return;

      card.setAttribute("data-rotagb-modern-card", "1");

      const img = card.querySelector("img");
      if (img && config.imagem) {
        img.src = config.imagem;
        img.alt = config.titulo;
      }

      const nodesTexto = Array.from(card.querySelectorAll("span, p, div, strong, small, label")).filter(
        (n) => n.children.length === 0 && (n.textContent || "").trim().length > 0
      );

      nodesTexto.forEach((n) => {
        const raw = (n.textContent || "").trim();
        if (/^novo$/i.test(raw)) {
          n.setAttribute("data-rotagb-badge-novo", "1");
          n.textContent = "Novo";
          n.style.cssText = "";
        } else if (raw.toLowerCase() === textoLimpo || Object.keys(AJUSTES_SERVICOS_UI).includes(raw.toLowerCase())) {
          n.textContent = config.titulo;
          n.style.fontSize = "12px";
          n.style.fontWeight = "700";
          n.style.color = "#111827";
          n.style.lineHeight = "1.2";
          n.style.margin = "0";
        }
      });
    });
  }

  // =========================================================================
  // 1. PAINEL DO CONDUTOR: PRIVACIDADE DE GANHOS + RECARGA MERCHANT ACCOUNT
  // =========================================================================
  let ganhosDesbloqueados = false;
  let painelRecargaAberto = false;
  let valorRecargaEscolhido = "2.000 XOF";
  let operadoraRecarga = "Orange Money";
  let idTransacaoSms = "";

  function verificarSessaoMotorista() {
    if (ganhosDesbloqueados) return true;
    try {
      if (sessionStorage.getItem("rotagb_motorista_verificado") === "1") {
        ganhosDesbloqueados = true;
        return true;
      }
    } catch (_) {}
    return false;
  }

  function lerDadosCondutorNaTela() {
    const bodyTxt = document.body ? document.body.innerText || "" : "";
    const nomeMatch = bodyTxt.match(/Nome:\s*([^\n\r]+)/i);
    const placaMatch = bodyTxt.match(/Matr[íi]cula\s*\(?Placa\)?:\s*([^\n\r]+)/i);
    return {
      nome: nomeMatch ? nomeMatch[1].trim() : "Condutor RotaGB",
      placa: placaMatch ? placaMatch[1].trim() : "Sem matrícula"
    };
  }

  function montarBlocoRecargaMerchant() {
    const condutor = lerDadosCondutorNaTela();
    const numeroAtivo = operadoraRecarga === "Orange Money" ? MERCHANT_ORANGE : MERCHANT_TELECEL;
    const msgComprovativo = encodeURIComponent(
      `Olá Suporte RotaGB! Fiz uma recarga de saldo de comissão (${valorRecargaEscolhido}) via ${operadoraRecarga}.\n` +
        `Motorista: ${condutor.nome}\n` +
        `Matrícula: ${condutor.placa}\n` +
        `ID Transação / Ref: ${idTransacaoSms || "Em anexo"}`
    );

    return `
      <div id="cartao-recarga-merchant" style="margin-top:12px;margin-bottom:12px;padding:16px;border-radius:14px;background:#f0fdf4;border:1.5px solid #86efac;text-align:left;">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:6px;">
          <span style="font-size:13px;font-weight:800;color:#14532d;">💳 Carteira &amp; Saldo de Comissão</span>
          <span style="font-size:11px;font-weight:700;color:#166534;background:#dcfce7;padding:2px 8px;border-radius:999px;">Cadastro 100% Gratuito</span>
        </div>
        <div style="font-size:12px;color:#374151;margin-bottom:10px;">
          O registo na plataforma é gratuito. Carregue saldo apenas quando precisar de cobrir a comissão das corridas pagas em dinheiro vivo.
        </div>
        <button type="button" id="btn-toggle-recarga-merchant" style="width:100%;padding:11px;border:none;border-radius:10px;background:#15803d;color:#fff;font-size:13px;font-weight:800;cursor:pointer;">
          ${painelRecargaAberto ? "▲ Fechar Dados de Pagamento Merchant" : "➕ Carregar Saldo via Merchant Account"}
        </button>
        ${
          painelRecargaAberto
            ? `
          <div style="margin-top:12px;padding:12px;border-radius:11px;background:#ffffff;border:1px solid #bbf7d0;">
            <label style="display:block;font-size:11px;font-weight:700;color:#374151;margin-bottom:4px;">1. Escolha a operadora Merchant</label>
            <select id="select-operadora-merchant" style="width:100%;padding:9px;border-radius:8px;border:1px solid #d1d5db;font-size:13px;margin-bottom:8px;background:#fff;">
              <option value="Orange Money" ${operadoraRecarga === "Orange Money" ? "selected" : ""}>Orange Money (Merchant)</option>
              <option value="Telecel" ${operadoraRecarga === "Telecel" ? "selected" : ""}>Telecel (Merchant)</option>
            </select>
            <div style="padding:10px;border-radius:9px;background:#f8fafc;border:1px dashed #94a3b8;margin-bottom:10px;">
              <div style="font-size:11px;color:#475569;font-weight:700;">Conta Oficial RotaGB (${operadoraRecarga}):</div>
              <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-top:4px;">
                <span style="font-size:13px;font-weight:800;color:#0f172a;">${numeroAtivo}</span>
                <button type="button" id="btn-copiar-merchant" style="padding:5px 9px;border:none;border-radius:6px;background:#0f172a;color:#fff;font-size:11px;font-weight:700;cursor:pointer;">Copiar</button>
              </div>
              <div id="aviso-copia-merchant" style="font-size:11px;color:#15803d;margin-top:4px;"></div>
            </div>
            <label style="display:block;font-size:11px;font-weight:700;color:#374151;margin-bottom:4px;">2. Valor carregado &amp; ID da transação SMS</label>
            <div style="display:grid;grid-template-columns:1fr 1.2fr;gap:6px;margin-bottom:10px;">
              <select id="select-valor-merchant" style="padding:9px;border-radius:8px;border:1px solid #d1d5db;font-size:12px;background:#fff;">
                <option value="2.000 XOF" ${valorRecargaEscolhido === "2.000 XOF" ? "selected" : ""}>2.000 XOF</option>
                <option value="5.000 XOF" ${valorRecargaEscolhido === "5.000 XOF" ? "selected" : ""}>5.000 XOF</option>
                <option value="10.000 XOF" ${valorRecargaEscolhido === "10.000 XOF" ? "selected" : ""}>10.000 XOF</option>
              </select>
              <input id="input-id-transacao-merchant" type="text" value="${idTransacaoSms.replace(/"/g, "&quot;")}" placeholder="ID SMS (ex: PP2611...)" style="padding:9px;border-radius:8px;border:1px solid #d1d5db;font-size:12px;box-sizing:border-box;" />
            </div>
            <a id="link-comprovativo-merchant" href="https://wa.me/${WHATSAPP_SUPORTE}?text=${msgComprovativo}" target="_blank" rel="noopener noreferrer" style="display:block;text-align:center;text-decoration:none;padding:11px;border-radius:9px;background:#16a34a;color:#fff;font-size:13px;font-weight:800;">
              📲 Enviar Comprovativo no WhatsApp
            </a>
          </div>
        `
            : ""
        }
      </div>
    `;
  }

  function ligarEventosRecargaMerchant(wrapper) {
    const btnToggle = wrapper.querySelector("#btn-toggle-recarga-merchant");
    if (btnToggle) {
      btnToggle.addEventListener("click", () => {
        painelRecargaAberto = !painelRecargaAberto;
        wrapper.innerHTML = montarBlocoRecargaMerchant();
        ligarEventosRecargaMerchant(wrapper);
      });
    }
    const selOp = wrapper.querySelector("#select-operadora-merchant");
    if (selOp) {
      selOp.addEventListener("change", () => {
        operadoraRecarga = selOp.value;
        wrapper.innerHTML = montarBlocoRecargaMerchant();
        ligarEventosRecargaMerchant(wrapper);
      });
    }
    const selVal = wrapper.querySelector("#select-valor-merchant");
    if (selVal) {
      selVal.addEventListener("change", () => {
        valorRecargaEscolhido = selVal.value;
        wrapper.innerHTML = montarBlocoRecargaMerchant();
        ligarEventosRecargaMerchant(wrapper);
      });
    }
    const inputId = wrapper.querySelector("#input-id-transacao-merchant");
    if (inputId) {
      inputId.addEventListener("input", () => {
        idTransacaoSms = inputId.value;
        const condutor = lerDadosCondutorNaTela();
        const msg = encodeURIComponent(
          `Olá Suporte RotaGB! Fiz uma recarga de saldo de comissão (${valorRecargaEscolhido}) via ${operadoraRecarga}.\n` +
            `Motorista: ${condutor.nome}\n` +
            `Matrícula: ${condutor.placa}\n` +
            `ID Transação / Ref: ${idTransacaoSms || "Em anexo"}`
        );
        const link = wrapper.querySelector("#link-comprovativo-merchant");
        if (link) link.href = `https://wa.me/${WHATSAPP_SUPORTE}?text=${msg}`;
      });
    }
    const btnCopiar = wrapper.querySelector("#btn-copiar-merchant");
    if (btnCopiar) {
      btnCopiar.addEventListener("click", () => {
        const texto = operadoraRecarga === "Orange Money" ? MERCHANT_ORANGE : MERCHANT_TELECEL;
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(texto).catch(() => {});
        }
        const aviso = wrapper.querySelector("#aviso-copia-merchant");
        if (aviso) aviso.textContent = "Número/código copiado! Cole na aplicação Orange Money ou Telecel.";
      });
    }
  }

  function atualizarPainelCondutor() {
    const candidatos = Array.from(document.querySelectorAll("div, section, article"));
    const cartao = candidatos.find((el) => {
      if (el.getAttribute("data-ganhos-protegidos") === "1") return false;
      const txt = (el.textContent || "").replace(/\s+/g, " ").trim();
      return /resumo\s*de\s*ganhos\s*hoje/i.test(txt) && /comiss[aã]o\s*retida/i.test(txt) && txt.length < 220;
    });

    if (!cartao || !cartao.parentElement) return;

    if (!cartao.parentElement.querySelector("#wrapper-recarga-merchant")) {
      const wrapperRecarga = document.createElement("div");
      wrapperRecarga.id = "wrapper-recarga-merchant";
      wrapperRecarga.innerHTML = montarBlocoRecargaMerchant();
      cartao.parentElement.insertBefore(wrapperRecarga, cartao.nextSibling);
      ligarEventosRecargaMerchant(wrapperRecarga);
    }

    if (verificarSessaoMotorista()) {
      const bloqueio = cartao.parentElement.querySelector("#bloqueio-ganhos-motorista");
      if (bloqueio) bloqueio.remove();
      cartao.style.display = "";
      return;
    }

    cartao.style.display = "none";
    cartao.setAttribute("data-ganhos-protegidos", "1");

    if (cartao.parentElement.querySelector("#bloqueio-ganhos-motorista")) return;

    const aviso = document.createElement("div");
    aviso.id = "bloqueio-ganhos-motorista";
    aviso.style.cssText =
      "margin-top:12px;margin-bottom:12px;padding:16px;border-radius:14px;background:#f8fafc;border:1px solid #cbd5e1;text-align:left;";

    aviso.innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:6px;">
        <span style="font-size:13px;font-weight:800;color:#0f172a;">🔒 Resumo de Ganhos Diários (Privado)</span>
        <span style="font-size:11px;font-weight:700;color:#475569;background:#e2e8f0;padding:2px 8px;border-radius:999px;">Acesso Condutor</span>
      </div>
      <div style="font-size:12px;color:#475569;margin-bottom:10px;">
        Os ganhos diários e comissões ficam ocultos para clientes. Apenas o motorista titular pode visualizar estes valores.
      </div>
      <div style="display:flex;gap:8px;align-items:center;">
        <input id="input-pin-condutor" type="password" inputmode="numeric" maxlength="6" placeholder="PIN do motorista" style="flex:1;padding:10px;border-radius:9px;border:1px solid #cbd5e1;font-size:13px;background:#fff;" />
        <button type="button" id="btn-desbloquear-ganhos" style="padding:10px 14px;border:none;border-radius:9px;background:#0f172a;color:#fff;font-size:12px;font-weight:700;cursor:pointer;">Ver Ganhos</button>
      </div>
      <div id="msg-pin-condutor" style="font-size:11px;color:#64748b;margin-top:6px;">
        Nota: Em produção, este acesso será validado automaticamente pelo login do motorista no Supabase.
      </div>
    `;

    cartao.parentElement.insertBefore(aviso, cartao);

    const btn = aviso.querySelector("#btn-desbloquear-ganhos");
    const input = aviso.querySelector("#input-pin-condutor");
    const msg = aviso.querySelector("#msg-pin-condutor");

    btn.addEventListener("click", () => {
      const pinDigitado = (input.value || "").trim();
      const pinSalvo = window.__pinMotoristaAtivo || PIN_CONDUTOR_PADRAO;

      if (pinDigitado === String(pinSalvo)) {
        ganhosDesbloqueados = true;
        try { sessionStorage.setItem("rotagb_motorista_verificado", "1"); } catch (_) {}
        aviso.remove();
        cartao.style.display = "";
      } else {
        msg.style.color = "#dc2626";
        msg.textContent = "PIN incorreto. Acesso restrito apenas ao condutor registado.";
      }
    });
  }

  // =========================================================================
  // 2. SISTEMA DE FARMÁCIAS EM BISSAU (ISOLADO APENAS PARA O MODAL FARMÁCIAS)
  // =========================================================================
  const FARMACIAS_BISSAU = [
    {
      id: "farm-mocambique",
      nome: "Farmácia Moçambique",
      bairro: "Rua Moçambique × Angola, Bissau",
      telefone: "+245 955 131 313",
      horario: "Seg-Sex: 08h-21h · Sáb: 08h-14h",
      destaque: "Referência em Bissau · Teste de paludismo na hora",
      imagem: "https://images.unsplash.com/photo-1587854692152-cbe660dbde88?auto=format&fit=crop&w=900&q=80"
    },
    {
      id: "farm-municipal",
      nome: "Farmácia Municipal",
      bairro: "Av. Pansau Na Isna, Bissau",
      telefone: "+245 955 850 085",
      horario: "Seg-Sex: 08h-19h · Sáb: 08h-13h",
      destaque: "Próxima ao eixo hospitalar de Bissau",
      imagem: "https://images.unsplash.com/photo-1576602976047-174e57a47881?auto=format&fit=crop&w=900&q=80"
    },
    {
      id: "farm-moderna",
      nome: "Farmácia Moderna",
      bairro: "Rua 2 / Bissau Velho",
      telefone: "+245 966 663 128",
      horario: "Seg-Sáb: 08h-19h",
      destaque: "Atendimento no Centro de Bissau",
      imagem: "https://images.unsplash.com/photo-1631549916768-4119b2e5f926?auto=format&fit=crop&w=900&q=80"
    },
    {
      id: "farm-portuguesa",
      nome: "Farmácia Portuguesa",
      bairro: "Av. Amílcar Cabral / Rua Justino Lopes",
      telefone: "+245 955 942 994",
      horario: "Seg-Sáb: 08h-20h",
      destaque: "Medicamentos & cuidados diários",
      imagem: "https://images.unsplash.com/photo-1586015555751-63bb77f4322a?auto=format&fit=crop&w=900&q=80"
    },
    {
      id: "farm-nurdin",
      nome: "Farmácia Nur-Din",
      bairro: "Praça / Rotunda de Amura, Bissau",
      telefone: "+245 955 924 145",
      horario: "Seg-Sex: 08h-21h · Sáb: 08h-13h",
      destaque: "Zona central com acesso rápido",
      imagem: "https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?auto=format&fit=crop&w=900&q=80"
    },
    {
      id: "farm-ss",
      nome: "FARMACIA SS",
      bairro: "Mindará, Bissau",
      telefone: "+245 955 804 102",
      horario: "Seg-Sáb: 08h-20h",
      destaque: "Atendimento em Mindará",
      imagem: "https://images.unsplash.com/photo-1579684385127-1ef15d508118?auto=format&fit=crop&w=900&q=80"
    },
    {
      id: "farm-caracol",
      nome: "Farmácias de Caracol",
      bairro: "Rotunda de Caracol, Bissau",
      telefone: "+245 956 330 015",
      horario: "Todos os dias: 08h-23h",
      destaque: "Horário alargado até às 23h",
      imagem: "https://images.unsplash.com/photo-1471864190281-a93a3070b6de?auto=format&fit=crop&w=900&q=80"
    },
    {
      id: "farm-central-urgencia",
      nome: "Farmácia Central Bissau — Urgência 24h",
      bairro: "Centro da Cidade, Bissau",
      telefone: "+245 955 555 112",
      horario: "24 Horas",
      destaque: "Urgências & medicamentos essenciais",
      imagem: "https://images.unsplash.com/photo-1550572017-edd951aa8f72?auto=format&fit=crop&w=900&q=80"
    }
  ];

  function obterFotosGuardadasLocalmente() {
    try {
      const raw = localStorage.getItem(STORAGE_FOTOS_FARMACIAS);
      return raw ? JSON.parse(raw) : {};
    } catch (_) {
      return {};
    }
  }

  function getImagemFarmacia(farm) {
    const guardadas = obterFotosGuardadasLocalmente();
    return guardadas[farm.id] || farm.imagem;
  }

  const MEDICAMENTOS_CATALOGO = [
    { id: "med-paracetamol", nome: "Paracetamol 500mg (20 comp.)", categoria: "Dor & Febre", precoXOF: 1000, receita: false },
    { id: "med-coartem", nome: "Antipalúdico Arteméter + Lumefantrina", categoria: "Paludismo", precoXOF: 3500, receita: true },
    { id: "med-ibuprofeno", nome: "Ibuprofeno 400mg (10 comp.)", categoria: "Anti-inflamatório", precoXOF: 1500, receita: false },
    { id: "med-amoxicilina", nome: "Amoxicilina 500mg (12 cáps.)", categoria: "Antibiótico", precoXOF: 2500, receita: true },
    { id: "med-soro", nome: "Sais de Reidratação Oral (3 saquetas)", categoria: "Hidratação", precoXOF: 900, receita: false },
    { id: "med-vitc", nome: "Vitamina C 1000mg Efervescente", categoria: "Vitaminas", precoXOF: 2200, receita: false },
    { id: "med-alcool", nome: "Álcool Etílico 70% + Algodão + Pensos", categoria: "Primeiros Socorros", precoXOF: 1800, receita: false },
    { id: "med-omeprazol", nome: "Omeprazol 20mg (14 cáps.)", categoria: "Estômago", precoXOF: 2000, receita: false }
  ];

  let farmaciaSelecionada = null;
  let buscaMedicamento = "";
  let carrinhoFarmacia = {};
  let observacaoFarmacia = "";
  let metodoPagFarmacia = "Orange Money";
  let estadoPedidoFarmacia = "IDLE";

  function calcularTotalFarmacia() {
    let subtotal = 0;
    let qtdTotal = 0;
    Object.keys(carrinhoFarmacia).forEach((id) => {
      const qtd = carrinhoFarmacia[id] || 0;
      const item = MEDICAMENTOS_CATALOGO.find((m) => m.id === id);
      if (item && qtd > 0) {
        subtotal += item.precoXOF * qtd;
        qtdTotal += qtd;
      }
    });
    const taxaEntrega = qtdTotal > 0 ? 500 : 0;
    return { subtotal, taxaEntrega, total: subtotal + taxaEntrega, qtdTotal };
  }

  function renderizarFarmaciaUI(wrapper) {
    const { subtotal, taxaEntrega, total, qtdTotal } = calcularTotalFarmacia();

    if (!farmaciaSelecionada) {
      wrapper.innerHTML = `
        <div style="text-align:left;">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:10px;">
            <span style="font-size:11px;font-weight:800;color:#065f46;background:#d1fae5;padding:4px 10px;border-radius:999px;">
              FARMÁCIAS EM BISSAU (${FARMACIAS_BISSAU.length}) · ESCOLHA PARA ENTRAR
            </span>
            <span style="font-size:11px;font-weight:700;color:#92400e;background:#fef3c7;padding:3px 9px;border-radius:999px;">
              Modo Demonstração
            </span>
          </div>

          <div style="display:grid;grid-template-columns:1fr;gap:12px;max-height:66vh;overflow-y:auto;padding-right:2px;">
            ${FARMACIAS_BISSAU.map((f) => {
              const imgUrl = getImagemFarmacia(f);
              return `
              <div style="border:1px solid #e5e7eb;border-radius:14px;overflow:hidden;background:#ffffff;box-shadow:0 2px 8px rgba(0,0,0,0.04);">
                <div style="position:relative;height:132px;background:#e2e8f0;">
                  <img src="${imgUrl}" alt="${f.nome}" style="width:100%;height:100%;object-fit:cover;display:block;" />
                  <span style="position:absolute;top:10px;left:10px;background:rgba(15,23,42,0.85);color:#fff;font-size:11px;font-weight:700;padding:4px 9px;border-radius:999px;">
                    ${f.horario}
                  </span>
                </div>
                <div style="padding:12px;">
                  <div style="font-size:16px;font-weight:800;color:#111827;">${f.nome}</div>
                  <div style="font-size:12px;color:#4b5563;margin-top:2px;">📍 ${f.bairro}</div>
                  <div style="font-size:12px;color:#0f766e;font-weight:600;margin-top:4px;">✓ ${f.destaque}</div>
                  <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-top:10px;">
                    <a href="tel:${f.telefone.replace(/\s+/g, "")}" style="font-size:12px;font-weight:700;color:#2563eb;text-decoration:none;">
                      📞 ${f.telefone}
                    </a>
                    <button type="button" data-entrar-farmacia="${f.id}" style="padding:9px 14px;border:none;border-radius:10px;background:#16a34a;color:#fff;font-size:13px;font-weight:800;cursor:pointer;">
                      Entrar na Farmácia →
                    </button>
                  </div>
                </div>
              </div>
            `;
            }).join("")}
          </div>
        </div>
      `;

      wrapper.querySelectorAll("[data-entrar-farmacia]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const id = btn.getAttribute("data-entrar-farmacia");
          farmaciaSelecionada = FARMACIAS_BISSAU.find((f) => f.id === id) || FARMACIAS_BISSAU[0];
          estadoPedidoFarmacia = "IDLE";
          renderizarFarmaciaUI(wrapper);
        });
      });
      return;
    }

    const filtrados = MEDICAMENTOS_CATALOGO.filter(
      (m) =>
        m.nome.toLowerCase().includes(buscaMedicamento.toLowerCase()) ||
        m.categoria.toLowerCase().includes(buscaMedicamento.toLowerCase())
    );

    wrapper.innerHTML = `
      <div style="text-align:left;max-height:74vh;overflow-y:auto;padding-right:2px;">
        <button type="button" id="btn-voltar-farmacias" style="margin-bottom:10px;padding:7px 12px;border:1px solid #d1d5db;border-radius:9px;background:#f9fafb;color:#111827;font-size:12px;font-weight:700;cursor:pointer;">
          ← Voltar às Farmácias de Bissau
        </button>

        <div style="border-radius:14px;overflow:hidden;border:1px solid #e5e7eb;margin-bottom:12px;background:#fff;">
          <img src="${getImagemFarmacia(farmaciaSelecionada)}" alt="${farmaciaSelecionada.nome}" style="width:100%;height:115px;object-fit:cover;display:block;" />
          <div style="padding:10px 12px;">
            <div style="font-size:16px;font-weight:800;color:#111827;">${farmaciaSelecionada.nome}</div>
            <div style="font-size:12px;color:#4b5563;">📍 ${farmaciaSelecionada.bairro} · 📞 ${farmaciaSelecionada.telefone}</div>
          </div>
        </div>

        <label style="display:block;font-size:12px;font-weight:800;color:#111827;margin-bottom:6px;">
          1. Escolha os medicamentos ou produtos
        </label>
        <input
          id="input-busca-med"
          type="text"
          value="${buscaMedicamento.replace(/"/g, "&quot;")}"
          placeholder="Pesquisar medicamento (ex: Paracetamol, Paludismo, Soro...)"
          style="width:100%;padding:10px;border-radius:10px;border:1px solid #d1d5db;font-size:13px;margin-bottom:10px;box-sizing:border-box;"
        />

        <div style="display:grid;grid-template-columns:1fr;gap:8px;margin-bottom:12px;">
          ${filtrados
            .map((m) => {
              const qtd = carrinhoFarmacia[m.id] || 0;
              return `
              <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;padding:10px;border-radius:11px;border:1px solid ${
                qtd > 0 ? "#16a34a" : "#e5e7eb"
              };background:${qtd > 0 ? "#f0fdf4" : "#fff"};">
                <div style="flex:1;">
                  <div style="font-size:13px;font-weight:700;color:#111827;">${m.nome}</div>
                  <div style="font-size:11px;color:#6b7280;">
                    ${m.categoria} ${m.receita ? "· ⚠️ Pode exigir receita médica" : ""}
                  </div>
                  <div style="font-size:13px;font-weight:800;color:#15803d;margin-top:2px;">${m.precoXOF} XOF</div>
                </div>
                <div style="display:flex;align-items:center;gap:6px;">
                  <button type="button" data-menos-med="${m.id}" style="width:30px;height:30px;border-radius:8px;border:1px solid #d1d5db;background:#fff;font-weight:800;cursor:pointer;">-</button>
                  <span style="min-width:18px;text-align:center;font-size:13px;font-weight:800;">${qtd}</span>
                  <button type="button" data-mais-med="${m.id}" style="width:30px;height:30px;border-radius:8px;border:none;background:#16a34a;color:#fff;font-weight:800;cursor:pointer;">+</button>
                </div>
              </div>
            `;
            })
            .join("")}
        </div>

        <input
          id="input-obs-farmacia"
          type="text"
          value="${observacaoFarmacia.replace(/"/g, "&quot;")}"
          placeholder="Outro medicamento, receita ou ponto de entrega em Bissau..."
          style="width:100%;padding:10px;border-radius:10px;border:1px solid #d1d5db;font-size:13px;margin-bottom:12px;box-sizing:border-box;"
        />

        <div style="padding:12px;border-radius:12px;background:#f8fafc;border:1px solid #e2e8f0;margin-bottom:12px;">
          <div style="display:flex;justify-content:space-between;font-size:12px;color:#475569;">
            <span>Medicamentos (${qtdTotal} itens):</span>
            <span>${subtotal} XOF</span>
          </div>
          <div style="display:flex;justify-content:space-between;font-size:12px;color:#475569;margin-top:4px;">
            <span>Entrega Moto-Estafeta Bissau:</span>
            <span>${taxaEntrega} XOF</span>
          </div>
          <div style="display:flex;justify-content:space-between;font-size:15px;font-weight:800;color:#111827;margin-top:6px;padding-top:6px;border-top:1px solid #cbd5e1;">
            <span>Total a Pagar:</span>
            <span style="color:#15803d;">${total} XOF</span>
          </div>
        </div>

        <label style="display:block;font-size:12px;font-weight:800;color:#111827;margin-bottom:6px;">
          2. Método de Pagamento
        </label>
        <select id="select-pag-farmacia" style="width:100%;padding:10px;border-radius:10px;border:1px solid #d1d5db;font-size:13px;margin-bottom:10px;background:#fff;">
          <option value="Orange Money" ${metodoPagFarmacia === "Orange Money" ? "selected" : ""}>Orange Money</option>
          <option value="Telecel" ${metodoPagFarmacia === "Telecel" ? "selected" : ""}>Telecel</option>
          <option value="Cartão de Débito" ${metodoPagFarmacia === "Cartão de Débito" ? "selected" : ""}>Cartão de Débito / Crédito</option>
        </select>

        ${
          metodoPagFarmacia === "Cartão de Débito"
            ? `
          <div style="padding:10px;border-radius:10px;background:#f8fafc;border:1px solid #cbd5e1;margin-bottom:10px;">
            <input id="farm-cartao-num" type="text" inputmode="numeric" maxlength="19" placeholder="Número do Cartão (16 dígitos)" style="width:100%;padding:9px;border-radius:8px;border:1px solid #cbd5e1;font-size:13px;margin-bottom:8px;box-sizing:border-box;" />
            <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;">
              <input id="farm-cartao-val" type="text" inputmode="numeric" maxlength="5" placeholder="Validade (MM/AA)" style="padding:9px;border-radius:8px;border:1px solid #cbd5e1;font-size:13px;box-sizing:border-box;" />
              <input id="farm-cartao-cvv" type="password" inputmode="numeric" maxlength="3" placeholder="CVV (3 dígitos)" style="padding:9px;border-radius:8px;border:1px solid #cbd5e1;font-size:13px;box-sizing:border-box;" />
            </div>
          </div>
        `
            : `
          <input id="farm-tel-pag" type="tel" placeholder="Número ${metodoPagFarmacia} (+245...)" style="width:100%;padding:10px;border-radius:10px;border:1px solid #d1d5db;font-size:13px;margin-bottom:10px;box-sizing:border-box;" />
        `
        }

        <div id="aviso-erro-farmacia" style="font-size:12px;color:#dc2626;margin-bottom:8px;"></div>

        <button type="button" id="btn-confirmar-farmacia" style="width:100%;padding:13px;border:none;border-radius:12px;background:#16a34a;color:#fff;font-size:15px;font-weight:800;cursor:pointer;">
          Confirmar &amp; Pagar · ${total} XOF
        </button>

        ${
          estadoPedidoFarmacia === "CONFIRMADO"
            ? `
          <div style="margin-top:12px;padding:12px;border-radius:12px;background:#ecfdf5;border:1.5px solid #10b981;color:#065f46;font-size:13px;">
            <strong>✅ Pedido enviado para ${farmaciaSelecionada.nome}!</strong><br/>
            Total: <strong>${total} XOF</strong> via <strong>${metodoPagFarmacia}</strong> (Modo Demonstração). Um estafeta em Bissau fará a recolha e entrega.
          </div>
        `
            : ""
        }
      </div>
    `;

    const btnVoltar = wrapper.querySelector("#btn-voltar-farmacias");
    if (btnVoltar) {
      btnVoltar.addEventListener("click", () => {
        farmaciaSelecionada = null;
        renderizarFarmaciaUI(wrapper);
      });
    }

    const inputBusca = wrapper.querySelector("#input-busca-med");
    if (inputBusca) {
      inputBusca.addEventListener("input", () => {
        buscaMedicamento = inputBusca.value;
        renderizarFarmaciaUI(wrapper);
        const novoInput = wrapper.querySelector("#input-busca-med");
        if (novoInput) {
          novoInput.focus();
          novoInput.setSelectionRange(novoInput.value.length, novoInput.value.length);
        }
      });
    }

    wrapper.querySelectorAll("[data-mais-med]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const id = btn.getAttribute("data-mais-med");
        carrinhoFarmacia[id] = (carrinhoFarmacia[id] || 0) + 1;
        renderizarFarmaciaUI(wrapper);
      });
    });

    wrapper.querySelectorAll("[data-menos-med]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const id = btn.getAttribute("data-menos-med");
        if ((carrinhoFarmacia[id] || 0) > 0) {
          carrinhoFarmacia[id] -= 1;
        }
        renderizarFarmaciaUI(wrapper);
      });
    });

    const inputObs = wrapper.querySelector("#input-obs-farmacia");
    if (inputObs) {
      inputObs.addEventListener("input", () => {
        observacaoFarmacia = inputObs.value;
      });
    }

    const selPag = wrapper.querySelector("#select-pag-farmacia");
    if (selPag) {
      selPag.addEventListener("change", () => {
        metodoPagFarmacia = selPag.value;
        renderizarFarmaciaUI(wrapper);
      });
    }

    const cNum = wrapper.querySelector("#farm-cartao-num");
    if (cNum) {
      cNum.addEventListener("input", () => {
        const d = cNum.value.replace(/\D/g, "").slice(0, 16);
        cNum.value = d.replace(/(\d{4})(?=\d)/g, "$1 ");
      });
    }

    const cVal = wrapper.querySelector("#farm-cartao-val");
    if (cVal) {
      cVal.addEventListener("input", () => {
        const d = cVal.value.replace(/\D/g, "").slice(0, 4);
        cVal.value = d.length > 2 ? `${d.slice(0, 2)}/${d.slice(2)}` : d;
      });
    }

    const cCvv = wrapper.querySelector("#farm-cartao-cvv");
    if (cCvv) {
      cCvv.addEventListener("input", () => {
        cCvv.value = cCvv.value.replace(/\D/g, "").slice(0, 3);
      });
    }

    const btnConfirmar = wrapper.querySelector("#btn-confirmar-farmacia");
    if (btnConfirmar) {
      btnConfirmar.addEventListener("click", () => {
        const avisoErro = wrapper.querySelector("#aviso-erro-farmacia");
        const { total: totalFinal, qtdTotal: qtd } = calcularTotalFarmacia();

        if (qtd === 0 && !observacaoFarmacia.trim()) {
          if (avisoErro) avisoErro.textContent = "Selecione pelo menos 1 medicamento ou escreva o pedido no campo acima.";
          return;
        }

        let telRef = (wrapper.querySelector("#farm-tel-pag")?.value || "").trim();
        if (metodoPagFarmacia === "Cartão de Débito") {
          const n = (wrapper.querySelector("#farm-cartao-num")?.value || "").replace(/\D/g, "");
          const cv = (wrapper.querySelector("#farm-cartao-cvv")?.value || "").replace(/\D/g, "");
          if (n.length !== 16 || cv.length !== 3) {
            if (avisoErro) avisoErro.textContent = "Preencha os 16 dígitos do cartão de débito e o CVV de 3 dígitos.";
            return;
          }
          telRef = `Cartão **** ${n.slice(-4)}`;
        }

        const resumoItens = Object.keys(carrinhoFarmacia)
          .filter((id) => carrinhoFarmacia[id] > 0)
          .map((id) => {
            const m = MEDICAMENTOS_CATALOGO.find((x) => x.id === id);
            return `${carrinhoFarmacia[id]}x ${m ? m.nome : id}`;
          })
          .join(", ");

        if (typeof window.iniciarPagamentoComComissao === "function") {
          window.iniciarPagamentoComComissao({
            categoria: "farmacia",
            servico: farmaciaSelecionada.nome,
            clienteNome: "Cliente Farmácia Bissau",
            clienteEmail: "",
            clienteTelefone: telRef || "+245000000000",
            detalhes: `${resumoItens}${observacaoFarmacia ? " | Obs: " + observacaoFarmacia : ""}`,
            valorBaseXOF: totalFinal || 1500,
            metodoPagamento: `${metodoPagFarmacia} [DEMO]`
          }).catch(() => {});
        }

        estadoPedidoFarmacia = "CONFIRMADO";
        renderizarFarmaciaUI(wrapper);
      });
    }
  }

  function limparFarmaciaDeOutrosModais() {
    document.querySelectorAll("#superapp-farmacia-moderna").forEach((el) => {
      const box = el.parentElement;
      if (!box) {
        el.remove();
        return;
      }
      const cabecalho = box.children[0] ? (box.children[0].textContent || "").trim() : "";
      const ehModalFarmacia = /farm[áa]cias\s+principais\s+em\s+bissau/i.test(cabecalho);
      if (!ehModalFarmacia) {
        Array.from(box.children).forEach((ch) => {
          if (ch !== el) ch.style.display = "";
        });
        box.removeAttribute("data-farmacia-modernizada");
        el.remove();
      }
    });
  }

  function modernizarModalFarmacias() {
    limparFarmaciaDeOutrosModais();

    const elementos = Array.from(document.querySelectorAll("h1, h2, h3, h4, p, div, span, button"));
    const tituloModal = elementos.find((el) => {
      if (el.id === "superapp-farmacia-moderna" || el.closest("#superapp-farmacia-moderna")) return false;
      const t = (el.textContent || "").replace(/\s+/g, " ").trim();
      if (!t || t.length > 60) return false;
      if (/apartamento|mercado|loja|restaurante|conveni[eê]ncia|hotel/i.test(t)) return false;
      return /farm[áa]cias\s+principais\s+em\s+bissau/i.test(t);
    });
    if (!tituloModal) return;

    let modalBox = tituloModal.parentElement;
    for (let i = 0; i < 6 && modalBox && modalBox.parentElement; i++) {
      const cabecalho = modalBox.children[0] ? (modalBox.children[0].textContent || "").trim() : "";
      if (/apartamento|mercado|loja|restaurante|conveni[eê]ncia|hotel/i.test(cabecalho)) {
        return;
      }
      if (modalBox.querySelector("select") || /confirmar\s*&\s*pagar|anterior|seguinte/i.test(modalBox.textContent || "")) {
        break;
      }
      modalBox = modalBox.parentElement;
    }
    if (!modalBox || modalBox.querySelector("#superapp-farmacia-moderna")) return;

    modalBox.setAttribute("data-farmacia-modernizada", "1");

    Array.from(modalBox.children).forEach((child) => {
      if (child.contains(tituloModal)) return;
      if (/^cancelar$/i.test((child.textContent || "").trim())) return;
      child.style.display = "none";
    });

    const wrapper = document.createElement("div");
    wrapper.id = "superapp-farmacia-moderna";
    modalBox.insertBefore(wrapper, modalBox.children[1] || null);
    renderizarFarmaciaUI(wrapper);
  }

  // =========================================================================
  // 3. SISTEMA DE MOBILIDADE E PEDIDO DE VIAGEM (55 ROTAS DGVTT + SUPABASE)
  // =========================================================================
  const GRUPOS_ROTAS_DGVTT = [
    {
      grupo: "📍 Partidas: Centro da Cidade (Praça / Centro)",
      rotas: [
        { nome: "Cidade → Mercado de Bandim", baseXOF: 225 },
        { nome: "Cidade → Cristo Redentor", baseXOF: 250 },
        { nome: "Cidade → Belém / Missira", baseXOF: 325 },
        { nome: "Cidade → Bairro d'Ajuda 1º e 2º fase", baseXOF: 350 },
        { nome: "Cidade → Hospital 3 de Agosto", baseXOF: 375 },
        { nome: "Cidade → Bairro Internacional", baseXOF: 425 },
        { nome: "Cidade → Hotel Emb. América", baseXOF: 200 },
        { nome: "Cidade → Bairro Militar / Prédio Nino", baseXOF: 450 },
        { nome: "Cidade → Bairro Militar Somec", baseXOF: 475 },
        { nome: "Cidade → B. Militar / Terminal TUB", baseXOF: 525 },
        { nome: "Cidade → Brá / Seminário", baseXOF: 550 },
        { nome: "Cidade → Paragem Central", baseXOF: 475 },
        { nome: "Cidade → Guimetal", baseXOF: 525 },
        { nome: "Cidade → São Paulo", baseXOF: 550 },
        { nome: "Cidade → Háfia / Cruzamento", baseXOF: 575 },
        { nome: "Cidade → Paragem Manjaco", baseXOF: 650 },
        { nome: "Cidade → Rotunda do Aeroporto", baseXOF: 675 },
        { nome: "Cidade → Aeroporto", baseXOF: 700 },
        { nome: "Cidade → Base Aérea / PRAKLAS", baseXOF: 750 },
        { nome: "Cidade → Bissalanca Poilão", baseXOF: 800 },
        { nome: "Cidade → Enterramento", baseXOF: 200 },
        { nome: "Cidade → STENACKS / Safim", baseXOF: 950 },
        { nome: "Cidade → ENA (CENFA)", baseXOF: 650 },
        { nome: "Cidade → Av. Brasil", baseXOF: 700 },
        { nome: "Cidade → Paulo Barros", baseXOF: 775 },
        { nome: "Cidade → Caracol", baseXOF: 175 },
        { nome: "Cidade → Padaria Nhonho", baseXOF: 250 },
        { nome: "Cidade → Zona 7", baseXOF: 275 },
        { nome: "Cidade → Bairro Plano", baseXOF: 325 },
        { nome: "Cidade → Bairro Ministro", baseXOF: 375 },
        { nome: "Cidade → SHEL Quelelê", baseXOF: 425 },
        { nome: "Cidade → Sobrade", baseXOF: 475 },
        { nome: "Cidade → Ponta Neto", baseXOF: 525 },
        { nome: "Cidade → Bôr / Terminal TUB", baseXOF: 550 },
        { nome: "Cidade → Aldeia SOS", baseXOF: 575 },
        { nome: "Cidade → Cemitério de N'hala", baseXOF: 600 },
        { nome: "Cidade → Bairro Bissack (Ponte Cibe)", baseXOF: 275 },
        { nome: "Cidade → Bissack / Terminal TUB", baseXOF: 325 },
        { nome: "Cidade → Estado Major / QG", baseXOF: 275 },
        { nome: "Cidade → Igreja Católica de Antula", baseXOF: 450 },
        { nome: "Cidade → Pluba / Abílio Santos", baseXOF: 475 },
        { nome: "Cidade → Pefine", baseXOF: 650 },
        { nome: "Cidade → Estádio 24 de Setembro", baseXOF: 800 }
      ]
    },
    {
      grupo: "📍 Partidas: Mercado de Bandim",
      rotas: [
        { nome: "Mercado Bandim → SHEL / Palmeiras", baseXOF: 225 },
        { nome: "Mercado Bandim → Chapa de Bissau", baseXOF: 275 },
        { nome: "Mercado Bandim → Bairro d'Ajuda", baseXOF: 325 },
        { nome: "Mercado Bandim → Hospital 3 de Agosto", baseXOF: 350 },
        { nome: "Mercado Bandim → Bairro Internacional", baseXOF: 375 },
        { nome: "Mercado Bandim → Bairro Militar Prédio Nino", baseXOF: 450 },
        { nome: "Mercado Bandim → Bº Militar / Terminal TUB", baseXOF: 525 },
        { nome: "Mercado Bandim → Paragem Central", baseXOF: 550 },
        { nome: "Mercado Bandim → Enterramento", baseXOF: 575 },
        { nome: "Mercado Bandim → Seminário Brá", baseXOF: 650 },
        { nome: "Mercado Bandim → Aeroporto", baseXOF: 325 },
        { nome: "Mercado Bandim → Safim", baseXOF: 550 }
      ]
    }
  ];

  const TODAS_ROTAS = GRUPOS_ROTAS_DGVTT.flatMap((g) => g.rotas);

  const VEICULOS = [
    { id: "TAXI", rotulo: "TAXI", nome: "Táxi Oficial", emoji: "🚕", mult: 2.0 },
    { id: "PRIVADO", rotulo: "CARRO PRIVADO", nome: "Carro Privado", emoji: "🚗", mult: 2.6 },
    { id: "MOTO", rotulo: "MOTO-TAXI", nome: "Moto-Táxi", emoji: "🏍️", mult: 1.4 }
  ];

  const METODOS_PAGAMENTO = ["Orange Money", "Telecel", "Cartão", "Dinheiro Vivo"];

  const MOTORISTAS_DEMO_POR_TIPO = {
    TAXI: [
      { nomeCompleto: "Amadu Baldé (Demo)", modeloVeiculo: "Toyota Corolla Azul/Branco", placaVeiculo: "GB-204-TX", telefone: "+245955000101", origem: "Demo" },
      { nomeCompleto: "Mamadú Djaló (Demo)", modeloVeiculo: "Mercedes 190 Azul/Branco", placaVeiculo: "GB-512-TX", telefone: "+245955000102", origem: "Demo" }
    ],
    PRIVADO: [
      { nomeCompleto: "Fátima Djassi (Demo)", modeloVeiculo: "Hyundai i10 Cinza", placaVeiculo: "GB-819-PR", telefone: "+245955000202", origem: "Demo" },
      { nomeCompleto: "Carlos Mendes (Demo)", modeloVeiculo: "Toyota Yaris Branco", placaVeiculo: "GB-630-PR", telefone: "+245955000203", origem: "Demo" }
    ],
    MOTO: [
      { nomeCompleto: "Braima Camará (Demo)", modeloVeiculo: "Haojue 125cc Vermelha", placaVeiculo: "GB-441-MT", telefone: "+245955000303", origem: "Demo" },
      { nomeCompleto: "Suleimane Embaló (Demo)", modeloVeiculo: "Sanlg 125cc Preta", placaVeiculo: "GB-778-MT", telefone: "+245955000304", origem: "Demo" }
    ]
  };

  let rotaAtual = TODAS_ROTAS[0];
  let veiculoAtual = VEICULOS[0];
  let metodoAtual = "Orange Money";
  let listaMotoristasDisponiveis = [];
  let indiceMotoristaAtual = 0;
  let motoristaAtribuido = null;
  let avisoTrocaMotorista = "";
  let mensagemRapida = "Olá! Estou no ponto de referência em Bissau.";
  let faseViagem = "IDLE";
  let timerCrono = null;
  let timerEtapa1 = null;
  let timerEtapa2 = null;
  let segundos = 0;

  function calcularPrecoXOF() {
    return Math.round(rotaAtual.baseXOF * veiculoAtual.mult);
  }

  function limparTimers() {
    if (timerCrono) clearInterval(timerCrono);
    if (timerEtapa1) clearTimeout(timerEtapa1);
    if (timerEtapa2) clearTimeout(timerEtapa2);
    timerCrono = null;
    timerEtapa1 = null;
    timerEtapa2 = null;
  }

  function formatarTempo(seg) {
    const mm = String(Math.floor(seg / 60)).padStart(2, "0");
    const ss = String(seg % 60).padStart(2, "0");
    return `${mm}:${ss}`;
  }

  function normalizarMotoristaLinha(row) {
    if (!row || typeof row !== "object") return null;
    return {
      nomeCompleto: String(row.nome_completo || row.nome || row.full_name || "Condutor Registado").trim(),
      modeloVeiculo: String(row.modelo_veiculo || row.modelo_carro || row.modelo || "Veículo Registado").trim(),
      placaVeiculo: String(row.placa_veiculo || row.matricula || row.placa || "Sem matrícula").trim(),
      telefone: String(row.telefone || row.phone || "").trim(),
      origem: "Supabase"
    };
  }

  async function carregarListaMotoristas(tipoVeiculoId) {
    const listaDemo = MOTORISTAS_DEMO_POR_TIPO[tipoVeiculoId] || MOTORISTAS_DEMO_POR_TIPO.TAXI;
    try {
      const client = window.supabaseClient || window.sb || (window.supabase && typeof window.supabase.from === "function" ? window.supabase : null);
      if (client && typeof client.from === "function") {
        const { data, error } = await client.from("motoristas").select("*").limit(50);
        if (!error && Array.isArray(data) && data.length > 0) {
          const filtrados = data.filter((m) => {
            const dispOk = m.disponivel === undefined || m.disponivel === null || m.disponivel === true;
            const aprovOk = m.aprovado === undefined || m.aprovado === null || m.aprovado === true;
            const serv = String(m.tipo_servico || m.tipo_veiculo || m.categoria || "").toUpperCase();
            if (!dispOk || !aprovOk) return false;
            if (!serv) return true;
            if (tipoVeiculoId === "MOTO") return serv.includes("MOTO");
            if (tipoVeiculoId === "PRIVADO") return serv.includes("PRIV") || serv.includes("CARRO");
            return serv.includes("TAXI") && !serv.includes("MOTO");
          });
          const base = filtrados.length > 0 ? filtrados : data;
          const normalizados = base.map(normalizarMotoristaLinha).filter(Boolean);
          if (normalizados.length > 0) return normalizados;
        }
      }
    } catch (_) {}
    return listaDemo;
  }

  function iniciarSequenciaEtapas(container) {
    limparTimers();
    faseViagem = "PROCURANDO";
    segundos = 0;
    renderizarPainel(container);

    timerCrono = setInterval(() => {
      segundos += 1;
      const elCrono = container.querySelector("#cronometro-viagem-v17");
      if (elCrono) elCrono.textContent = formatarTempo(segundos);
    }, 1000);

    timerEtapa1 = setTimeout(() => {
      if (faseViagem === "PROCURANDO") {
        faseViagem = "ENCONTRADO";
        renderizarPainel(container);
        timerEtapa2 = setTimeout(() => {
          if (faseViagem === "ENCONTRADO") {
            faseViagem = "EM_CURSO";
            renderizarPainel(container);
          }
        }, 4500);
      }
    }, 3000);
  }

  function refrescarMapaBissau() {
    [window.map, window.mapa, window.mapaBissau, window.leafletMap].forEach((m) => {
      if (m && typeof m.invalidateSize === "function") setTimeout(() => m.invalidateSize(), 120);
    });
    document.querySelectorAll("[id*='map'], [class*='map'], .leaflet-container").forEach((el) => {
      if (el.id === "superapp-painel-viagem") return;
      const cs = window.getComputedStyle(el);
      if (cs.display === "none" || cs.visibility === "hidden") {
        el.style.display = "block";
        el.style.visibility = "visible";
      }
      if (el.clientHeight < 220) el.style.minHeight = "260px";
    });
  }

  function renderizarOpcoesRotas() {
    return GRUPOS_ROTAS_DGVTT.map(
      (grupo) => `
        <optgroup label="${grupo.grupo}">
          ${grupo.rotas.map((r) => `<option value="${r.baseXOF}" data-rota="${r.nome.replace(/"/g, "&quot;")}" ${r.nome === rotaAtual.nome ? "selected" : ""}>${r.nome} (${r.baseXOF} XOF)</option>`).join("")}
        </optgroup>
      `
    ).join("");
  }

  function renderizarCamposPagamento() {
    if (metodoAtual === "Dinheiro Vivo") {
      return `
        <div style="margin-bottom:12px;padding:12px;border-radius:12px;background:#f0fdf4;border:1px solid #86efac;">
          <div style="font-size:13px;font-weight:700;color:#166534;margin-bottom:4px;">💵 Pagamento em Dinheiro Vivo ao condutor</div>
          <div style="font-size:12px;color:#374151;">Não precisa de número de conta nem cartão. O valor final será pago em dinheiro vivo (XOF) diretamente ao condutor.</div>
        </div>
      `;
    }
    if (metodoAtual === "Cartão") {
      return `
        <div style="margin-bottom:12px;padding:12px;border-radius:12px;background:#f8fafc;border:1px solid #cbd5e1;">
          <label style="display:block;font-size:12px;font-weight:700;color:#1e293b;margin-bottom:6px;">Número do cartão (16 dígitos)</label>
          <input id="input-cartao-numero-v17" type="text" inputmode="numeric" maxlength="19" placeholder="0000 0000 0000 0000" style="width:100%;padding:11px;border-radius:10px;border:1px solid #cbd5e1;font-size:14px;letter-spacing:1px;margin-bottom:10px;box-sizing:border-box;background:#fff;" />
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;">
            <div>
              <label style="display:block;font-size:11px;font-weight:700;color:#334155;margin-bottom:4px;">Validade (MM/AA)</label>
              <input id="input-cartao-validade-v17" type="text" inputmode="numeric" maxlength="5" placeholder="MM/AA" style="width:100%;padding:10px;border-radius:10px;border:1px solid #cbd5e1;font-size:13px;box-sizing:border-box;background:#fff;" />
            </div>
            <div>
              <label style="display:block;font-size:11px;font-weight:700;color:#334155;margin-bottom:4px;">Código secreto (3 dígitos)</label>
              <input id="input-cartao-cvv-v17" type="password" inputmode="numeric" maxlength="3" placeholder="123" style="width:100%;padding:10px;border-radius:10px;border:1px solid #cbd5e1;font-size:13px;box-sizing:border-box;background:#fff;" />
            </div>
          </div>
          <div id="aviso-cartao-v17" style="font-size:11px;color:#b45309;margin-top:8px;">Modo Demonstração: simulação local de cartão (não introduza dados reais).</div>
        </div>
      `;
    }
    return `<input id="input-tel-v17" type="tel" placeholder="+245 955..." style="width:100%;padding:11px;border-radius:10px;border:1px solid #d1d5db;font-size:13px;margin-bottom:12px;box-sizing:border-box;" />`;
  }

  function renderizarCartaoMotorista() {
    const fallback = (MOTORISTAS_DEMO_POR_TIPO[veiculoAtual.id] || MOTORISTAS_DEMO_POR_TIPO.TAXI)[0];
    const mot = motoristaAtribuido || fallback;
    const totalDisponiveis = listaMotoristasDisponiveis.length || 1;
    const telLimpo = (mot.telefone || "").replace(/[^\d+]/g, "");
    const telDigitos = (mot.telefone || "").replace(/\D/g, "");
    const textoMsg = encodeURIComponent(`Olá ${mot.nomeCompleto}, estou na rota ${rotaAtual.nome} (${veiculoAtual.nome}). ${mensagemRapida}`);

    return `
      <div style="margin-top:12px;margin-bottom:12px;padding:12px;border-radius:12px;background:#ffffff;border:1px solid #d1d5db;">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;margin-bottom:6px;">
          <span style="font-size:11px;font-weight:700;color:#1d4ed8;text-transform:uppercase;">Dados do Motorista (${mot.origem} · ${indiceMotoristaAtual + 1}/${totalDisponiveis})</span>
          <span style="font-size:11px;font-weight:700;color:#111827;background:#f3f4f6;padding:2px 8px;border-radius:999px;">${mot.placaVeiculo}</span>
        </div>
        <div style="font-size:15px;font-weight:800;color:#111827;">${mot.nomeCompleto}</div>
        <div style="font-size:13px;color:#374151;margin-top:2px;"><strong>Veículo:</strong> ${mot.modeloVeiculo} · <strong>Matrícula:</strong> ${mot.placaVeiculo}</div>
        <div style="font-size:12px;color:#6b7280;margin-top:2px;"><strong>Telefone:</strong> ${mot.telefone || "Não informado"}</div>

        <div style="margin-top:10px;">
          <label style="display:block;font-size:11px;font-weight:700;color:#374151;margin-bottom:4px;">Mensagem caso o motorista atrase ou não encontre si:</label>
          <input id="input-msg-motorista-v17" type="text" value="${mensagemRapida.replace(/"/g, "&quot;")}" style="width:100%;padding:9px;border-radius:9px;border:1px solid #d1d5db;font-size:12px;box-sizing:border-box;margin-bottom:8px;" />
          <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:6px;margin-bottom:8px;">
            <a href="${telLimpo ? `tel:${telLimpo}` : "javascript:void(0)"}" style="text-align:center;text-decoration:none;padding:9px 6px;border-radius:9px;background:#16a34a;color:#fff;font-size:12px;font-weight:700;">📞 Ligar</a>
            <a id="link-wa-v17" href="${telDigitos ? `https://wa.me/${telDigitos}?text=${textoMsg}` : "https://wa.me/?text=" + textoMsg}" target="_blank" rel="noopener noreferrer" style="text-align:center;text-decoration:none;padding:9px 6px;border-radius:9px;background:#0f766e;color:#fff;font-size:12px;font-weight:700;">💬 WhatsApp</a>
            <a id="link-sms-v17" href="${telLimpo ? `sms:${telLimpo}?body=${textoMsg}` : "javascript:void(0)"}" style="text-align:center;text-decoration:none;padding:9px 6px;border-radius:9px;background:#2563eb;color:#fff;font-size:12px;font-weight:700;">✉️ SMS</a>
          </div>
          <button type="button" id="btn-trocar-motorista-v17" style="width:100%;padding:9px;border-radius:9px;border:1px solid #d97706;background:#fffbeb;color:#92400e;font-size:12px;font-weight:700;cursor:pointer;">🔄 Motorista demorou ou não atende? Tentar outro disponível</button>
          ${avisoTrocaMotorista ? `<div style="font-size:11px;color:#b45309;margin-top:6px;">${avisoTrocaMotorista}</div>` : ""}
        </div>
      </div>
    `;
  }

  function renderizarBlocoEstado(preco) {
    if (faseViagem === "PROCURANDO" || faseViagem === "ENCONTRADO" || faseViagem === "EM_CURSO") {
      const fallback = (MOTORISTAS_DEMO_POR_TIPO[veiculoAtual.id] || MOTORISTAS_DEMO_POR_TIPO.TAXI)[0];
      const mot = motoristaAtribuido || fallback;
      const titulo = faseViagem === "PROCURANDO" ? `A procurar ${veiculoAtual.nome} disponível em Bissau...` : faseViagem === "ENCONTRADO" ? `Motorista encontrado: ${mot.nomeCompleto} (${mot.placaVeiculo}) · A caminho...` : `Viagem em curso com ${mot.nomeCompleto} (${veiculoAtual.nome})`;
      const fundo = faseViagem === "EM_CURSO" ? "#ecfdf5" : "#fffbeb";
      const borda = faseViagem === "EM_CURSO" ? "#10b981" : "#f59e0b";

      return `
        <div style="margin-top:16px;padding:16px;border-radius:12px;background:${fundo};border:1.5px solid ${borda};">
          <div style="font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:0.4px;color:#92400e;margin-bottom:6px;">Modo Demonstração / Parcerias em Ativação</div>
          <div style="font-size:16px;font-weight:800;color:#111827;margin-bottom:6px;">${titulo}</div>
          <div style="font-size:13px;color:#374151;margin-bottom:8px;"><strong>Valor:</strong> ${preco} XOF (${veiculoAtual.rotulo} · ${metodoAtual}) · <strong>Rota:</strong> ${rotaAtual.nome}</div>
          <div style="display:flex;gap:8px;flex-wrap:wrap;font-size:12px;margin-bottom:10px;">
            <span style="padding:4px 8px;border-radius:999px;background:#fef3c7;font-weight:700;">1. A procurar motorista</span>
            <span style="padding:4px 8px;border-radius:999px;background:${faseViagem !== "PROCURANDO" ? "#d1fae5" : "#f3f4f6"};font-weight:700;">2. A caminho</span>
            <span style="padding:4px 8px;border-radius:999px;background:${faseViagem === "EM_CURSO" ? "#d1fae5" : "#f3f4f6"};font-weight:700;">3. Viagem em curso</span>
          </div>
          ${faseViagem !== "PROCURANDO" ? renderizarCartaoMotorista() : ""}
          <div id="cronometro-viagem-v17" style="font-size:22px;font-weight:800;color:#b45309;margin-bottom:12px;">${formatarTempo(segundos)}</div>
          <button type="button" id="btn-cancelar-v17" style="width:100%;padding:12px;border:none;border-radius:10px;background:#dc2626;color:#fff;font-weight:700;font-size:14px;cursor:pointer;">Cancelar Viagem &amp; Reembolso Imediato (Modo Demo)</button>
          <div style="font-size:11px;color:#6b7280;margin-top:8px;">Regra de reembolso: cancelamento antes da chegada ou sem motorista disponível devolve 100% do valor simulado sem taxa.</div>
        </div>
      `;
    }
    if (faseViagem === "CANCELADA") {
      return `<div style="margin-top:16px;padding:14px;border-radius:12px;background:#fef2f2;border:1px solid #fca5a5;color:#991b1b;font-size:14px;"><strong>Viagem cancelada.</strong> Nenhum valor real foi cobrado (Modo Demonstração). Pode escolher outro veículo ou rota acima.</div>`;
    }
    return "";
  }

  function renderizarPainel(container) {
    const preco = calcularPrecoXOF();
    const comissaoEstimada = Math.round(preco * 0.1);

    window.__veiculoSelecionado = { nome: veiculoAtual.nome, tipo: veiculoAtual.rotulo, precoXOF: preco };

    container.innerHTML = `
      <div style="background:#ffffff;border:1px solid #e5e7eb;border-radius:14px;padding:16px;box-shadow:0 2px 10px rgba(0,0,0,0.04);">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:12px;">
          <span style="font-size:12px;font-weight:700;color:#065f46;background:#d1fae5;padding:4px 10px;border-radius:999px;">3 PASSOS RÁPIDOS · ROTA OFICIAL DGVTT BISSAU</span>
          <span style="font-size:11px;font-weight:700;color:#92400e;background:#fef3c7;padding:4px 10px;border-radius:999px;">Modo Demonstração / Parcerias em Ativação</span>
        </div>

        <label style="display:block;font-size:12px;font-weight:700;color:#374151;margin-bottom:6px;">1. Escolha para onde quer ir e o ponto de referência</label>
        <select id="select-rota-v17" style="width:100%;padding:11px;border-radius:10px;border:1px solid #d1d5db;font-size:14px;margin-bottom:10px;background:#fff;">${renderizarOpcoesRotas()}</select>
        <input id="input-ref-v17" type="text" placeholder="Ponto de referência (ex: Perto do Mercado, portão...)" style="width:100%;padding:11px;border-radius:10px;border:1px solid #d1d5db;font-size:14px;margin-bottom:14px;box-sizing:border-box;" />

        <label style="display:block;font-size:12px;font-weight:700;color:#374151;margin-bottom:6px;">2. Escolha o veículo (preço final do veículo selecionado)</label>
        <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-bottom:14px;">
          ${VEICULOS.map((v) => {
            const ativo = v.id === veiculoAtual.id;
            const p = Math.round(rotaAtual.baseXOF * v.mult);
            return `
              <button type="button" data-veiculo-v17="${v.id}" style="padding:12px 8px;border-radius:12px;cursor:pointer;text-align:center;border:${ativo ? "2px solid #16a34a" : "1px solid #d1d5db"};background:${ativo ? "#f0fdf4" : "#ffffff"};">
                <div style="font-size:18px;">${v.emoji}</div>
                <div style="font-size:12px;font-weight:700;color:#111827;margin-top:2px;">${v.nome}</div>
                <div style="font-size:15px;font-weight:800;color:#111827;margin-top:4px;">${p} XOF</div>
              </button>
            `;
          }).join("")}
        </div>

        <div style="padding:12px;border-radius:12px;background:#f9fafb;border:1px solid #e5e7eb;margin-bottom:14px;">
          <div style="display:flex;justify-content:space-between;font-size:14px;font-weight:700;color:#111827;">
            <span>Total (${veiculoAtual.nome}):</span>
            <span style="color:#15803d;font-size:17px;">${preco} XOF</span>
          </div>
          <div style="font-size:11px;color:#6b7280;margin-top:4px;">Rota base: ${rotaAtual.nome} (${rotaAtual.baseXOF} XOF) · Comissão estimada da plataforma: ~${comissaoEstimada} XOF.</div>
        </div>

        <label style="display:block;font-size:12px;font-weight:700;color:#374151;margin-bottom:6px;">3. Método e dados para confirmar o pedido</label>
        <select id="select-metodo-v17" style="width:100%;padding:11px;border-radius:10px;border:1px solid #d1d5db;font-size:13px;margin-bottom:10px;background:#fff;">
          ${METODOS_PAGAMENTO.map((m) => `<option value="${m}" ${metodoAtual === m ? "selected" : ""}>${m}</option>`).join("")}
        </select>

        ${renderizarCamposPagamento()}

        <button type="button" id="btn-pedir-v17" style="width:100%;padding:14px;border:none;border-radius:12px;background:#16a34a;color:#ffffff;font-weight:800;font-size:15px;cursor:pointer;">Pedir ${veiculoAtual.nome} · ${preco} XOF</button>

        ${renderizarBlocoEstado(preco)}
      </div>
    `;

    const selRota = container.querySelector("#select-rota-v17");
    if (selRota) {
      selRota.addEventListener("change", () => {
        const opt = selRota.options[selRota.selectedIndex];
        rotaAtual = TODAS_ROTAS.find((r) => r.nome === opt?.getAttribute("data-rota")) || TODAS_ROTAS[0];
        renderizarPainel(container);
      });
    }

    container.querySelectorAll("[data-veiculo-v17]").forEach((btn) => {
      btn.addEventListener("click", () => {
        veiculoAtual = VEICULOS.find((v) => v.id === btn.getAttribute("data-veiculo-v17")) || VEICULOS[0];
        renderizarPainel(container);
      });
    });

    const selMetodo = container.querySelector("#select-metodo-v17");
    if (selMetodo) {
      selMetodo.addEventListener("change", () => {
        metodoAtual = selMetodo.value || "Orange Money";
        renderizarPainel(container);
      });
    }

    const inputNumCartao = container.querySelector("#input-cartao-numero-v17");
    if (inputNumCartao) {
      inputNumCartao.addEventListener("input", () => {
        const digitos = inputNumCartao.value.replace(/\D/g, "").slice(0, 16);
        inputNumCartao.value = digitos.replace(/(\d{4})(?=\d)/g, "$1 ");
      });
    }

    const inputValidade = container.querySelector("#input-cartao-validade-v17");
    if (inputValidade) {
      inputValidade.addEventListener("input", () => {
        const digitos = inputValidade.value.replace(/\D/g, "").slice(0, 4);
        inputValidade.value = digitos.length > 2 ? `${digitos.slice(0, 2)}/${digitos.slice(2)}` : digitos;
      });
    }

    const inputCvv = container.querySelector("#input-cartao-cvv-v17");
    if (inputCvv) {
      inputCvv.addEventListener("input", () => {
        inputCvv.value = inputCvv.value.replace(/\D/g, "").slice(0, 3);
      });
    }

    const inputMsg = container.querySelector("#input-msg-motorista-v17");
    if (inputMsg) {
      inputMsg.addEventListener("input", () => {
        mensagemRapida = inputMsg.value;
        const fallback = (MOTORISTAS_DEMO_POR_TIPO[veiculoAtual.id] || MOTORISTAS_DEMO_POR_TIPO.TAXI)[0];
        const mot = motoristaAtribuido || fallback;
        const telDigitos = (mot.telefone || "").replace(/\D/g, "");
        const telLimpo = (mot.telefone || "").replace(/[^\d+]/g, "");
        const textoEncoded = encodeURIComponent(`Olá ${mot.nomeCompleto}, estou na rota ${rotaAtual.nome} (${veiculoAtual.nome}). ${mensagemRapida}`);
        const wa = container.querySelector("#link-wa-v17");
        const sms = container.querySelector("#link-sms-v17");
        if (wa) wa.href = telDigitos ? `https://wa.me/${telDigitos}?text=${textoEncoded}` : "https://wa.me/?text=" + textoEncoded;
        if (sms && telLimpo) sms.href = `sms:${telLimpo}?body=${textoEncoded}`;
      });
    }

    const btnTrocar = container.querySelector("#btn-trocar-motorista-v17");
    if (btnTrocar) {
      btnTrocar.addEventListener("click", () => {
        if (!listaMotoristasDisponiveis.length) return;
        if (listaMotoristasDisponiveis.length === 1) {
          avisoTrocaMotorista = "Só existe 1 motorista disponível nesta categoria neste momento.";
          renderizarPainel(container);
          return;
        }
        indiceMotoristaAtual = (indiceMotoristaAtual + 1) % listaMotoristasDisponiveis.length;
        motoristaAtribuido = listaMotoristasDisponiveis[indiceMotoristaAtual];
        avisoTrocaMotorista = `Novo motorista solicitado (${indiceMotoristaAtual + 1} de ${listaMotoristasDisponiveis.length}).`;
        iniciarSequenciaEtapas(container);
      });
    }

    const btnPedir = container.querySelector("#btn-pedir-v17");
    if (btnPedir) {
      btnPedir.addEventListener("click", async () => {
        let referenciaCliente = (container.querySelector("#input-tel-v17")?.value || "").trim();

        if (metodoAtual === "Dinheiro Vivo") {
          referenciaCliente = "Dinheiro Vivo ao condutor";
        } else if (metodoAtual === "Cartão") {
          const numLimpo = (container.querySelector("#input-cartao-numero-v17")?.value || "").replace(/\D/g, "");
          const cvvLimpo = (container.querySelector("#input-cartao-cvv-v17")?.value || "").replace(/\D/g, "");
          const aviso = container.querySelector("#aviso-cartao-v17");

          if (numLimpo.length !== 16 || cvvLimpo.length !== 3) {
            if (aviso) {
              aviso.style.color = "#dc2626";
              aviso.textContent = "Preencha os 16 dígitos do cartão e o código secreto de 3 dígitos (CVV).";
            }
            return;
          }
          referenciaCliente = `Cartão **** ${numLimpo.slice(-4)}`;
        }

        avisoTrocaMotorista = "";
        listaMotoristasDisponiveis = await carregarListaMotoristas(veiculoAtual.id);
        indiceMotoristaAtual = 0;
        motoristaAtribuido = listaMotoristasDisponiveis[0];

        const ref = (container.querySelector("#input-ref-v17")?.value || "").trim();
        const valor = calcularPrecoXOF();

        if (typeof window.iniciarPagamentoComComissao === "function") {
          window.iniciarPagamentoComComissao({
            categoria: "mobilidade",
            servico: veiculoAtual.nome,
            clienteNome: "Cliente App Bissau",
            clienteEmail: "",
            clienteTelefone: referenciaCliente || "+245000000000",
            detalhes: `${rotaAtual.nome}${ref ? " (" + ref + ")" : ""}`,
            valorBaseXOF: valor,
            metodoPagamento: `${metodoAtual} [DEMO]`
          }).catch(() => {});
        }

        iniciarSequenciaEtapas(container);
      });
    }

    const btnCancelar = container.querySelector("#btn-cancelar-v17");
    if (btnCancelar) {
      btnCancelar.addEventListener("click", () => {
        limparTimers();
        faseViagem = "CANCELADA";
        renderizarPainel(container);
      });
    }
  }

  function montarPainel() {
    refrescarMapaBissau();
    const existente = document.getElementById("superapp-painel-viagem");
    if (existente) return;

    const botaoAntigo = Array.from(document.querySelectorAll("button")).find((b) =>
      /pagar\s*&\s*pedir\s*viagem|pedir\s*viagem/i.test(b.textContent || "")
    );
    if (!botaoAntigo) return;

    let alvo = botaoAntigo.parentElement;
    for (let i = 0; i < 6 && alvo && alvo.parentElement; i++) {
      const txt = alvo.textContent || "";
      if (/t[áa]xi\s*oficial/i.test(txt) && /moto-?t[áa]xi/i.test(txt) && /rota/i.test(txt)) {
        break;
      }
      alvo = alvo.parentElement;
    }

    if (!alvo || !alvo.parentElement) return;

    const painel = document.createElement("div");
    painel.id = "superapp-painel-viagem";
    alvo.parentElement.insertBefore(painel, alvo);
    alvo.style.display = "none";

    renderizarPainel(painel);
  }

  // =========================================================================
  // 4. INICIALIZAÇÃO CONJUNTA (VISUAL + MOBILIDADE + CONDUTOR + FARMÁCIAS)
  // =========================================================================
  function executarTudo() {
    modernizarBotoesServicos();
    atualizarPainelCondutor();
    montarPainel();
    modernizarModalFarmacias();
  }

  window.addEventListener("load", () => {
    setTimeout(executarTudo, 300);
    setTimeout(refrescarMapaBissau, 600);
  });

  document.addEventListener("click", () => {
    setTimeout(executarTudo, 150);
  });

  setTimeout(executarTudo, 350);
})();
(function () {
  if (window.__cardapioRestaurantesRotaGB) return;
  window.__cardapioRestaurantesRotaGB = true;

  const IMG_FALLBACK = "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=200&q=70";

  const CARDAPIOS = {
    "Le Bateau Iala": [
      {
        id: "bi1",
        nome: "Camarão Grelhado na Brasa",
        desc: "Com arroz de alho e legumes frescos",
        preco: 6500,
        img: "https://images.unsplash.com/photo-1565680018434-b513d5e5fd47?auto=format&fit=crop&w=200&q=70"
      },
      {
        id: "bi2",
        nome: "Caldeirada de Marisco do Porto",
        desc: "Camarão, peixe e molho rico à moda da casa",
        preco: 7000,
        img: "https://images.unsplash.com/photo-1559737558-2f5a35f4523b?auto=format&fit=crop&w=200&q=70"
      },
      {
        id: "bi3",
        nome: "Lulas Grelhadas com Batata",
        desc: "Acompanhadas de molho verde e salada",
        preco: 5500,
        img: "https://images.unsplash.com/photo-1599487488170-d11ec9c172f0?auto=format&fit=crop&w=200&q=70"
      },
      {
        id: "bi4",
        nome: "Bebida Fresca / Sumo Natural",
        desc: "330ml bem gelado",
        preco: 750,
        img: "https://images.unsplash.com/photo-1544145945-f90425340c7e?auto=format&fit=crop&w=200&q=70"
      }
    ],
    "Pizzaria Bella Bissau": [
      {
        id: "pb1",
        nome: "Pizza Margherita Média",
        desc: "Molho de tomate, mozzarella e manjericão",
        preco: 5500,
        img: "https://images.unsplash.com/photo-1574071318508-1cdbab80d002?auto=format&fit=crop&w=200&q=70"
      },
      {
        id: "pb2",
        nome: "Pizza Frango & Ananás",
        desc: "Massa artesanal, frango desfiado e queijo",
        preco: 6000,
        img: "https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?auto=format&fit=crop&w=200&q=70"
      },
      {
        id: "pb3",
        nome: "Esparguete à Bolonhesa",
        desc: "Molho de carne caseiro e queijo ralado",
        preco: 3800,
        img: "https://images.unsplash.com/photo-1621996346565-e3dbc646d9a9?auto=format&fit=crop&w=200&q=70"
      },
      {
        id: "pb4",
        nome: "Refrigerante / Água Gelada",
        desc: "330ml ou garrafa",
        preco: 650,
        img: "https://images.unsplash.com/photo-1544145945-f90425340c7e?auto=format&fit=crop&w=200&q=70"
      }
    ],
    "A Padeira Africana": [
      {
        id: "pa1",
        nome: "Galinha Cafriela Completa",
        desc: "Com arroz branco ou batata frita",
        preco: 4500,
        img: "https://images.unsplash.com/photo-1598103442097-8b74394b95c6?auto=format&fit=crop&w=200&q=70"
      },
      {
        id: "pa2",
        nome: "Meia Galinha Cafriela",
        desc: "Porção individual com acompanhamento",
        preco: 2500,
        img: "https://images.unsplash.com/photo-1604908176997-125f25cc6f3d?auto=format&fit=crop&w=200&q=70"
      },
      {
        id: "pa3",
        nome: "Peixe Grelhado do Dia",
        desc: "Acompanhado de arroz e salada",
        preco: 4000,
        img: "https://images.unsplash.com/photo-1519708227418-c8fd9a32b7a2?auto=format&fit=crop&w=200&q=70"
      },
      {
        id: "pa4",
        nome: "Sumo Natural / Refrigerante",
        desc: "330ml bem gelado",
        preco: 750,
        img: "https://images.unsplash.com/photo-1544145945-f90425340c7e?auto=format&fit=crop&w=200&q=70"
      }
    ],
    "Papa Loca Bissau": [
      {
        id: "pl1",
        nome: "Hambúrguer Artesanal Duplo",
        desc: "Carne grelhada, cheddar, molho especial e batata",
        preco: 4200,
        img: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=200&q=70"
      },
      {
        id: "pl2",
        nome: "Pizza Papa Loca Especial",
        desc: "Bacon, pepperoni, cebola roxa e mozzarella",
        preco: 6200,
        img: "https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&w=200&q=70"
      },
      {
        id: "pl3",
        nome: "Cheese Burger Clássico",
        desc: "Pão brioche, carne, queijo e alface fresca",
        preco: 3200,
        img: "https://images.unsplash.com/photo-1550547660-d9450f859349?auto=format&fit=crop&w=200&q=70"
      },
      {
        id: "pl4",
        nome: "Batata Frita Crocante + Bebida",
        desc: "Porção média com refrigerante",
        preco: 1800,
        img: "https://images.unsplash.com/photo-1573080496219-bb080dd4f877?auto=format&fit=crop&w=200&q=70"
      }
    ],
    "Restaurante O Beirão": [
      {
        id: "ob1",
        nome: "Frango à moda do Beirão",
        desc: "Tempero tradicional com batata dourada e arroz",
        preco: 4800,
        img: "https://images.unsplash.com/photo-1532550907401-a500c9a57435?auto=format&fit=crop&w=200&q=70"
      },
      {
        id: "ob2",
        nome: "Bife da Casa com Molho",
        desc: "Acompanhado de batata frita e salada mista",
        preco: 5200,
        img: "https://images.unsplash.com/photo-1600891964092-4316c288032e?auto=format&fit=crop&w=200&q=70"
      },
      {
        id: "ob3",
        nome: "Bacalhau / Peixe Assado Tradicional",
        desc: "Com batatas, cebola e azeite",
        preco: 5800,
        img: "https://images.unsplash.com/photo-1519708227418-c8fd9a32b7a2?auto=format&fit=crop&w=200&q=70"
      },
      {
        id: "ob4",
        nome: "Água / Refrigerante",
        desc: "Garrafa ou lata bem fresca",
        preco: 650,
        img: "https://images.unsplash.com/photo-1523362628745-0c100150b504?auto=format&fit=crop&w=200&q=70"
      }
    ],
    "Churrasqueira Bissau Grill": [
      {
        id: "cg1",
        nome: "Costela / Entrecosto na Brasa",
        desc: "Grelhado lento com arroz e farofa",
        preco: 5500,
        img: "https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=200&q=70"
      },
      {
        id: "cg2",
        nome: "Espetada Mista Grelhada",
        desc: "Carne, pimento e cebola com batata frita",
        preco: 4700,
        img: "https://images.unsplash.com/photo-1555939594-58d7cb561ad1?auto=format&fit=crop&w=200&q=70"
      },
      {
        id: "cg3",
        nome: "Frango Grelhado no Carvão",
        desc: "Meio frango na brasa com molho picante ou suave",
        preco: 3600,
        img: "https://images.unsplash.com/photo-1598103442097-8b74394b95c6?auto=format&fit=crop&w=200&q=70"
      },
      {
        id: "cg4",
        nome: "Refrigerante / Água Gelada",
        desc: "330ml ou garrafa",
        preco: 650,
        img: "https://images.unsplash.com/photo-1544145945-f90425340c7e?auto=format&fit=crop&w=200&q=70"
      }
    ],
    "PADRAO": [
      {
        id: "pd1",
        nome: "Prato Executivo da Casa",
        desc: "Carne ou peixe com arroz e legumes",
        preco: 3500,
        img: "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=200&q=70"
      },
      {
        id: "pd2",
        nome: "Frango Assado na Brasa",
        desc: "Com batata frita e molho da casa",
        preco: 4000,
        img: "https://images.unsplash.com/photo-1532550907401-a500c9a57435?auto=format&fit=crop&w=200&q=70"
      },
      {
        id: "pd3",
        nome: "Hambúrguer Especial + Batata",
        desc: "Pão artesanal, carne e queijo",
        preco: 3000,
        img: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=200&q=70"
      },
      {
        id: "pd4",
        nome: "Água Mineral / Refrigerante",
        desc: "Garrafa ou lata",
        preco: 600,
        img: "https://images.unsplash.com/photo-1523362628745-0c100150b504?auto=format&fit=crop&w=200&q=70"
      }
    ]
  };

  const TAXA_ENTREGA_XOF = 1000;
  let quantidades = {};
  let ultimoRestauranteAtivo = "";
  let timerRender = null;

  function normalizarTexto(txt) {
    return (txt || "")
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase()
      .trim();
  }

  function detectarChaveRestaurante(modal) {
    const chaves = Object.keys(CARDAPIOS).filter((k) => k !== "PADRAO");
    const elementos = Array.from(modal.querySelectorAll("div, p, h1, h2, h3, h4, span, strong"));

    for (const el of elementos) {
      if (el.id === "rotagb-cardapio-container" || el.closest("#rotagb-cardapio-container")) continue;
      if (el.children.length > 2) continue;

      const textoLimpo = normalizarTexto(el.textContent);
      if (!textoLimpo || textoLimpo.length > 140) continue;

      for (const chave of chaves) {
        if (textoLimpo.includes(normalizarTexto(chave))) {
          return chave;
        }
      }
    }
    return "PADRAO";
  }

  function formatarXOF(valor) {
    return valor.toLocaleString("pt-PT") + " XOF";
  }

  function renderizarCardapio() {
    const tituloModal = Array.from(document.querySelectorAll("h1, h2, h3, h4, div, span")).find((el) =>
      /restaurantes\s+principais\s+em\s+bissau/i.test((el.textContent || "").trim())
    );
    if (!tituloModal) return;

    const modal = tituloModal.closest("[role='dialog'], .modal") || tituloModal.parentElement?.parentElement;
    if (!modal) return;

    const campoDetalhes = modal.querySelector(
      "input[placeholder*='detalhes adicionais'], textarea[placeholder*='detalhes adicionais']"
    );
    if (!campoDetalhes) return;

    const chaveRestaurante = detectarChaveRestaurante(modal);
    const itens = CARDAPIOS[chaveRestaurante] || CARDAPIOS["PADRAO"];

    let container = modal.querySelector("#rotagb-cardapio-container");
    if (!container) {
      container = document.createElement("div");
      container.id = "rotagb-cardapio-container";
      container.style.cssText =
        "margin:12px 0;padding:10px;border-radius:12px;background:#f8fafc;border:1px solid #e2e8f0;text-align:left;";
      campoDetalhes.parentElement.insertBefore(container, campoDetalhes);
    }

    if (ultimoRestauranteAtivo !== chaveRestaurante) {
      ultimoRestauranteAtivo = chaveRestaurante;
      quantidades = {};
    }

    let subtotal = 0;

    const listaHtml = itens
      .map((item) => {
        const qtd = quantidades[item.id] || 0;
        subtotal += qtd * item.preco;
        const foto = item.img || IMG_FALLBACK;
        return `
          <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;padding:8px 0;border-bottom:1px solid #e2e8f0;">
            <img
              src="${foto}"
              alt="${item.nome}"
              loading="lazy"
              onerror="this.onerror=null;this.src='${IMG_FALLBACK}';"
              style="width:52px;height:52px;border-radius:10px;object-fit:cover;flex-shrink:0;border:1px solid #e2e8f0;background:#fff;"
            />
            <div style="flex:1;min-width:0;">
              <div style="font-size:13px;font-weight:700;color:#0f172a;">${item.nome}</div>
              <div style="font-size:11px;color:#64748b;">${item.desc}</div>
              <div style="font-size:12px;font-weight:800;color:#047857;margin-top:2px;">${formatarXOF(item.preco)}</div>
            </div>
            <div style="display:flex;align-items:center;gap:6px;flex-shrink:0;">
              <button type="button" data-acao="menos" data-id="${item.id}" style="width:28px;height:28px;border-radius:8px;border:1px solid #cbd5e1;background:#fff;font-weight:800;cursor:pointer;">-</button>
              <span style="min-width:18px;text-align:center;font-size:13px;font-weight:700;">${qtd}</span>
              <button type="button" data-acao="mais" data-id="${item.id}" style="width:28px;height:28px;border-radius:8px;border:none;background:#0f172a;color:#fff;font-weight:800;cursor:pointer;">+</button>
            </div>
          </div>
        `;
      })
      .join("");

    const total = subtotal > 0 ? subtotal + TAXA_ENTREGA_XOF : 0;

    container.innerHTML = `
      <div style="font-size:12px;font-weight:800;color:#0f172a;margin-bottom:4px;">Menu & Preços Reais — ${chaveRestaurante}</div>
      ${listaHtml}
      <div style="margin-top:8px;font-size:12px;color:#334155;">
        <div style="display:flex;justify-content:space-between;"><span>Comida:</span><strong>${formatarXOF(subtotal)}</strong></div>
        <div style="display:flex;justify-content:space-between;"><span>Entrega (Mototáxi):</span><strong>${subtotal > 0 ? formatarXOF(TAXA_ENTREGA_XOF) : "0 XOF"}</strong></div>
        <div style="display:flex;justify-content:space-between;font-size:14px;color:#0f172a;margin-top:4px;padding-top:4px;border-top:1px dashed #cbd5e1;">
          <span>Total a Pagar:</span><strong>${formatarXOF(total)}</strong>
        </div>
      </div>
    `;

    container.querySelectorAll("button[data-acao]").forEach((btn) => {
      btn.onclick = (ev) => {
        ev.stopPropagation();
        const id = btn.dataset.id;
        const atual = quantidades[id] || 0;
        quantidades[id] = btn.dataset.acao === "mais" ? atual + 1 : Math.max(0, atual - 1);
        renderizarCardapio();
      };
    });
  }

  document.addEventListener("click", (ev) => {
    if (ev.target && ev.target.closest && ev.target.closest("#rotagb-cardapio-container")) return;
    clearTimeout(timerRender);
    timerRender = setTimeout(renderizarCardapio, 140);
  });
})();
(function () {
  if (window.__catalogoMercadoRotaGB) return;
  window.__catalogoMercadoRotaGB = true;

  const IMG_FALLBACK_MERCADO =
    "https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=200&q=70";

  const LOJAS_MERCADO = {
    "Loja Comercial Bissau Center": [
      {
        id: "bc1",
        nome: "Saco de Arroz (5 kg)",
        desc: "Alimento base para refeições diárias",
        preco: 4500,
        img: "https://images.unsplash.com/photo-1586201375761-83865001e31c?auto=format&fit=crop&w=200&q=70"
      },
      {
        id: "bc2",
        nome: "Óleo Alimentar (1 L)",
        desc: "Óleo vegetal para cozinha",
        preco: 1500,
        img: "https://images.unsplash.com/photo-1474979266404-7eaacbcd87c5?auto=format&fit=crop&w=200&q=70"
      },
      {
        id: "bc3",
        nome: "Açúcar Cristalizado (1 kg)",
        desc: "Consumo essencial para casa",
        preco: 1100,
        img: "https://images.unsplash.com/photo-1581441363689-1f3c3c414635?auto=format&fit=crop&w=200&q=70"
      },
      {
        id: "bc4",
        nome: "Fardo de Água Mineral (6 x 1.5L)",
        desc: "Água potável engarrafada",
        preco: 2400,
        img: "https://images.unsplash.com/photo-1523362628745-0c100150b504?auto=format&fit=crop&w=200&q=70"
      },
      {
        id: "bc5",
        nome: "Ferro de Engomar a Vapor",
        desc: "Variedade prática para roupa diária",
        preco: 9500,
        img: "https://images.unsplash.com/photo-1517677208171-0bc6725a3e60?auto=format&fit=crop&w=200&q=70"
      },
      {
        id: "bc6",
        nome: "Chaleira Elétrica / Jarro",
        desc: "Aquece água rápido para chá e café",
        preco: 11000,
        img: "https://images.unsplash.com/photo-1556909114-f6e7ad7d3136?auto=format&fit=crop&w=200&q=70"
      }
    ],
    "Mercado Santy Comercial": [
      {
        id: "sc1",
        nome: "Saco de Arroz (5 kg)",
        desc: "Arroz branco de primeira necessidade",
        preco: 4500,
        img: "https://images.unsplash.com/photo-1586201375761-83865001e31c?auto=format&fit=crop&w=200&q=70"
      },
      {
        id: "sc2",
        nome: "Óleo Alimentar (1 L)",
        desc: "Óleo vegetal para cozinha diária",
        preco: 1500,
        img: "https://images.unsplash.com/photo-1474979266404-7eaacbcd87c5?auto=format&fit=crop&w=200&q=70"
      },
      {
        id: "sc3",
        nome: "Dúzia de Ovos Frescos (12 un.)",
        desc: "Embalagem com 12 ovos",
        preco: 2200,
        img: "https://images.unsplash.com/photo-1582722872445-44dc5f7e3c8f?auto=format&fit=crop&w=200&q=70"
      },
      {
        id: "sc4",
        nome: "Sabão em Barra / Detergente Casa",
        desc: "Limpeza e higiene doméstica",
        preco: 850,
        img: "https://images.unsplash.com/photo-1583947215259-38e31be8751f?auto=format&fit=crop&w=200&q=70"
      }
    ],
    "Mercearia Central Bissau": [
      {
        id: "mc1",
        nome: "Arroz Parboilizado (5 kg)",
        desc: "Saco para refeições da família",
        preco: 4250,
        img: "https://images.unsplash.com/photo-1586201375761-83865001e31c?auto=format&fit=crop&w=200&q=70"
      },
      {
        id: "mc2",
        nome: "Massa Esparguete (Pack 3 un.)",
        desc: "Pacotes de massa para refeições rápidas",
        preco: 1600,
        img: "https://images.unsplash.com/photo-1621996346565-e3dbc646d9a9?auto=format&fit=crop&w=200&q=70"
      },
      {
        id: "mc3",
        nome: "Leite em Pó / Condensado",
        desc: "Lata ou embalagem de consumo diário",
        preco: 1850,
        img: "https://images.unsplash.com/photo-1550583724-b2692b85b150?auto=format&fit=crop&w=200&q=70"
      },
      {
        id: "mc4",
        nome: "Batatas & Cebolas Frescas",
        desc: "Cabaz essencial de cozinha",
        preco: 1750,
        img: "https://images.unsplash.com/photo-1518977676601-b53f82aba655?auto=format&fit=crop&w=200&q=70"
      }
    ],
    "PADRAO": [
      {
        id: "mp1",
        nome: "Saco de Arroz (5 kg)",
        desc: "Alimento essencial de mercearia",
        preco: 4500,
        img: "https://images.unsplash.com/photo-1586201375761-83865001e31c?auto=format&fit=crop&w=200&q=70"
      },
      {
        id: "mp2",
        nome: "Óleo Alimentar (1 L)",
        desc: "Garrafa para cozinha",
        preco: 1500,
        img: "https://images.unsplash.com/photo-1474979266404-7eaacbcd87c5?auto=format&fit=crop&w=200&q=70"
      },
      {
        id: "mp3",
        nome: "Água Mineral (6 x 1.5L)",
        desc: "Fardo de água potável",
        preco: 2400,
        img: "https://images.unsplash.com/photo-1523362628745-0c100150b504?auto=format&fit=crop&w=200&q=70"
      }
    ]
  };

  const TAXA_ENTREGA_MERCADO_XOF = 1000;
  let qtdMercado = {};
  let ultimaLojaMercado = "";
  let timerMercado = null;

  function normalizarTexto(txt) {
    return (txt || "")
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase()
      .trim();
  }

  function formatarXOF(valor) {
    return valor.toLocaleString("pt-PT") + " XOF";
  }

  function encontrarModalMercado() {
    const titulo = Array.from(document.querySelectorAll("h1, h2, h3, h4, div, span, p")).find((el) => {
      if (el.id === "rotagb-mercado-container" || el.closest("#rotagb-mercado-container")) return false;
      const txt = normalizarTexto(el.textContent);
      return txt === "mercados & lojas em bissau" || txt.includes("mercados & lojas em bissau");
    });
    if (!titulo) return null;

    return titulo.closest("[role='dialog'], .modal") || titulo.parentElement?.parentElement || null;
  }

  function detectarLojaMercado(modal) {
    const chaves = Object.keys(LOJAS_MERCADO).filter((k) => k !== "PADRAO");
    const elementos = Array.from(modal.querySelectorAll("div, p, h1, h2, h3, h4, span, strong"));

    for (const el of elementos) {
      if (el.id === "rotagb-mercado-container" || el.closest("#rotagb-mercado-container")) continue;
      if (el.children.length > 2) continue;

      const textoLimpo = normalizarTexto(el.textContent);
      if (!textoLimpo || textoLimpo.length > 160) continue;

      for (const chave of chaves) {
        const chaveNorm = normalizarTexto(chave);
        const palavrasChave = chaveNorm
          .split(/\s+/)
          .filter((p) => p.length > 3 && !["loja", "comercial", "mercado", "mercearia", "bissau", "center"].includes(p));

        if (
          textoLimpo.includes(chaveNorm) ||
          (palavrasChave.length > 0 && palavrasChave.every((p) => textoLimpo.includes(p)))
        ) {
          return chave;
        }
      }
    }

    return "PADRAO";
  }

  function renderizarMercado() {
    const modal = encontrarModalMercado();
    if (!modal) return;

    const menuRestauranteErrado = modal.querySelector("#rotagb-cardapio-container");
    if (menuRestauranteErrado) menuRestauranteErrado.remove();

    const campoDetalhes = modal.querySelector(
      "input[placeholder*='detalhes adicionais'], textarea[placeholder*='detalhes adicionais']"
    );
    if (!campoDetalhes) return;

    const chaveLoja = detectarLojaMercado(modal);
    const produtos = LOJAS_MERCADO[chaveLoja] || LOJAS_MERCADO["PADRAO"];

    let container = modal.querySelector("#rotagb-mercado-container");
    if (!container) {
      container = document.createElement("div");
      container.id = "rotagb-mercado-container";
      container.style.cssText =
        "margin:12px 0;padding:10px;border-radius:12px;background:#f8fafc;border:1px solid #e2e8f0;text-align:left;";
      campoDetalhes.parentElement.insertBefore(container, campoDetalhes);
    }

    if (ultimaLojaMercado !== chaveLoja) {
      ultimaLojaMercado = chaveLoja;
      qtdMercado = {};
    }

    let subtotal = 0;

    const itensHtml = produtos
      .map((item) => {
        const qtd = qtdMercado[item.id] || 0;
        subtotal += qtd * item.preco;
        const foto = item.img || IMG_FALLBACK_MERCADO;
        return `
          <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;padding:8px 0;border-bottom:1px solid #e2e8f0;">
            <img
              src="${foto}"
              alt="${item.nome}"
              loading="lazy"
              onerror="this.onerror=null;this.src='${IMG_FALLBACK_MERCADO}';"
              style="width:52px;height:52px;border-radius:10px;object-fit:cover;flex-shrink:0;border:1px solid #e2e8f0;background:#fff;"
            />
            <div style="flex:1;min-width:0;">
              <div style="font-size:13px;font-weight:700;color:#0f172a;">${item.nome}</div>
              <div style="font-size:11px;color:#64748b;">${item.desc}</div>
              <div style="font-size:12px;font-weight:800;color:#047857;margin-top:2px;">${formatarXOF(item.preco)}</div>
            </div>
            <div style="display:flex;align-items:center;gap:6px;flex-shrink:0;">
              <button type="button" data-mk-acao="menos" data-mk-id="${item.id}" style="width:28px;height:28px;border-radius:8px;border:1px solid #cbd5e1;background:#fff;font-weight:800;cursor:pointer;">-</button>
              <span style="min-width:18px;text-align:center;font-size:13px;font-weight:700;">${qtd}</span>
              <button type="button" data-mk-acao="mais" data-mk-id="${item.id}" style="width:28px;height:28px;border-radius:8px;border:none;background:#0f172a;color:#fff;font-weight:800;cursor:pointer;">+</button>
            </div>
          </div>
        `;
      })
      .join("");

    const total = subtotal > 0 ? subtotal + TAXA_ENTREGA_MERCADO_XOF : 0;

    container.innerHTML = `
      <div style="font-size:12px;font-weight:800;color:#0f172a;margin-bottom:4px;">Produtos & Preços — ${chaveLoja}</div>
      ${itensHtml}
      <div style="margin-top:8px;font-size:12px;color:#334155;">
        <div style="display:flex;justify-content:space-between;"><span>Produtos:</span><strong>${formatarXOF(subtotal)}</strong></div>
        <div style="display:flex;justify-content:space-between;"><span>Entrega (Mototáxi):</span><strong>${subtotal > 0 ? formatarXOF(TAXA_ENTREGA_MERCADO_XOF) : "0 XOF"}</strong></div>
        <div style="display:flex;justify-content:space-between;font-size:14px;color:#0f172a;margin-top:4px;padding-top:4px;border-top:1px dashed #cbd5e1;">
          <span>Total a Pagar:</span><strong>${formatarXOF(total)}</strong>
        </div>
      </div>
    `;

    container.querySelectorAll("button[data-mk-acao]").forEach((btn) => {
      btn.onclick = (ev) => {
        ev.stopPropagation();
        const id = btn.dataset.mkId;
        const atual = qtdMercado[id] || 0;
        qtdMercado[id] = btn.dataset.mkAcao === "mais" ? atual + 1 : Math.max(0, atual - 1);
        renderizarMercado();
      };
    });
  }

  document.addEventListener("click", (ev) => {
    if (
      ev.target &&
      ev.target.closest &&
      (ev.target.closest("#rotagb-mercado-container") || ev.target.closest("#rotagb-cardapio-container"))
    ) {
      return;
    }
    clearTimeout(timerMercado);
    timerMercado = setTimeout(renderizarMercado, 150);
  });
})();
(function () {
  if (window.__lojasConvenienciaRotaGB) return;
  window.__lojasConvenienciaRotaGB = true;

  const IMG_LOJA_CONV_PADRAO =
    "https://images.unsplash.com/photo-1578916171728-46686eac8d58?auto=format&fit=crop&w=600&q=75";

  const IMG_PROD_CONV_PADRAO =
    "https://images.unsplash.com/photo-1513558161293-cdaf765ed2fd?auto=format&fit=crop&w=200&q=70";

  const FOTOS_LOJAS_CONVENIENCIA = {
    "convenience store bissau":
      "https://images.unsplash.com/photo-1578916171728-46686eac8d58?auto=format&fit=crop&w=600&q=75",
    "kiosk bissau corner":
      "https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=600&q=75",
    "loja rapida 24/7":
      "https://images.unsplash.com/photo-1604719312566-8912e9227c6a?auto=format&fit=crop&w=600&q=75",
    "posto shel":
      "https://images.unsplash.com/photo-1604719312566-8912e9227c6a?auto=format&fit=crop&w=600&q=75"
  };

  const PRODUTOS_CONVENIENCIA = {
    "Convenience Store Bissau": [
      {
        id: "cv1",
        nome: "Pack Bebidas Frescas (6 un.)",
        desc: "Bebidas geladas variadas para entrega rápida",
        preco: 3600,
        img: "https://images.unsplash.com/photo-1544145945-f90425340c7e?auto=format&fit=crop&w=200&q=70"
      },
      {
        id: "cv2",
        nome: "Saco de Gelo para Eventos",
        desc: "Gelo limpo embalado para festas e casa",
        preco: 1200,
        img: "https://images.unsplash.com/photo-1513558161293-cdaf765ed2fd?auto=format&fit=crop&w=200&q=70"
      },
      {
        id: "cv3",
        nome: "Fardo Água Mineral (6 x 1.5L)",
        desc: "Água potável engarrafada",
        preco: 2400,
        img: "https://images.unsplash.com/photo-1523362628745-0c100150b504?auto=format&fit=crop&w=200&q=70"
      },
      {
        id: "cv4",
        nome: "Café / Bebida Energética",
        desc: "Opção rápida para trabalho ou noite",
        preco: 1300,
        img: "https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?auto=format&fit=crop&w=200&q=70"
      }
    ],
    "Kiosk Bissau Corner": [
      {
        id: "kb1",
        nome: "Bebidas Frescas em Lata",
        desc: "Latas bem geladas para entrega rápida",
        preco: 900,
        img: "https://images.unsplash.com/photo-1527960471264-932f39eb5846?auto=format&fit=crop&w=200&q=70"
      },
      {
        id: "kb2",
        nome: "Saco de Gelo para Eventos",
        desc: "Gelo limpo embalado para festas e casa",
        preco: 1200,
        img: "https://images.unsplash.com/photo-1546171753-97d7676e4602?auto=format&fit=crop&w=200&q=70"
      },
      {
        id: "kb3",
        nome: "Sumos & Refrescos Gelados",
        desc: "Opções frescas do quiosque",
        preco: 1100,
        img: "https://images.unsplash.com/photo-1544145945-f90425340c7e?auto=format&fit=crop&w=200&q=70"
      },
      {
        id: "kb4",
        nome: "Bolachas & Snacks Rápidos",
        desc: "Artigos práticos para o dia a dia",
        preco: 1500,
        img: "https://images.unsplash.com/photo-1558961363-fa8fdf82db35?auto=format&fit=crop&w=200&q=70"
      }
    ],
    "Loja Rápida 24/7": [
      {
        id: "lr1",
        nome: "Bebidas Frescas em Lata / Garrafa",
        desc: "Refrigerantes e sumos bem gelados no posto",
        preco: 800,
        img: "https://images.unsplash.com/photo-1527960471264-932f39eb5846?auto=format&fit=crop&w=200&q=70"
      },
      {
        id: "lr2",
        nome: "Saco de Gelo em Cubos",
        desc: "Gelo pronto para bebidas, churrasco e eventos",
        preco: 1200,
        img: "https://images.unsplash.com/photo-1513558161293-cdaf765ed2fd?auto=format&fit=crop&w=200&q=70"
      },
      {
        id: "lr3",
        nome: "Água Mineral Gelada (1.5L)",
        desc: "Garrafa fresca para viagem ou casa",
        preco: 600,
        img: "https://images.unsplash.com/photo-1523362628745-0c100150b504?auto=format&fit=crop&w=200&q=70"
      },
      {
        id: "lr4",
        nome: "Snacks, Bolachas & Chocolates",
        desc: "Para abastecimento rápido a qualquer hora",
        preco: 1500,
        img: "https://images.unsplash.com/photo-1558961363-fa8fdf82db35?auto=format&fit=crop&w=200&q=70"
      }
    ],
    "PADRAO": [
      {
        id: "cvp1",
        nome: "Bebidas Frescas",
        desc: "Bebidas geladas de conveniência",
        preco: 900,
        img: "https://images.unsplash.com/photo-1527960471264-932f39eb5846?auto=format&fit=crop&w=200&q=70"
      },
      {
        id: "cvp2",
        nome: "Saco de Gelo",
        desc: "Gelo embalado pronto a usar",
        preco: 1200,
        img: "https://images.unsplash.com/photo-1546171753-97d7676e4602?auto=format&fit=crop&w=200&q=70"
      },
      {
        id: "cvp3",
        nome: "Bolachas & Snacks Rápidos",
        desc: "Artigos de conveniência para o dia a dia",
        preco: 1500,
        img: "https://images.unsplash.com/photo-1558961363-fa8fdf82db35?auto=format&fit=crop&w=200&q=70"
      }
    ]
  };

  const TAXA_ENTREGA_CONV_XOF = 1000;
  let qtdConveniencia = {};
  let ultimaLojaConv = "";
  let timerConv = null;

  function normalizarTexto(txt) {
    return (txt || "")
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase()
      .trim();
  }

  function formatarXOF(valor) {
    return valor.toLocaleString("pt-PT") + " XOF";
  }

  function encontrarModalConveniencia() {
    const titulo = Array.from(document.querySelectorAll("h1, h2, h3, h4, div, span, p")).find((el) => {
      if (el.id === "rotagb-conveniencia-container" || el.closest("#rotagb-conveniencia-container")) return false;
      const txt = normalizarTexto(el.textContent);
      return txt === "lojas de conveniencia" || txt.includes("lojas de conveniencia");
    });
    if (!titulo) return null;

    return titulo.closest("[role='dialog'], .modal") || titulo.parentElement?.parentElement || null;
  }

  function detectarLojaConveniencia(modal) {
    const chaves = Object.keys(PRODUTOS_CONVENIENCIA).filter((k) => k !== "PADRAO");
    const elementos = Array.from(modal.querySelectorAll("div, p, h1, h2, h3, h4, span, strong"));

    for (const el of elementos) {
      if (el.id === "rotagb-conveniencia-container" || el.closest("#rotagb-conveniencia-container")) continue;
      if (el.children.length > 2) continue;

      const textoLimpo = normalizarTexto(el.textContent);
      if (!textoLimpo || textoLimpo.length > 160) continue;

      for (const chave of chaves) {
        if (textoLimpo.includes(normalizarTexto(chave))) {
          return chave;
        }
      }
    }

    const linhaNome = elementos.find((el) => {
      if (el.id === "rotagb-conveniencia-container" || el.closest("#rotagb-conveniencia-container")) return false;
      if (el.children.length > 2) return false;
      const t = (el.textContent || "").trim();
      return t.includes("—") && t.length < 130;
    });

    return linhaNome ? linhaNome.textContent.split("—")[0].trim() : "PADRAO";
  }

  function atualizarImagemLojaConveniencia(modal) {
    const textoModal = normalizarTexto(modal.textContent);
    let fotoLoja = IMG_LOJA_CONV_PADRAO;

    for (const chave of Object.keys(FOTOS_LOJAS_CONVENIENCIA)) {
      if (textoModal.includes(chave)) {
        fotoLoja = FOTOS_LOJAS_CONVENIENCIA[chave];
        break;
      }
    }

    const imgCapa = Array.from(modal.querySelectorAll("img")).find(
      (img) =>
        !img.closest("#rotagb-conveniencia-container") &&
        !img.closest("#rotagb-mercado-container") &&
        !img.closest("#rotagb-cardapio-container")
    );

    if (imgCapa) {
      imgCapa.style.display = "block";
      imgCapa.style.width = "100%";
      imgCapa.style.maxHeight = "190px";
      imgCapa.style.objectFit = "cover";
      imgCapa.style.borderRadius = "12px";
      imgCapa.referrerPolicy = "no-referrer";
      imgCapa.onerror = function () {
        this.onerror = null;
        this.src = IMG_LOJA_CONV_PADRAO;
      };
      imgCapa.src = fotoLoja;
    }
  }

  function renderizarConveniencia() {
    const modal = encontrarModalConveniencia();
    if (!modal) return;

    const blocoMercadoErrado = modal.querySelector("#rotagb-mercado-container");
    if (blocoMercadoErrado) blocoMercadoErrado.remove();

    const blocoRestauranteErrado = modal.querySelector("#rotagb-cardapio-container");
    if (blocoRestauranteErrado) blocoRestauranteErrado.remove();

    atualizarImagemLojaConveniencia(modal);

    const campoDetalhes = modal.querySelector(
      "input[placeholder*='detalhes adicionais'], textarea[placeholder*='detalhes adicionais']"
    );
    if (!campoDetalhes) return;

    const nomeLoja = detectarLojaConveniencia(modal);
    const produtos = PRODUTOS_CONVENIENCIA[nomeLoja] || PRODUTOS_CONVENIENCIA["PADRAO"];

    let container = modal.querySelector("#rotagb-conveniencia-container");
    if (!container) {
      container = document.createElement("div");
      container.id = "rotagb-conveniencia-container";
      container.style.cssText =
        "margin:12px 0;padding:10px;border-radius:12px;background:#f8fafc;border:1px solid #e2e8f0;text-align:left;";
      campoDetalhes.parentElement.insertBefore(container, campoDetalhes);
    }

    if (ultimaLojaConv !== nomeLoja) {
      ultimaLojaConv = nomeLoja;
      qtdConveniencia = {};
    }

    let subtotal = 0;

    const itensHtml = produtos
      .map((item) => {
        const qtd = qtdConveniencia[item.id] || 0;
        subtotal += qtd * item.preco;
        const foto = item.img || IMG_PROD_CONV_PADRAO;
        return `
          <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;padding:8px 0;border-bottom:1px solid #e2e8f0;">
            <img
              src="${foto}"
              alt="${item.nome}"
              loading="lazy"
              referrerpolicy="no-referrer"
              onerror="this.onerror=null;this.src='${IMG_PROD_CONV_PADRAO}';"
              style="width:52px;height:52px;border-radius:10px;object-fit:cover;flex-shrink:0;border:1px solid #e2e8f0;background:#fff;"
            />
            <div style="flex:1;min-width:0;">
              <div style="font-size:13px;font-weight:700;color:#0f172a;">${item.nome}</div>
              <div style="font-size:11px;color:#64748b;">${item.desc}</div>
              <div style="font-size:12px;font-weight:800;color:#047857;margin-top:2px;">${formatarXOF(item.preco)}</div>
            </div>
            <div style="display:flex;align-items:center;gap:6px;flex-shrink:0;">
              <button type="button" data-cv-acao="menos" data-cv-id="${item.id}" style="width:28px;height:28px;border-radius:8px;border:1px solid #cbd5e1;background:#fff;font-weight:800;cursor:pointer;">-</button>
              <span style="min-width:18px;text-align:center;font-size:13px;font-weight:700;">${qtd}</span>
              <button type="button" data-cv-acao="mais" data-cv-id="${item.id}" style="width:28px;height:28px;border-radius:8px;border:none;background:#0f172a;color:#fff;font-weight:800;cursor:pointer;">+</button>
            </div>
          </div>
        `;
      })
      .join("");

    const total = subtotal > 0 ? subtotal + TAXA_ENTREGA_CONV_XOF : 0;

    container.innerHTML = `
      <div style="font-size:12px;font-weight:800;color:#0f172a;margin-bottom:4px;">Conveniência & Preços — ${nomeLoja}</div>
      ${itensHtml}
      <div style="margin-top:8px;font-size:12px;color:#334155;">
        <div style="display:flex;justify-content:space-between;"><span>Produtos:</span><strong>${formatarXOF(subtotal)}</strong></div>
        <div style="display:flex;justify-content:space-between;"><span>Entrega (Mototáxi):</span><strong>${subtotal > 0 ? formatarXOF(TAXA_ENTREGA_CONV_XOF) : "0 XOF"}</strong></div>
        <div style="display:flex;justify-content:space-between;font-size:14px;color:#0f172a;margin-top:4px;padding-top:4px;border-top:1px dashed #cbd5e1;">
          <span>Total a Pagar:</span><strong>${formatarXOF(total)}</strong>
        </div>
      </div>
    `;

    container.querySelectorAll("button[data-cv-acao]").forEach((btn) => {
      btn.onclick = (ev) => {
        ev.stopPropagation();
        const id = btn.dataset.cvId;
        const atual = qtdConveniencia[id] || 0;
        qtdConveniencia[id] = btn.dataset.cvAcao === "mais" ? atual + 1 : Math.max(0, atual - 1);
        renderizarConveniencia();
      };
    });
  }

  document.addEventListener("click", (ev) => {
    if (
      ev.target &&
      ev.target.closest &&
      (ev.target.closest("#rotagb-conveniencia-container") ||
        ev.target.closest("#rotagb-mercado-container") ||
        ev.target.closest("#rotagb-cardapio-container"))
    ) {
      return;
    }
    clearTimeout(timerConv);
    timerConv = setTimeout(renderizarConveniencia, 150);
  });
})();
(function () {
  if (window.__imagemCartaoTaxiRotaGB) return;
  window.__imagemCartaoTaxiRotaGB = true;

  // Coloque aqui o caminho exato da imagem guardada na sua pasta (ex.: "./assets/taxi-sign.jpg")
  const FOTO_TAXI_EXATA = "./assets/taxi-sign.jpg";

  // Fallback fotográfico caso o ficheiro local ainda não exista na pasta
  const FOTO_TAXI_FALLBACK =
    "https://images.unsplash.com/photo-1556122071-e404eaedb77f?auto=format&fit=crop&w=400&q=80";

  let timerTaxi = null;

  function normalizar(txt) {
    return (txt || "")
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase()
      .trim();
  }

  function restaurarImagemTaxi() {
    if (document.querySelector("[role='dialog'], .modal")) return;

    const rotulos = Array.from(document.querySelectorAll("div, span, p, button, a, h2, h3, h4")).filter((el) => {
      if (el.children.length > 1) return false;
      return normalizar(el.textContent) === "taxi";
    });

    for (const rotulo of rotulos) {
      const cartao =
        rotulo.closest("button, a, [role='button']") ||
        rotulo.parentElement?.parentElement ||
        rotulo.parentElement;
      if (!cartao) continue;

      const img = cartao.querySelector("img");
      if (img) {
        img.alt = "Táxi";
        img.style.display = "block";
        img.style.objectFit = "cover";
        img.style.borderRadius = "14px";
        img.referrerPolicy = "no-referrer";
        img.onerror = function () {
          if (this.dataset.usouFallback !== "1") {
            this.dataset.usouFallback = "1";
            this.src = FOTO_TAXI_FALLBACK;
          }
        };
        if (img.src !== FOTO_TAXI_EXATA && img.dataset.usouFallback !== "1") {
          img.src = FOTO_TAXI_EXATA;
        }
      }
    }
  }

  document.addEventListener("DOMContentLoaded", restaurarImagemTaxi);
  window.addEventListener("load", restaurarImagemTaxi);
  document.addEventListener("click", () => {
    clearTimeout(timerTaxi);
    timerTaxi = setTimeout(restaurarImagemTaxi, 200);
  });

  restaurarImagemTaxi();
})();
(function () {
  if (window.__farmaciasRotaGB) return;
  window.__farmaciasRotaGB = true;

  // Símbolo internacional de farmácia (cruz verde + taça de Hígia + serpente branca)
  const SIMBOLO_FARMACIA_SVG =
    "data:image/svg+xml;charset=UTF-8," +
    encodeURIComponent(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200">
        <rect width="200" height="200" fill="#ffffff"/>
        <rect x="70" y="0" width="60" height="200" fill="#008000"/>
        <rect x="0" y="70" width="200" height="60" fill="#008000"/>
        <path d="M100 34 C86 34 80 45 84 55 C87 62 96 65 98 73 C100 81 82 88 81 102 C80 115 95 120 97 128 L103 128 C102 117 88 112 89 101 C90 90 108 84 106 72 C104 62 94 59 91 52 C88 46 92 40 100 40 C106 40 110 44 111 48 L117 46 C115 39 109 34 100 34 Z" fill="#ffffff"/>
        <path d="M68 104 C68 119 82 128 97 129 L97 156 L78 161 L78 166 L122 166 L122 161 L103 156 L103 129 C118 128 132 119 132 104 Z" fill="#ffffff"/>
      </svg>
    `);

  let timerFarmacia = null;

  function normalizar(txt) {
    return (txt || "")
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase()
      .trim();
  }

  function ehRotuloExatoFarmacias(el) {
    if (!el || el.children.length > 0) return false;
    return normalizar(el.textContent) === "farmacias";
  }

  function encontrarCartaoIsoladoFarmacias() {
    const candidatos = Array.from(document.querySelectorAll("div, span, p, button, a, h2, h3, h4")).filter(
      ehRotuloExatoFarmacias
    );

    for (const rotulo of candidatos) {
      let atual = rotulo.parentElement;
      for (let passo = 0; passo < 3 && atual; passo++) {
        const textoBloco = normalizar(atual.textContent);
        const temOutrosServicos =
          textoBloco.includes("restaurantes") ||
          textoBloco.includes("mercado") ||
          textoBloco.includes("conveniencia") ||
          textoBloco.includes("taxi");

        const imgs = Array.from(atual.querySelectorAll("img"));
        if (!temOutrosServicos && imgs.length === 1) {
          return imgs[0];
        }
        atual = atual.parentElement;
      }
    }
    return null;
  }

  function atualizarImagemCartaoFarmacias() {
    if (document.querySelector("[role='dialog'], .modal")) return;

    const imgFarmacia = encontrarCartaoIsoladoFarmacias();
    if (!imgFarmacia) return;

    imgFarmacia.alt = "Farmácias";
    imgFarmacia.style.display = "block";
    imgFarmacia.style.objectFit = "contain";
    imgFarmacia.style.backgroundColor = "#ffffff";
    imgFarmacia.style.borderRadius = "14px";
    imgFarmacia.onerror = function () {
      this.onerror = null;
      this.src = SIMBOLO_FARMACIA_SVG;
    };
    if (imgFarmacia.src !== SIMBOLO_FARMACIA_SVG) {
      imgFarmacia.src = SIMBOLO_FARMACIA_SVG;
    }
  }

  function garantirPagamentoFarmacia() {
    const titulo = Array.from(document.querySelectorAll("h1, h2, h3, h4, div, span, p")).find((el) => {
      if (el.id === "rotagb-farmacia-pagamento" || el.closest("#rotagb-farmacia-pagamento")) return false;
      const t = normalizar(el.textContent);
      return t.includes("farmacias principais em bissau") || t.includes("entrar na farmacia");
    });
    if (!titulo) return;

    const modal = titulo.closest("[role='dialog'], .modal") || titulo.parentElement?.parentElement;
    if (!modal) return;
    if (modal.querySelector("#rotagb-farmacia-pagamento")) return;
    if (normalizar(modal.textContent).includes("metodo de pagamento")) return;

    const alvoInsercao =
      modal.querySelector("input[placeholder*='receita'], input[placeholder*='medicamento'], textarea") ||
      Array.from(modal.querySelectorAll("button")).find((b) => normalizar(b.textContent).includes("cancelar"));

    if (!alvoInsercao || !alvoInsercao.parentElement) return;

    const blocoPag = document.createElement("div");
    blocoPag.id = "rotagb-farmacia-pagamento";
    blocoPag.style.cssText =
      "margin:12px 0;padding:10px;border-radius:12px;background:#f8fafc;border:1px solid #e2e8f0;text-align:left;";

    blocoPag.innerHTML = `
      <div style="font-size:12px;font-weight:800;color:#0f172a;margin-bottom:6px;">Método de Pagamento</div>
      <select id="rotagb-farm-metodo" style="width:100%;padding:8px 10px;border-radius:10px;border:1px solid #cbd5e1;background:#fff;font-size:13px;color:#0f172a;margin-bottom:8px;">
        <option value="Orange Money">Orange Money</option>
        <option value="Telecel">Telecel</option>
        <option value="Dinheiro na Entrega">Dinheiro na Entrega</option>
      </select>
      <input
        id="rotagb-farm-telefone"
        type="tel"
        placeholder="Número Orange Money / Telecel (+245...)"
        style="width:100%;box-sizing:border-box;padding:8px 10px;border-radius:10px;border:1px solid #cbd5e1;background:#fff;font-size:13px;color:#0f172a;"
      />
    `;

    alvoInsercao.parentElement.insertBefore(blocoPag, alvoInsercao.nextSibling);
  }

  function executarFarmacias() {
    atualizarImagemCartaoFarmacias();
    garantirPagamentoFarmacia();
  }

  document.addEventListener("DOMContentLoaded", executarFarmacias);
  window.addEventListener("load", executarFarmacias);
  document.addEventListener("click", (ev) => {
    if (ev.target && ev.target.closest && ev.target.closest("#rotagb-farmacia-pagamento")) return;
    clearTimeout(timerFarmacia);
    timerFarmacia = setTimeout(executarFarmacias, 180);
  });

  executarFarmacias();
})();
(function () {
  if (window.__movimentoConjuntoRotaGB_v7) return;
  window.__movimentoConjuntoRotaGB_v7 = true;

  let timerConjunto = null;
  let angulo = 0;

  function temPinoOuBotaoPrincipal(el) {
    const txt = (el.textContent || "").trim();
    const html = el.innerHTML || "";
    return (
      txt.includes("📍") ||
      txt.includes("📌") ||
      txt.includes("Confirmar Esta Localização") ||
      html.includes("translate(-50%,-100%)") ||
      html.includes("translate(-50%, -100%)")
    );
  }

  function encontrarContentorConjunto() {
    const areaMapa = document.getElementById("mapSection") || document.getElementById("map") || document.body;
    const nosTexto = Array.from(areaMapa.querySelectorAll("div, span, p, strong, a, button")).filter((el) => {
      if (el === areaMapa || el.id === "map") return false;
      if (temPinoOuBotaoPrincipal(el)) return false;
      const t = (el.textContent || "").replace(/\s+/g, " ").trim();
      return t.includes("ROTA GB") && t.includes("Express") && t.length <= 50;
    });

    if (!nosTexto.length) return null;

    nosTexto.sort((a, b) => (a.textContent || "").length - (b.textContent || "").length);
    let alvo = nosTexto[0];

    // Sobe até 3 níveis apenas se o pai continuar compacto e não contiver o pino
    for (let i = 0; i < 3 && alvo.parentElement; i++) {
      const pai = alvo.parentElement;
      if (pai === areaMapa || pai.id === "map" || temPinoOuBotaoPrincipal(pai)) break;
      const rect = pai.getBoundingClientRect();
      const textoPai = (pai.textContent || "").replace(/\s+/g, " ").trim();
      if (textoPai.length <= 60 && rect.width > 40 && rect.width < 220 && rect.height > 20 && rect.height < 120) {
        alvo = pai;
      } else {
        break;
      }
    }

    return alvo;
  }

  function aplicarDeslocamento(el, dx, dy) {
    if (!el) return;
    const st = window.getComputedStyle(el);
    if (st.position === "static") {
      el.style.position = "relative";
    }
    el.style.zIndex = "950";
    el.style.transition = "none";
    el.style.transform = `translate(${dx.toFixed(1)}px, ${dy.toFixed(1)}px)`;
  }

  function passoAnimacao() {
    const conjunto = encontrarContentorConjunto();
    if (!conjunto) return;

    angulo += 0.035;
    const dx = Math.cos(angulo) * 24;
    const dy = Math.sin(angulo * 1.2) * 14;

    aplicarDeslocamento(conjunto, dx, dy);

    // Se houver um ícone/emoji de carro irmão fora do contentor do texto, move-o junto com o mesmo offset
    const areaMapa = document.getElementById("mapSection") || document.getElementById("map") || document.body;
    const iconesSoltos = Array.from(areaMapa.querySelectorAll("div, span, img, svg")).filter((el) => {
      if (el === conjunto || conjunto.contains(el) || el.contains(conjunto)) return false;
      if (temPinoOuBotaoPrincipal(el)) return false;
      const t = (el.textContent || "").trim();
      return (t === "🚗" || t === "🚕") && t.length <= 4;
    });

    iconesSoltos.forEach((icone) => aplicarDeslocamento(icone, dx, dy));
  }

  function iniciar() {
    clearInterval(timerConjunto);
    passoAnimacao();
    timerConjunto = setInterval(passoAnimacao, 40);
  }

  window.addEventListener("load", () => setTimeout(iniciar, 300));
  setTimeout(iniciar, 600);
})();
(function () {
  if (window.__rotaGBViagemTracker_v1) return;
  window.__rotaGBViagemTracker_v1 = true;

  // =========================================================================
  // 1. CONFIGURAÇÃO SUPABASE (preencha URL e anon key do projeto rotagb-db)
  // =========================================================================
  const SUPABASE_URL = window.ROTAGB_SUPABASE_URL || "COLE_AQUI_O_SEU_SUPABASE_URL";
  const SUPABASE_ANON_KEY = window.ROTAGB_SUPABASE_ANON_KEY || "COLE_AQUI_A_SUA_ANON_KEY";
  const TABELA_VIAGENS = "viagens_rotagb";

  // Rota de exemplo em Bissau (ex.: Centro/Praça -> Bairro Militar)
  const ROTA_EXEMPLO = {
    rota: "Centro / Praça -> Bairro Militar",
    valor_xof: 1500,
    metodo_pagamento: "numerario", // 'orange_money', 'telecel', 'numerario'
    motorista_nome: "Motorista Teste ROTA GB",
    origem_lat: 11.8636,
    origem_lng: -15.5977,
    destino_lat: 11.8745,
    destino_lng: -15.5865
  };

  let codigoViagemAtiva = null;
  let timerSimulacao = null;
  let timerLeitura = null;
  let passoAtual = 0;

  function configuradoCorretamente() {
    return (
      typeof SUPABASE_URL === "string" &&
      SUPABASE_URL.startsWith("https://") &&
      !SUPABASE_URL.includes("COLE_AQUI") &&
      typeof SUPABASE_ANON_KEY === "string" &&
      SUPABASE_ANON_KEY.length > 20 &&
      !SUPABASE_ANON_KEY.includes("COLE_AQUI")
    );
  }

  async function apiSupabase(caminho, opcoes = {}) {
    const url = `${SUPABASE_URL.replace(/\/+$/, "")}/rest/v1/${caminho}`;
    const headers = {
      apikey: SUPABASE_ANON_KEY,
      Authorization: `Bearer ${SUPABASE_ANON_KEY}`,
      "Content-Type": "application/json",
      ...(opcoes.headers || {})
    };

    const resp = await fetch(url, { ...opcoes, headers });
    const texto = await resp.text();
    let dados = null;
    try {
      dados = texto ? JSON.parse(texto) : null;
    } catch (_) {
      dados = texto;
    }

    if (!resp.ok) {
      throw new Error(typeof dados === "string" ? dados : JSON.stringify(dados));
    }
    return dados;
  }

  // =========================================================================
  // 2. INTERFACE SIMPLES DE TESTE & ACOMPANHAMENTO
  // =========================================================================
  function criarPainelTeste() {
    if (document.getElementById("rotagb-tracker-box")) return;

    const box = document.createElement("div");
    box.id = "rotagb-tracker-box";
    box.style.cssText = [
      "position: fixed",
      "bottom: 14px",
      "right: 14px",
      "z-index: 9999",
      "width: 290px",
      "background: #ffffff",
      "color: #0f172a",
      "border: 1px solid #cbd5e1",
      "border-radius: 12px",
      "box-shadow: 0 10px 25px rgba(15, 23, 42, 0.16)",
      "padding: 12px",
      "font-family: system-ui, -apple-system, sans-serif",
      "font-size: 12px"
    ].join(";");

    box.innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
        <strong style="color:#0f172a;font-size:13px;">ROTA GB · Teste Viagem</strong>
        <button id="rgbt-minimizar" type="button" style="border:none;background:#e2e8f0;color:#0f172a;border-radius:6px;padding:2px 7px;cursor:pointer;font-size:11px;">_</button>
      </div>
      <div id="rgbt-corpo">
        <div id="rgbt-info" style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:8px;padding:8px;margin-bottom:8px;line-height:1.45;">
          Pronto para criar e acompanhar uma viagem em <strong>viagens_rotagb</strong>.
        </div>
        <div style="display:flex;gap:6px;">
          <button id="rgbt-iniciar" type="button" style="flex:1;border:none;background:#0284c7;color:#ffffff;font-weight:600;border-radius:8px;padding:7px 8px;cursor:pointer;">Iniciar Teste</button>
          <button id="rgbt-parar" type="button" style="border:1px solid #cbd5e1;background:#ffffff;color:#334155;font-weight:600;border-radius:8px;padding:7px 8px;cursor:pointer;">Parar</button>
        </div>
      </div>
    `;

    document.body.appendChild(box);

    document.getElementById("rgbt-iniciar").addEventListener("click", iniciarTesteViagem);
    document.getElementById("rgbt-parar").addEventListener("click", pararSimulacao);
    document.getElementById("rgbt-minimizar").addEventListener("click", () => {
      const corpo = document.getElementById("rgbt-corpo");
      if (!corpo) return;
      corpo.style.display = corpo.style.display === "none" ? "block" : "none";
    });
  }

  function atualizarTextoPainel(html) {
    const el = document.getElementById("rgbt-info");
    if (el) el.innerHTML = html;
  }

  // =========================================================================
  // 3. CRIAR VIAGEM, SIMULAR MOVIMENTO E ACOMPANHAR ESTADO
  // =========================================================================
  async function criarViagemNaBase() {
    const codigo = `ROTA-${Date.now().toString().slice(-6)}`;
    const novaViagem = {
      codigo_viagem: codigo,
      rota: ROTA_EXEMPLO.rota,
      valor_xof: ROTA_EXEMPLO.valor_xof,
      metodo_pagamento: ROTA_EXEMPLO.metodo_pagamento,
      status: "pendente",
      motorista_nome: ROTA_EXEMPLO.motorista_nome,
      origem_lat: ROTA_EXEMPLO.origem_lat,
      origem_lng: ROTA_EXEMPLO.origem_lng,
      destino_lat: ROTA_EXEMPLO.destino_lat,
      destino_lng: ROTA_EXEMPLO.destino_lng,
      atual_lat: ROTA_EXEMPLO.origem_lat,
      atual_lng: ROTA_EXEMPLO.origem_lng,
      atualizado_em: new Date().toISOString()
    };

    const criada = await apiSupabase(TABELA_VIAGENS, {
      method: "POST",
      headers: { Prefer: "return=representation" },
      body: JSON.stringify(novaViagem)
    });

    const registo = Array.isArray(criada) ? criada[0] : criada;
    return registo?.codigo_viagem || codigo;
  }

  async function atualizarPosicaoViagem(codigo, payload) {
    return apiSupabase(
      `${TABELA_VIAGENS}?codigo_viagem=eq.${encodeURIComponent(codigo)}`,
      {
        method: "PATCH",
        headers: { Prefer: "return=representation" },
        body: JSON.stringify({
          ...payload,
          atualizado_em: new Date().toISOString()
        })
      }
    );
  }

  async function lerViagemAtual(codigo) {
    const lista = await apiSupabase(
      `${TABELA_VIAGENS}?codigo_viagem=eq.${encodeURIComponent(codigo)}&select=*`
    );
    return Array.isArray(lista) && lista.length ? lista[0] : null;
  }

  function pararSimulacao() {
    clearInterval(timerSimulacao);
    clearInterval(timerLeitura);
    timerSimulacao = null;
    timerLeitura = null;
  }

  async function iniciarTesteViagem() {
    if (!configuradoCorretamente()) {
      atualizarTextoPainel(
        "Preencha primeiro <strong>SUPABASE_URL</strong> e <strong>SUPABASE_ANON_KEY</strong> no bloco do <code>app.js</code>."
      );
      return;
    }

    pararSimulacao();
    passoAtual = 0;

    try {
      atualizarTextoPainel("A criar viagem de teste no Supabase...");
      codigoViagemAtiva = await criarViagemNaBase();

      // Marca como aceite e começa a avançar em 10 passos até ao destino
      await atualizarPosicaoViagem(codigoViagemAtiva, {
        status: "aceite",
        atual_lat: ROTA_EXEMPLO.origem_lat,
        atual_lng: ROTA_EXEMPLO.origem_lng
      });

      const totalPassos = 10;

      timerSimulacao = setInterval(async () => {
        try {
          passoAtual += 1;
          const frac = Math.min(passoAtual / totalPassos, 1);

          const latAtual =
            ROTA_EXEMPLO.origem_lat +
            (ROTA_EXEMPLO.destino_lat - ROTA_EXEMPLO.origem_lat) * frac;
          const lngAtual =
            ROTA_EXEMPLO.origem_lng +
            (ROTA_EXEMPLO.destino_lng - ROTA_EXEMPLO.origem_lng) * frac;

          let proximoStatus = "em_viagem";
          if (passoAtual === 1) proximoStatus = "a_caminho_recolha";
          else if (passoAtual < totalPassos) proximoStatus = "em_viagem";
          else proximoStatus = "concluida";

          await atualizarPosicaoViagem(codigoViagemAtiva, {
            status: proximoStatus,
            atual_lat: Number(latAtual.toFixed(6)),
            atual_lng: Number(lngAtual.toFixed(6))
          });

          if (passoAtual >= totalPassos) {
            clearInterval(timerSimulacao);
            timerSimulacao = null;
          }
        } catch (err) {
          console.error("Erro ao atualizar viagem:", err);
        }
      }, 2500);

      // Acompanha a viagem lendo da base de dados a cada 2,5 segundos
      const acompanhar = async () => {
        if (!codigoViagemAtiva) return;
        try {
          const viagem = await lerViagemAtual(codigoViagemAtiva);
          if (!viagem) return;

          atualizarTextoPainel(
            `<div><strong>Código:</strong> ${viagem.codigo_viagem}</div>` +
            `<div><strong>Estado:</strong> ${viagem.status}</div>` +
            `<div><strong>Valor:</strong> ${viagem.valor_xof} XOF (${viagem.metodo_pagamento})</div>` +
            `<div><strong>GPS:</strong> ${Number(viagem.atual_lat || 0).toFixed(4)}, ${Number(viagem.atual_lng || 0).toFixed(4)}</div>` +
            `<div style="color:#64748b;margin-top:3px;">Atualizado: ${new Date(viagem.atualizado_em).toLocaleTimeString()}</div>`
          );

          if (viagem.status === "concluida" && !timerSimulacao) {
            clearInterval(timerLeitura);
            timerLeitura = null;
          }
        } catch (err) {
          console.error("Erro ao ler viagem:", err);
        }
      };

      await acompanhar();
      timerLeitura = setInterval(acompanhar, 2500);
    } catch (err) {
      console.error("Erro ao iniciar viagem de teste:", err);
      atualizarTextoPainel(
        `Erro ao ligar ao Supabase. Verifique URL, chave e políticas RLS.<br><small>${String(err.message || err)}</small>`
      );
    }
  }

  window.addEventListener("load", criarPainelTeste);
  setTimeout(criarPainelTeste, 500);
})();
(function () {
  if (window.__controloConvenienciaRotaGB_v2) return;
  window.__controloConvenienciaRotaGB_v2 = true;

  // Catálogo completo da Loja de Conveniência (igual ao estilo de restaurantes/supermercados)
  const ITENS_CONVENIENCIA = [
    {
      id: "conv_bebidas",
      nome: "Pack Bebidas Frescas (6 un.)",
      desc: "Bebidas geladas variadas para entrega rápida",
      preco: 3600,
      img: "https://images.unsplash.com/photo-1513558161293-cdaf765ed2fd?auto=format&fit=crop&w=200&q=80"
    },
    {
      id: "conv_gelo",
      nome: "Saco de Gelo para Eventos",
      desc: "Gelo limpo embalado para festas e casa",
      preco: 1200,
      img: "https://images.unsplash.com/photo-1551024709-8f23befc6f87?auto=format&fit=crop&w=200&q=80"
    },
    {
      id: "conv_agua",
      nome: "Pack Água Mineral (6 x 1.5L)",
      desc: "Água purificada fresca para casa ou viagem",
      preco: 2500,
      img: "https://images.unsplash.com/photo-1560023907-5f339617ea30?auto=format&fit=crop&w=200&q=80"
    },
    {
      id: "conv_snacks",
      nome: "Kit Snacks & Bolachas",
      desc: "Variedade de aperitivos doces e salgados",
      preco: 2000,
      img: "https://images.unsplash.com/photo-1599490659213-e2b9527bd087?auto=format&fit=crop&w=200&q=80"
    }
  ];

  const quantidades = {};
  ITENS_CONVENIENCIA.forEach((item) => {
    quantidades[item.id] = 0;
  });

  function obterTituloModalAberto() {
    // Procura apenas os cabeçalhos principais (h1, h2, h3) que estão realmente visíveis no modal aberto
    const cabecalhos = Array.from(document.querySelectorAll("h1, h2, h3")).filter(
      (el) => el.offsetParent !== null && el.getBoundingClientRect().height > 0
    );
    for (const h of cabecalhos) {
      const txt = (h.textContent || "").trim().toLowerCase();
      if (
        txt.includes("lojas de conveniência") ||
        txt.includes("loja de conveniência") ||
        txt.includes("trip / táxi") ||
        txt.includes("aluguer de carros") ||
        txt.includes("toca-toca") ||
        txt.includes("restaurante") ||
        txt.includes("supermercado") ||
        txt.includes("farmácia")
      ) {
        return txt;
      }
    }
    return "";
  }

  function calcularTotalConveniencia() {
    return ITENS_CONVENIENCIA.reduce(
      (soma, item) => soma + (quantidades[item.id] || 0) * item.preco,
      0
    );
  }

  function renderizarCartaoConveniencia() {
    const box = document.createElement("div");
    box.id = "rotagb-conveniencia-menu-box";
    box.style.cssText = [
      "margin: 14px 0",
      "padding: 14px",
      "background: #ffffff",
      "border: 1px solid #e2e8f0",
      "border-radius: 14px",
      "box-shadow: 0 2px 8px rgba(15, 23, 42, 0.05)",
      "text-align: left"
    ].join(";");

    const linhasHtml = ITENS_CONVENIENCIA.map(
      (item) => `
      <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;padding:10px 0;border-bottom:1px solid #f1f5f9;">
        <img src="${item.img}" alt="${item.nome}" style="width:54px;height:54px;border-radius:10px;object-fit:cover;flex-shrink:0;" />
        <div style="flex:1;min-width:0;">
          <div style="font-weight:700;font-size:14px;color:#0f172a;line-height:1.25;">${item.nome}</div>
          <div style="font-size:12px;color:#64748b;margin:2px 0 4px 0;line-height:1.3;">${item.desc}</div>
          <div style="font-weight:700;font-size:13px;color:#059669;">${item.preco} XOF</div>
        </div>
        <div style="display:flex;align-items:center;gap:8px;flex-shrink:0;">
          <button type="button" data-conv-acao="menos" data-conv-id="${item.id}" style="width:30px;height:30px;border-radius:8px;border:1px solid #cbd5e1;background:#ffffff;color:#0f172a;font-weight:700;cursor:pointer;">-</button>
          <span id="conv-qtd-${item.id}" style="min-width:16px;text-align:center;font-weight:700;font-size:14px;color:#0f172a;">${quantidades[item.id] || 0}</span>
          <button type="button" data-conv-acao="mais" data-conv-id="${item.id}" style="width:30px;height:30px;border-radius:8px;border:none;background:#0f172a;color:#ffffff;font-weight:700;cursor:pointer;">+</button>
        </div>
      </div>
    `
    ).join("");

    box.innerHTML = `
      <div style="font-weight:800;font-size:15px;color:#0f172a;margin-bottom:8px;">
        Conveniência &amp; Preços — Convenience Store Bissau
      </div>
      <div>${linhasHtml}</div>
      <div style="display:flex;justify-content:space-between;align-items:center;margin-top:12px;padding-top:8px;font-weight:800;font-size:14px;color:#0f172a;">
        <span>Total Selecionado:</span>
        <span id="conv-total-xof" style="color:#059669;">${calcularTotalConveniencia()} XOF</span>
      </div>
    `;

    box.addEventListener("click", (e) => {
      const btn = e.target.closest("button[data-conv-id]");
      if (!btn) return;
      const id = btn.getAttribute("data-conv-id");
      const acao = btn.getAttribute("data-conv-acao");
      if (acao === "mais") {
        quantidades[id] = (quantidades[id] || 0) + 1;
      } else if (acao === "menos") {
        quantidades[id] = Math.max(0, (quantidades[id] || 0) - 1);
      }

      const spanQtd = document.getElementById(`conv-qtd-${id}`);
      if (spanQtd) spanQtd.textContent = String(quantidades[id]);

      const spanTotal = document.getElementById("conv-total-xof");
      if (spanTotal) spanTotal.textContent = `${calcularTotalConveniencia()} XOF`;
    });

    return box;
  }

  function sincronizarModalConveniencia() {
    const titulo = obterTituloModalAberto();
    const ehConveniencia =
      titulo.includes("lojas de conveniência") || titulo.includes("loja de conveniência");

    // 1. Esconde qualquer bloco antigo injetado nos outros modais (Táxi, Aluguer, Toca-toca)
    document.querySelectorAll("div, section").forEach((el) => {
      if (el.id === "rotagb-conveniencia-menu-box" || el.closest("#rotagb-conveniencia-menu-box")) {
        return;
      }
      const txt = (el.textContent || "").toLowerCase();
      if (
        (txt.includes("conveniência & preços") || txt.includes("pack bebidas frescas")) &&
        !txt.includes("anterior") &&
        el.offsetHeight > 50 &&
        el.offsetHeight < 850
      ) {
        el.style.setProperty("display", "none", "important");
      }
    });

    const menuAtual = document.getElementById("rotagb-conveniencia-menu-box");

    // 2. Se NÃO for a Loja de Conveniência, remove o menu e sai
    if (!ehConveniencia) {
      if (menuAtual) menuAtual.remove();
      return;
    }

    // 3. Se FOR a Loja de Conveniência e o menu ainda não estiver lá, insere antes de "Método de Pagamento:"
    if (!menuAtual) {
      const labels = Array.from(document.querySelectorAll("label, div, p, span")).filter(
        (el) =>
          el.offsetParent !== null &&
          (el.textContent || "").trim().toLowerCase().startsWith("método de pagamento")
      );
      if (labels.length > 0) {
        const alvo = labels[0];
        alvo.parentNode.insertBefore(renderizarCartaoConveniencia(), alvo);
      }
    }
  }

  window.addEventListener("load", sincronizarModalConveniencia);
  document.addEventListener("click", () => {
    setTimeout(sincronizarModalConveniencia, 40);
    setTimeout(sincronizarModalConveniencia, 200);
  });

  const obs = new MutationObserver(() => sincronizarModalConveniencia());
  if (document.body) {
    obs.observe(document.body, { childList: true, subtree: true });
  }
})();
(function () {
  if (window.__rotaGBViagemTracker_v2) return;
  window.__rotaGBViagemTracker_v2 = true;

  const SUPABASE_URL = window.ROTAGB_SUPABASE_URL || "COLE_AQUI_O_SEU_SUPABASE_URL";
  const SUPABASE_ANON_KEY = window.ROTAGB_SUPABASE_ANON_KEY || "COLE_AQUI_A_SUA_ANON_KEY";
  const TABELA_VIAGENS = "viagens_rotagb";

  const ROTA_EXEMPLO = {
    rota: "Centro / Praça -> Bairro Militar",
    valor_xof: 1500,
    metodo_pagamento: "numerario",
    motorista_nome: "Motorista Teste ROTA GB",
    origem_lat: 11.8636,
    origem_lng: -15.5977,
    destino_lat: 11.8745,
    destino_lng: -15.5865
  };

  let codigoViagemAtiva = null;
  let timerSimulacao = null;
  let timerLeitura = null;
  let passoAtual = 0;

  function modoTesteAtivo() {
    const params = new URLSearchParams(window.location.search);
    return params.get("teste") === "rotagb" || window.__ROTAGB_MODO_TESTE__ === true;
  }

  function removerPainelTeste() {
    const existente = document.getElementById("rotagb-tracker-box");
    if (existente) existente.remove();
  }

  function configuradoCorretamente() {
    return (
      typeof SUPABASE_URL === "string" &&
      SUPABASE_URL.startsWith("https://") &&
      !SUPABASE_URL.includes("COLE_AQUI") &&
      typeof SUPABASE_ANON_KEY === "string" &&
      SUPABASE_ANON_KEY.length > 20 &&
      !SUPABASE_ANON_KEY.includes("COLE_AQUI")
    );
  }

  async function apiSupabase(caminho, opcoes = {}) {
    const url = `${SUPABASE_URL.replace(/\/+$/, "")}/rest/v1/${caminho}`;
    const headers = {
      apikey: SUPABASE_ANON_KEY,
      Authorization: `Bearer ${SUPABASE_ANON_KEY}`,
      "Content-Type": "application/json",
      ...(opcoes.headers || {})
    };

    const resp = await fetch(url, { ...opcoes, headers });
    const texto = await resp.text();
    let dados = null;
    try {
      dados = texto ? JSON.parse(texto) : null;
    } catch (_) {
      dados = texto;
    }

    if (!resp.ok) {
      throw new Error(typeof dados === "string" ? dados : JSON.stringify(dados));
    }
    return dados;
  }

  function criarPainelTeste() {
    if (!modoTesteAtivo()) {
      removerPainelTeste();
      return;
    }
    if (document.getElementById("rotagb-tracker-box")) return;

    const box = document.createElement("div");
    box.id = "rotagb-tracker-box";
    box.style.cssText = [
      "position: fixed",
      "bottom: 14px",
      "right: 14px",
      "z-index: 9999",
      "width: 290px",
      "background: #ffffff",
      "color: #0f172a",
      "border: 1px solid #cbd5e1",
      "border-radius: 12px",
      "box-shadow: 0 10px 25px rgba(15, 23, 42, 0.16)",
      "padding: 12px",
      "font-family: system-ui, -apple-system, sans-serif",
      "font-size: 12px"
    ].join(";");

    box.innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
        <strong style="color:#0f172a;font-size:13px;">ROTA GB · Teste Viagem</strong>
        <button id="rgbt-minimizar" type="button" style="border:none;background:#e2e8f0;color:#0f172a;border-radius:6px;padding:2px 7px;cursor:pointer;font-size:11px;">_</button>
      </div>
      <div id="rgbt-corpo">
        <div id="rgbt-info" style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:8px;padding:8px;margin-bottom:8px;line-height:1.45;">
          Pronto para criar e acompanhar uma viagem em <strong>viagens_rotagb</strong>.
        </div>
        <div style="display:flex;gap:6px;">
          <button id="rgbt-iniciar" type="button" style="flex:1;border:none;background:#0284c7;color:#ffffff;font-weight:600;border-radius:8px;padding:7px 8px;cursor:pointer;">Iniciar Teste</button>
          <button id="rgbt-parar" type="button" style="border:1px solid #cbd5e1;background:#ffffff;color:#334155;font-weight:600;border-radius:8px;padding:7px 8px;cursor:pointer;">Parar</button>
        </div>
      </div>
    `;

    document.body.appendChild(box);

    document.getElementById("rgbt-iniciar").addEventListener("click", iniciarTesteViagem);
    document.getElementById("rgbt-parar").addEventListener("click", pararSimulacao);
    document.getElementById("rgbt-minimizar").addEventListener("click", () => {
      const corpo = document.getElementById("rgbt-corpo");
      if (!corpo) return;
      corpo.style.display = corpo.style.display === "none" ? "block" : "none";
    });
  }

  function atualizarTextoPainel(html) {
    const el = document.getElementById("rgbt-info");
    if (el) el.innerHTML = html;
  }

  async function criarViagemNaBase() {
    const codigo = `ROTA-${Date.now().toString().slice(-6)}`;
    const novaViagem = {
      codigo_viagem: codigo,
      rota: ROTA_EXEMPLO.rota,
      valor_xof: ROTA_EXEMPLO.valor_xof,
      metodo_pagamento: ROTA_EXEMPLO.metodo_pagamento,
      status: "pendente",
      motorista_nome: ROTA_EXEMPLO.motorista_nome,
      origem_lat: ROTA_EXEMPLO.origem_lat,
      origem_lng: ROTA_EXEMPLO.origem_lng,
      destino_lat: ROTA_EXEMPLO.destino_lat,
      destino_lng: ROTA_EXEMPLO.destino_lng,
      atual_lat: ROTA_EXEMPLO.origem_lat,
      atual_lng: ROTA_EXEMPLO.origem_lng,
      atualizado_em: new Date().toISOString()
    };

    const criada = await apiSupabase(TABELA_VIAGENS, {
      method: "POST",
      headers: { Prefer: "return=representation" },
      body: JSON.stringify(novaViagem)
    });

    const registo = Array.isArray(criada) ? criada[0] : criada;
    return registo?.codigo_viagem || codigo;
  }

  async function atualizarPosicaoViagem(codigo, payload) {
    return apiSupabase(
      `${TABELA_VIAGENS}?codigo_viagem=eq.${encodeURIComponent(codigo)}`,
      {
        method: "PATCH",
        headers: { Prefer: "return=representation" },
        body: JSON.stringify({
          ...payload,
          atualizado_em: new Date().toISOString()
        })
      }
    );
  }

  async function lerViagemAtual(codigo) {
    const lista = await apiSupabase(
      `${TABELA_VIAGENS}?codigo_viagem=eq.${encodeURIComponent(codigo)}&select=*`
    );
    return Array.isArray(lista) && lista.length ? lista[0] : null;
  }

  function pararSimulacao() {
    clearInterval(timerSimulacao);
    clearInterval(timerLeitura);
    timerSimulacao = null;
    timerLeitura = null;
  }

  async function iniciarTesteViagem() {
    if (!configuradoCorretamente()) {
      atualizarTextoPainel(
        "Preencha primeiro <strong>SUPABASE_URL</strong> e <strong>SUPABASE_ANON_KEY</strong> no bloco do <code>app.js</code>."
      );
      return;
    }

    pararSimulacao();
    passoAtual = 0;

    try {
      atualizarTextoPainel("A criar viagem de teste no Supabase...");
      codigoViagemAtiva = await criarViagemNaBase();

      await atualizarPosicaoViagem(codigoViagemAtiva, {
        status: "aceite",
        atual_lat: ROTA_EXEMPLO.origem_lat,
        atual_lng: ROTA_EXEMPLO.origem_lng
      });

      const totalPassos = 10;

      timerSimulacao = setInterval(async () => {
        try {
          passoAtual += 1;
          const frac = Math.min(passoAtual / totalPassos, 1);

          const latAtual =
            ROTA_EXEMPLO.origem_lat +
            (ROTA_EXEMPLO.destino_lat - ROTA_EXEMPLO.origem_lat) * frac;
          const lngAtual =
            ROTA_EXEMPLO.origem_lng +
            (ROTA_EXEMPLO.destino_lng - ROTA_EXEMPLO.origem_lng) * frac;

          let proximoStatus = "em_viagem";
          if (passoAtual === 1) proximoStatus = "a_caminho_recolha";
          else if (passoAtual < totalPassos) proximoStatus = "em_viagem";
          else proximoStatus = "concluida";

          await atualizarPosicaoViagem(codigoViagemAtiva, {
            status: proximoStatus,
            atual_lat: Number(latAtual.toFixed(6)),
            atual_lng: Number(lngAtual.toFixed(6))
          });

          if (passoAtual >= totalPassos) {
            clearInterval(timerSimulacao);
            timerSimulacao = null;
          }
        } catch (err) {
          console.error("Erro ao atualizar viagem:", err);
        }
      }, 2500);

      const acompanhar = async () => {
        if (!codigoViagemAtiva) return;
        try {
          const viagem = await lerViagemAtual(codigoViagemAtiva);
          if (!viagem) return;

          atualizarTextoPainel(
            `<div><strong>Código:</strong> ${viagem.codigo_viagem}</div>` +
            `<div><strong>Estado:</strong> ${viagem.status}</div>` +
            `<div><strong>Valor:</strong> ${viagem.valor_xof} XOF (${viagem.metodo_pagamento})</div>` +
            `<div><strong>GPS:</strong> ${Number(viagem.atual_lat || 0).toFixed(4)}, ${Number(viagem.atual_lng || 0).toFixed(4)}</div>` +
            `<div style="color:#64748b;margin-top:3px;">Atualizado: ${new Date(viagem.atualizado_em).toLocaleTimeString()}</div>`
          );

          if (viagem.status === "concluida" && !timerSimulacao) {
            clearInterval(timerLeitura);
            timerLeitura = null;
          }
        } catch (err) {
          console.error("Erro ao ler viagem:", err);
        }
      };

      await acompanhar();
      timerLeitura = setInterval(acompanhar, 2500);
    } catch (err) {
      console.error("Erro ao iniciar viagem de teste:", err);
      atualizarTextoPainel(
        `Erro ao ligar ao Supabase. Verifique URL, chave e políticas RLS.<br><small>${String(err.message || err)}</small>`
      );
    }
  }

  window.addEventListener("load", criarPainelTeste);
  setTimeout(criarPainelTeste, 500);
})();
(function () {
  if (window.__rotaGBRastreioAoVivo_v1) return;
  window.__rotaGBRastreioAoVivo_v1 = true;

  const SUPABASE_URL = window.ROTAGB_SUPABASE_URL || "COLE_AQUI_O_SEU_SUPABASE_URL";
  const SUPABASE_ANON_KEY = window.ROTAGB_SUPABASE_ANON_KEY || "COLE_AQUI_A_SUA_ANON_KEY";
  const TABELA_VIAGENS = "viagens_rotagb";
  const STORAGE_KEY_VIAGEM = "rotagb_codigo_viagem_ativa";

  let marcadorMotorista = null;
  let marcadorDestino = null;
  let timerRastreio = null;

  const LABELS_STATUS = {
    pendente: "A procurar motorista próximo...",
    aceite: "Motorista atribuído · A preparar saída",
    a_caminho_recolha: "Motorista a caminho do ponto de recolha",
    em_viagem: "Em viagem rumo ao destino",
    concluida: "Viagem concluída · Chegou ao destino",
    cancelada: "Viagem cancelada"
  };

  function modoAdminAtivo() {
    const params = new URLSearchParams(window.location.search);
    return params.get("teste") === "rotagb" || window.__ROTAGB_MODO_TESTE__ === true;
  }

  function credenciaisValidas() {
    return (
      typeof SUPABASE_URL === "string" &&
      SUPABASE_URL.startsWith("https://") &&
      !SUPABASE_URL.includes("COLE_AQUI") &&
      typeof SUPABASE_ANON_KEY === "string" &&
      SUPABASE_ANON_KEY.length > 20 &&
      !SUPABASE_ANON_KEY.includes("COLE_AQUI")
    );
  }

  async function consultarSupabase(query) {
    const url = `${SUPABASE_URL.replace(/\/+$/, "")}/rest/v1/${query}`;
    const resp = await fetch(url, {
      headers: {
        apikey: SUPABASE_ANON_KEY,
        Authorization: `Bearer ${SUPABASE_ANON_KEY}`,
        "Content-Type": "application/json"
      }
    });
    if (!resp.ok) throw new Error(await resp.text());
    return resp.json();
  }

  // Encontra a instância do mapa Leaflet existente na página
  function obterMapaLeaflet() {
    if (window.map && typeof window.map.setView === "function" && window.L) {
      return window.map;
    }
    for (const chave of Object.keys(window)) {
      const obj = window[chave];
      if (obj && typeof obj === "object" && typeof obj.addLayer === "function" && typeof obj.setView === "function") {
        return obj;
      }
    }
    return null;
  }

  // Cria ou atualiza o marcador do carro + destino no mapa
  function atualizarMarcadoresNoMapa(viagem) {
    const mapa = obterMapaLeaflet();
    if (!mapa || !window.L) return;

    const lat = Number(viagem.atual_lat || viagem.origem_lat);
    const lng = Number(viagem.atual_lng || viagem.origem_lng);
    if (!lat || !lng) return;

    const iconeCarro = window.L.divIcon({
      className: "rotagb-live-driver-marker",
      html: `
        <div style="display:flex;flex-direction:column;align-items:center;transform:translate(-50%,-50%);">
          <div style="background:#0f172a;color:#ffffff;font-size:11px;font-weight:700;padding:3px 8px;border-radius:999px;white-space:nowrap;box-shadow:0 2px 6px rgba(0,0,0,0.3);margin-bottom:3px;">
            ${viagem.motorista_nome || "Motorista ROTA GB"}
          </div>
          <div style="width:32px;height:32px;border-radius:50%;background:#0284c7;border:3px solid #ffffff;display:flex;align-items:center;justify-content:center;color:#ffffff;font-size:15px;box-shadow:0 4px 10px rgba(2,132,199,0.45);">
            🚗
          </div>
        </div>
      `,
      iconSize: [0, 0]
    });

    if (!marcadorMotorista) {
      marcadorMotorista = window.L.marker([lat, lng], { icon: iconeCarro }).addTo(mapa);
    } else {
      marcadorMotorista.setLatLng([lat, lng]);
      marcadorMotorista.setIcon(iconeCarro);
    }

    // Marca o ponto de destino se existir
    const destLat = Number(viagem.destino_lat);
    const destLng = Number(viagem.destino_lng);
    if (destLat && destLng) {
      if (!marcadorDestino) {
        marcadorDestino = window.L.circleMarker([destLat, destLng], {
          radius: 8,
          color: "#059669",
          fillColor: "#10b981",
          fillOpacity: 0.9,
          weight: 2
        })
          .bindPopup(`Destino: ${viagem.rota || "Chegada"}`)
          .addTo(mapa);
      } else {
        marcadorDestino.setLatLng([destLat, destLng]);
      }
    }

    // Centra suavemente o mapa no motorista enquanto a viagem decorre
    if (viagem.status !== "concluida" && viagem.status !== "cancelada") {
      mapa.panTo([lat, lng], { animate: true });
    }
  }

  // Barra limpa de acompanhamento para o cliente (e seletor extra só no modo admin)
  function renderizarBarraAcompanhamento(viagem, todasAtivas = []) {
    let barra = document.getElementById("rotagb-client-tracking-bar");

    if (!viagem && !modoAdminAtivo()) {
      if (barra) barra.remove();
      return;
    }

    if (!barra) {
      barra = document.createElement("div");
      barra.id = "rotagb-client-tracking-bar";
      barra.style.cssText = [
        "position: fixed",
        "left: 12px",
        "right: 12px",
        "bottom: 14px",
        "max-width: 440px",
        "margin: 0 auto",
        "z-index: 9998",
        "background: #ffffff",
        "color: #0f172a",
        "border: 1px solid #cbd5e1",
        "border-radius: 14px",
        "box-shadow: 0 12px 28px rgba(15, 23, 42, 0.18)",
        "padding: 12px 14px",
        "font-family: system-ui, -apple-system, sans-serif",
        "font-size: 13px"
      ].join(";");
      document.body.appendChild(barra);
    }

    let seletorAdminHtml = "";
    if (modoAdminAtivo()) {
      const opcoes = todasAtivas.length
        ? todasAtivas
            .map(
              (v) =>
                `<option value="${v.codigo_viagem}" ${
                  viagem && v.codigo_viagem === viagem.codigo_viagem ? "selected" : ""
                }>${v.codigo_viagem} · ${v.motorista_nome || "Motorista"} (${v.status})</option>`
            )
            .join("")
        : `<option value="">Sem viagens ativas no momento</option>`;

      seletorAdminHtml = `
        <div style="margin-bottom:8px;padding-bottom:8px;border-bottom:1px solid #e2e8f0;">
          <label style="display:block;font-size:11px;font-weight:700;color:#0284c7;margin-bottom:4px;">
            CONTROLO CENTRAL · Escolher motorista para seguir:
          </label>
          <select id="rotagb-select-motorista" style="width:100%;padding:6px 8px;border-radius:8px;border:1px solid #cbd5e1;font-size:12px;background:#f8fafc;">
            ${opcoes}
          </select>
        </div>
      `;
    }

    if (!viagem) {
      barra.innerHTML = `${seletorAdminHtml}<div style="color:#64748b;font-size:12px;">Nenhuma viagem selecionada para seguir no mapa.</div>`;
    } else {
      const textoEstado = LABELS_STATUS[viagem.status] || viagem.status;
      const corBadge =
        viagem.status === "concluida"
          ? "#059669"
          : viagem.status === "em_viagem"
          ? "#0284c7"
          : "#d97706";

      barra.innerHTML = `
        ${seletorAdminHtml}
        <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;">
          <div>
            <div style="font-weight:800;font-size:14px;color:#0f172a;">
              ${viagem.motorista_nome || "Motorista ROTA GB"}
            </div>
            <div style="font-size:12px;color:#475569;margin-top:2px;">
              ${viagem.rota || "Rota em Bissau"} · <strong>${viagem.valor_xof || 0} XOF</strong>
            </div>
          </div>
          <span style="background:${corBadge};color:#ffffff;font-size:11px;font-weight:700;padding:4px 9px;border-radius:999px;white-space:nowrap;">
            ${viagem.codigo_viagem}
          </span>
        </div>
        <div style="margin-top:8px;padding:7px 10px;background:#f8fafc;border-radius:8px;border:1px solid #e2e8f0;display:flex;justify-content:space-between;align-items:center;">
          <span style="font-weight:600;color:#0f172a;">${textoEstado}</span>
          <button id="rotagb-fechar-rastreio" type="button" style="border:none;background:transparent;color:#64748b;font-size:12px;cursor:pointer;text-decoration:underline;">
            Fechar
          </button>
        </div>
      `;
    }

    const selectEl = document.getElementById("rotagb-select-motorista");
    if (selectEl) {
      selectEl.onchange = (e) => {
        const novoCodigo = e.target.value;
        if (novoCodigo) {
          localStorage.setItem(STORAGE_KEY_VIAGEM, novoCodigo);
          cicloRastreio();
        }
      };
    }

    const btnFechar = document.getElementById("rotagb-fechar-rastreio");
    if (btnFechar) {
      btnFechar.onclick = () => {
        localStorage.removeItem(STORAGE_KEY_VIAGEM);
        if (marcadorMotorista) {
          marcadorMotorista.remove();
          marcadorMotorista = null;
        }
        if (marcadorDestino) {
          marcadorDestino.remove();
          marcadorDestino = null;
        }
        barra.remove();
      };
    }
  }

  async function cicloRastreio() {
    if (!credenciaisValidas()) return;

    try {
      let todasAtivas = [];
      if (modoAdminAtivo()) {
        todasAtivas = await consultarSupabase(
          `${TABELA_VIAGENS}?status=neq.cancelada&order=criado_em.desc&limit=20`
        );
      }

      let codigoAtivo = localStorage.getItem(STORAGE_KEY_VIAGEM);

      // No modo admin, se não houver código guardado, seleciona automaticamente a viagem mais recente
      if (!codigoAtivo && modoAdminAtivo() && todasAtivas.length > 0) {
        codigoAtivo = todasAtivas[0].codigo_viagem;
        localStorage.setItem(STORAGE_KEY_VIAGEM, codigoAtivo);
      }

      if (!codigoAtivo) {
        renderizarBarraAcompanhamento(null, todasAtivas);
        return;
      }

      const resultados = await consultarSupabase(
        `${TABELA_VIAGENS}?codigo_viagem=eq.${encodeURIComponent(codigoAtivo)}&select=*`
      );
      const viagem = Array.isArray(resultados) && resultados.length ? resultados[0] : null;

      if (!viagem) {
        localStorage.removeItem(STORAGE_KEY_VIAGEM);
        renderizarBarraAcompanhamento(null, todasAtivas);
        return;
      }

      atualizarMarcadoresNoMapa(viagem);
      renderizarBarraAcompanhamento(viagem, todasAtivas);
    } catch (err) {
      console.error("Erro no rastreio em tempo real ROTA GB:", err);
    }
  }

  // Função pública para chamar quando o cliente confirmar um pedido de Táxi/Moto
  window.seguirViagemRotaGB = function (codigoViagem) {
    if (!codigoViagem) return;
    localStorage.setItem(STORAGE_KEY_VIAGEM, String(codigoViagem));
    cicloRastreio();
  };

  function iniciarServicoRastreio() {
    if (timerRastreio) clearInterval(timerRastreio);
    cicloRastreio();
    timerRastreio = setInterval(cicloRastreio, 3000);
  }

  window.addEventListener("load", iniciarServicoRastreio);
  setTimeout(iniciarServicoRastreio, 800);
})();
/* === CONFIGURAÇÃO & RASTREIO AO VIVO ROTA GB (FINAL DO APP.JS) === */
window.ROTAGB_SUPABASE_URL = "https://ymuldaviwfbcvocfknaw.supabase.co";
window.ROTAGB_SUPABASE_ANON_KEY = "sb_publishable_1UyOPoQPhgdMWZ4lN6fxgQ_eKNQCop3";

function atualizarMarcadoresNoMapa(viagem) {
    const mapa = obterMapaLeaflet();
    if (!mapa || !window.L) return;

    if (typeof mapa.invalidateSize === "function") {
      mapa.invalidateSize();
    }

    const lat = Number(viagem.atual_lat || viagem.origem_lat);
    const lng = Number(viagem.atual_lng || viagem.origem_lng);
    if (!Number.isFinite(lat) || !Number.isFinite(lng)) return;

    const iconeCarro = window.L.divIcon({
      className: "rotagb-live-driver-marker",
      html: `
        <div style="display:flex;flex-direction:column;align-items:center;transform:translate(-50%,-50%);">
          <div style="background:#0f172a;color:#ffffff;font-size:11px;font-weight:700;padding:3px 8px;border-radius:999px;white-space:nowrap;box-shadow:0 2px 6px rgba(0,0,0,0.3);margin-bottom:3px;">
            ${viagem.motorista_nome || "Motorista ROTA GB"}
          </div>
          <div style="width:32px;height:32px;border-radius:50%;background:#0284c7;border:3px solid #ffffff;display:flex;align-items:center;justify-content:center;color:#ffffff;font-size:15px;box-shadow:0 4px 10px rgba(2,132,199,0.45);">
            🚗
          </div>
        </div>
      `,
      iconSize: [0, 0]
    });

    if (!marcadorMotorista) {
      marcadorMotorista = window.L.marker([lat, lng], { icon: iconeCarro }).addTo(mapa);
    } else {
      marcadorMotorista.setLatLng([lat, lng]);
      marcadorMotorista.setIcon(iconeCarro);
    }

    const destLat = Number(viagem.destino_lat);
    const destLng = Number(viagem.destino_lng);
    if (Number.isFinite(destLat) && Number.isFinite(destLng)) {
      if (!marcadorDestino) {
        marcadorDestino = window.L.circleMarker([destLat, destLng], {
          radius: 8,
          color: "#059669",
          fillColor: "#10b981",
          fillOpacity: 0.9,
          weight: 2
        }).bindPopup(`Destino: ${viagem.rota || "Chegada"}`).addTo(mapa);
      } else {
        marcadorDestino.setLatLng([destLat, destLng]);
      }
    }

    if (viagem.status !== "concluida" && viagem.status !== "cancelada") {
      mapa.setView([lat, lng], mapa.getZoom() || 14, { animate: true });
    }
  }

  function renderizarBarraAcompanhamento(viagem, todasAtivas = []) {
    let barra = document.getElementById("rotagb-client-tracking-bar");

    // Só mostra a barra se houver uma viagem em curso/selecionada (ou no modo teste quando já existir viagem)
    if (!viagem) {
      if (barra) barra.remove();
      return;
    }

    if (!barra) {
      barra = document.createElement("div");
      barra.id = "rotagb-client-tracking-bar";
      barra.style.cssText = [
        "position: fixed",
        "left: 12px",
        "right: 12px",
        "bottom: 14px",
        "max-width: 440px",
        "margin: 0 auto",
        "z-index: 9998",
        "background: #ffffff",
        "color: #0f172a",
        "border: 1px solid #cbd5e1",
        "border-radius: 14px",
        "box-shadow: 0 12px 28px rgba(15, 23, 42, 0.18)",
        "padding: 12px 14px",
        "font-family: system-ui, -apple-system, sans-serif",
        "font-size: 13px"
      ].join(";");
      document.body.appendChild(barra);
    }

    let seletorAdminHtml = "";
    if (modoTesteAtivo()) {
      const opcoes = todasAtivas.length
        ? todasAtivas.map((v) =>
            `<option value="${v.codigo_viagem}" ${v.codigo_viagem === viagem.codigo_viagem ? "selected" : ""}>${v.codigo_viagem} · ${v.motorista_nome || "Motorista"} (${v.status})</option>`
          ).join("")
        : `<option value="${viagem.codigo_viagem}">${viagem.codigo_viagem}</option>`;

      seletorAdminHtml = `
        <div style="margin-bottom:8px;padding-bottom:8px;border-bottom:1px solid #e2e8f0;">
          <label style="display:block;font-size:11px;font-weight:700;color:#0284c7;margin-bottom:4px;">
            CONTROLO CENTRAL · Escolher motorista para seguir:
          </label>
          <select id="rotagb-select-motorista" style="width:100%;padding:6px 8px;border-radius:8px;border:1px solid #cbd5e1;font-size:12px;background:#f8fafc;">
            ${opcoes}
          </select>
        </div>
      `;
    }

    const textoEstado = LABELS_STATUS[viagem.status] || viagem.status;
    const corBadge = viagem.status === "concluida" ? "#059669" : viagem.status === "em_viagem" ? "#0284c7" : "#d97706";

    barra.innerHTML = `
      ${seletorAdminHtml}
      <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;">
        <div>
          <div style="font-weight:800;font-size:14px;color:#0f172a;">${viagem.motorista_nome || "Motorista ROTA GB"}</div>
          <div style="font-size:12px;color:#475569;margin-top:2px;">${viagem.rota || "Rota em Bissau"} · <strong>${viagem.valor_xof || 0} XOF</strong></div>
        </div>
        <span style="background:${corBadge};color:#ffffff;font-size:11px;font-weight:700;padding:4px 9px;border-radius:999px;white-space:nowrap;">${viagem.codigo_viagem}</span>
      </div>
      <div style="margin-top:8px;padding:7px 10px;background:#f8fafc;border-radius:8px;border:1px solid #e2e8f0;display:flex;justify-content:space-between;align-items:center;">
        <span style="font-weight:600;color:#0f172a;">${textoEstado}</span>
        <button id="rotagb-fechar-rastreio" type="button" style="border:none;background:transparent;color:#64748b;font-size:12px;cursor:pointer;text-decoration:underline;">Fechar</button>
      </div>
    `;

    const selectEl = document.getElementById("rotagb-select-motorista");
    if (selectEl) {
      selectEl.onchange = (e) => {
        if (e.target.value) {
          localStorage.setItem(STORAGE_KEY_VIAGEM, e.target.value);
          cicloRastreio();
        }
      };
    }

    const btnFechar = document.getElementById("rotagb-fechar-rastreio");
    if (btnFechar) {
      btnFechar.onclick = () => {
        localStorage.removeItem(STORAGE_KEY_VIAGEM);
        if (marcadorMotorista) { marcadorMotorista.remove(); marcadorMotorista = null; }
        if (marcadorDestino) { marcadorDestino.remove(); marcadorDestino = null; }
        barra.remove();
      };
    }
  }
window.ROTAGB_SUPABASE_URL = "https://ymuldaviwfbcvocfknaw.supabase.co";
window.ROTAGB_SUPABASE_ANON_KEY = "sb_publishable_1UyOPoQPhgdMWZ4lN6fxgQ_eKNQCop3";

(function () {
  if (window.__rotaGBMasterLive_v3) return;
  window.__rotaGBMasterLive_v3 = true;

  const SUPABASE_URL = window.ROTAGB_SUPABASE_URL;
  const SUPABASE_ANON_KEY = window.ROTAGB_SUPABASE_ANON_KEY;
  const TABELA_VIAGENS = "viagens_rotagb";
  const STORAGE_KEY_VIAGEM = "rotagb_codigo_viagem_ativa";

  const ROTA_EXEMPLO = {
    rota: "Centro / Praça -> Bairro Militar",
    valor_xof: 1500,
    metodo_pagamento: "numerario",
    motorista_nome: "Motorista Teste ROTA GB",
    origem_lat: 11.8636,
    origem_lng: -15.5977,
    destino_lat: 11.8745,
    destino_lng: -15.5865
  };

  const LABELS_STATUS = {
    pendente: "A procurar motorista próximo...",
    aceite: "Motorista atribuído · A preparar saída",
    a_caminho_recolha: "Motorista a caminho do ponto de recolha",
    em_viagem: "Em viagem rumo ao destino",
    concluida: "Viagem concluída · Chegou ao destino",
    cancelada: "Viagem cancelada"
  };

  let codigoViagemAtiva = null;
  let timerSimulacao = null;
  let timerRastreio = null;
  let passoAtual = 0;
  let marcadorMotorista = null;
  let marcadorDestino = null;

  function modoTesteAtivo() {
    const params = new URLSearchParams(window.location.search);
    return params.get("teste") === "rotagb" || window.__ROTAGB_MODO_TESTE__ === true;
  }

  async function apiSupabase(caminho, opcoes = {}) {
    const url = `${SUPABASE_URL.replace(/\/+$/, "")}/rest/v1/${caminho}`;
    const headers = {
      apikey: SUPABASE_ANON_KEY,
      Authorization: `Bearer ${SUPABASE_ANON_KEY}`,
      "Content-Type": "application/json",
      ...(opcoes.headers || {})
    };
    const resp = await fetch(url, { ...opcoes, headers });
    const texto = await resp.text();
    let dados = null;
    try {
      dados = texto ? JSON.parse(texto) : null;
    } catch (_) {
      dados = texto;
    }
    if (!resp.ok) {
      throw new Error(typeof dados === "string" ? dados : JSON.stringify(dados));
    }
    return dados;
  }

  function obterMapaLeaflet() {
    if (window.map && typeof window.map.setView === "function" && window.L) return window.map;
    for (const chave of Object.keys(window)) {
      const obj = window[chave];
      if (obj && typeof obj === "object" && typeof obj.addLayer === "function" && typeof obj.setView === "function") {
        return obj;
      }
    }
    return null;
  }

  function atualizarMarcadoresNoMapa(viagem) {
    const mapa = obterMapaLeaflet();
    if (!mapa || !window.L) return;

    if (typeof mapa.invalidateSize === "function") {
      mapa.invalidateSize();
    }

    const lat = Number(viagem.atual_lat || viagem.origem_lat);
    const lng = Number(viagem.atual_lng || viagem.origem_lng);
    if (!Number.isFinite(lat) || !Number.isFinite(lng)) return;

    const iconeCarro = window.L.divIcon({
      className: "rotagb-live-driver-marker",
      html: `
        <div style="display:flex;flex-direction:column;align-items:center;transform:translate(-50%,-50%);">
          <div style="background:#0f172a;color:#ffffff;font-size:11px;font-weight:700;padding:3px 8px;border-radius:999px;white-space:nowrap;box-shadow:0 2px 6px rgba(0,0,0,0.3);margin-bottom:3px;">
            ${viagem.motorista_nome || "Motorista ROTA GB"}
          </div>
          <div style="width:32px;height:32px;border-radius:50%;background:#0284c7;border:3px solid #ffffff;display:flex;align-items:center;justify-content:center;color:#ffffff;font-size:15px;box-shadow:0 4px 10px rgba(2,132,199,0.45);">
            🚗
          </div>
        </div>
      `,
      iconSize: [0, 0]
    });

    if (!marcadorMotorista) {
      marcadorMotorista = window.L.marker([lat, lng], { icon: iconeCarro }).addTo(mapa);
    } else {
      marcadorMotorista.setLatLng([lat, lng]);
      marcadorMotorista.setIcon(iconeCarro);
    }

    const destLat = Number(viagem.destino_lat);
    const destLng = Number(viagem.destino_lng);
    if (Number.isFinite(destLat) && Number.isFinite(destLng)) {
      if (!marcadorDestino) {
        marcadorDestino = window.L.circleMarker([destLat, destLng], {
          radius: 8,
          color: "#059669",
          fillColor: "#10b981",
          fillOpacity: 0.9,
          weight: 2
        }).bindPopup(`Destino: ${viagem.rota || "Chegada"}`).addTo(mapa);
      } else {
        marcadorDestino.setLatLng([destLat, destLng]);
      }
    }

    if (viagem.status !== "concluida" && viagem.status !== "cancelada") {
      mapa.setView([lat, lng], mapa.getZoom() || 14, { animate: true });
    }
  }

  function renderizarBarraAcompanhamento(viagem, todasAtivas = []) {
    let barra = document.getElementById("rotagb-client-tracking-bar");

    if (!viagem) {
      if (barra) barra.remove();
      return;
    }

    if (!barra) {
      barra = document.createElement("div");
      barra.id = "rotagb-client-tracking-bar";
      barra.style.cssText = [
        "position: fixed",
        "left: 12px",
        "right: 12px",
        "bottom: 14px",
        "max-width: 440px",
        "margin: 0 auto",
        "z-index: 9998",
        "background: #ffffff",
        "color: #0f172a",
        "border: 1px solid #cbd5e1",
        "border-radius: 14px",
        "box-shadow: 0 12px 28px rgba(15, 23, 42, 0.18)",
        "padding: 12px 14px",
        "font-family: system-ui, -apple-system, sans-serif",
        "font-size: 13px"
      ].join(";");
      document.body.appendChild(barra);
    }

    let seletorAdminHtml = "";
    if (modoTesteAtivo()) {
      const opcoes = todasAtivas.length
        ? todasAtivas.map((v) =>
            `<option value="${v.codigo_viagem}" ${v.codigo_viagem === viagem.codigo_viagem ? "selected" : ""}>${v.codigo_viagem} · ${v.motorista_nome || "Motorista"} (${v.status})</option>`
          ).join("")
        : `<option value="${viagem.codigo_viagem}">${viagem.codigo_viagem}</option>`;

      seletorAdminHtml = `
        <div style="margin-bottom:8px;padding-bottom:8px;border-bottom:1px solid #e2e8f0;">
          <label style="display:block;font-size:11px;font-weight:700;color:#0284c7;margin-bottom:4px;">
            CONTROLO CENTRAL · Escolher motorista para seguir:
          </label>
          <select id="rotagb-select-motorista" style="width:100%;padding:6px 8px;border-radius:8px;border:1px solid #cbd5e1;font-size:12px;background:#f8fafc;">
            ${opcoes}
          </select>
        </div>
      `;
    }

    const textoEstado = LABELS_STATUS[viagem.status] || viagem.status;
    const corBadge = viagem.status === "concluida" ? "#059669" : viagem.status === "em_viagem" ? "#0284c7" : "#d97706";

    barra.innerHTML = `
      ${seletorAdminHtml}
      <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;">
        <div>
          <div style="font-weight:800;font-size:14px;color:#0f172a;">${viagem.motorista_nome || "Motorista ROTA GB"}</div>
          <div style="font-size:12px;color:#475569;margin-top:2px;">${viagem.rota || "Rota em Bissau"} · <strong>${viagem.valor_xof || 0} XOF</strong></div>
        </div>
        <span style="background:${corBadge};color:#ffffff;font-size:11px;font-weight:700;padding:4px 9px;border-radius:999px;white-space:nowrap;">${viagem.codigo_viagem}</span>
      </div>
      <div style="margin-top:8px;padding:7px 10px;background:#f8fafc;border-radius:8px;border:1px solid #e2e8f0;display:flex;justify-content:space-between;align-items:center;">
        <span style="font-weight:600;color:#0f172a;">${textoEstado}</span>
        <button id="rotagb-fechar-rastreio" type="button" style="border:none;background:transparent;color:#64748b;font-size:12px;cursor:pointer;text-decoration:underline;">Fechar</button>
      </div>
    `;

    const selectEl = document.getElementById("rotagb-select-motorista");
    if (selectEl) {
      selectEl.onchange = (e) => {
        if (e.target.value) {
          localStorage.setItem(STORAGE_KEY_VIAGEM, e.target.value);
          cicloRastreio();
        }
      };
    }

    const btnFechar = document.getElementById("rotagb-fechar-rastreio");
    if (btnFechar) {
      btnFechar.onclick = () => {
        localStorage.removeItem(STORAGE_KEY_VIAGEM);
        if (marcadorMotorista) { marcadorMotorista.remove(); marcadorMotorista = null; }
        if (marcadorDestino) { marcadorDestino.remove(); marcadorDestino = null; }
        barra.remove();
      };
    }
  }

  function montarPainelTeste() {
    if (!modoTesteAtivo()) return;

    const antigo = document.getElementById("rotagb-tracker-box");
    if (antigo) antigo.remove();

    const box = document.createElement("div");
    box.id = "rotagb-tracker-box";
    box.style.cssText = [
      "position: fixed",
      "top: 14px",
      "right: 14px",
      "z-index: 9999",
      "width: 280px",
      "background: #ffffff",
      "color: #0f172a",
      "border: 1px solid #cbd5e1",
      "border-radius: 12px",
      "box-shadow: 0 10px 25px rgba(15, 23, 42, 0.16)",
      "padding: 12px",
      "font-family: system-ui, -apple-system, sans-serif",
      "font-size: 12px"
    ].join(";");

    box.innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
        <strong style="color:#0f172a;font-size:13px;">ROTA GB · Simulador GPS</strong>
        <button id="rgbt-minimizar-v3" type="button" style="border:none;background:#e2e8f0;color:#0f172a;border-radius:6px;padding:2px 7px;cursor:pointer;font-size:11px;">_</button>
      </div>
      <div id="rgbt-corpo-v3">
        <div id="rgbt-info-v3" style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:8px;padding:8px;margin-bottom:8px;line-height:1.45;">
          Ligado a <strong>rotagb-db</strong>. Pronto para testar.
        </div>
        <div style="display:flex;gap:6px;">
          <button id="rgbt-iniciar-v3" type="button" style="flex:1;border:none;background:#0284c7;color:#ffffff;font-weight:600;border-radius:8px;padding:7px 8px;cursor:pointer;">Iniciar Teste</button>
          <button id="rgbt-parar-v3" type="button" style="border:1px solid #cbd5e1;background:#ffffff;color:#334155;font-weight:600;border-radius:8px;padding:7px 8px;cursor:pointer;">Parar</button>
        </div>
      </div>
    `;

    document.body.appendChild(box);

    document.getElementById("rgbt-iniciar-v3").onclick = iniciarTesteViagem;
    document.getElementById("rgbt-parar-v3").onclick = () => {
      clearInterval(timerSimulacao);
      timerSimulacao = null;
    };
    document.getElementById("rgbt-minimizar-v3").onclick = () => {
      const c = document.getElementById("rgbt-corpo-v3");
      if (c) c.style.display = c.style.display === "none" ? "block" : "none";
    };
  }

  async function iniciarTesteViagem() {
    clearInterval(timerSimulacao);
    passoAtual = 0;
    const infoEl = document.getElementById("rgbt-info-v3");

    try {
      if (infoEl) infoEl.innerHTML = "A criar viagem no Supabase...";
      const codigo = `ROTA-${Date.now().toString().slice(-6)}`;
      await apiSupabase(TABELA_VIAGENS, {
        method: "POST",
        headers: { Prefer: "return=representation" },
        body: JSON.stringify({
          codigo_viagem: codigo,
          rota: ROTA_EXEMPLO.rota,
          valor_xof: ROTA_EXEMPLO.valor_xof,
          metodo_pagamento: ROTA_EXEMPLO.metodo_pagamento,
          status: "aceite",
          motorista_nome: ROTA_EXEMPLO.motorista_nome,
          origem_lat: ROTA_EXEMPLO.origem_lat,
          origem_lng: ROTA_EXEMPLO.origem_lng,
          destino_lat: ROTA_EXEMPLO.destino_lat,
          destino_lng: ROTA_EXEMPLO.destino_lng,
          atual_lat: ROTA_EXEMPLO.origem_lat,
          atual_lng: ROTA_EXEMPLO.origem_lng,
          atualizado_em: new Date().toISOString()
        })
      });

      codigoViagemAtiva = codigo;
      localStorage.setItem(STORAGE_KEY_VIAGEM, codigo);
      cicloRastreio();

      const totalPassos = 10;
      timerSimulacao = setInterval(async () => {
        try {
          passoAtual += 1;
          const frac = Math.min(passoAtual / totalPassos, 1);
          const latAtual = ROTA_EXEMPLO.origem_lat + (ROTA_EXEMPLO.destino_lat - ROTA_EXEMPLO.origem_lat) * frac;
          const lngAtual = ROTA_EXEMPLO.origem_lng + (ROTA_EXEMPLO.destino_lng - ROTA_EXEMPLO.origem_lng) * frac;
          const proximoStatus = passoAtual === 1 ? "a_caminho_recolha" : passoAtual < totalPassos ? "em_viagem" : "concluida";

          await apiSupabase(`${TABELA_VIAGENS}?codigo_viagem=eq.${encodeURIComponent(codigoViagemAtiva)}`, {
            method: "PATCH",
            body: JSON.stringify({
              status: proximoStatus,
              atual_lat: Number(latAtual.toFixed(6)),
              atual_lng: Number(lngAtual.toFixed(6)),
              atualizado_em: new Date().toISOString()
            })
          });

          if (infoEl) {
            infoEl.innerHTML = `<strong>${codigoViagemAtiva}</strong> · ${proximoStatus}<br>GPS: ${latAtual.toFixed(4)}, ${lngAtual.toFixed(4)}`;
          }

          if (passoAtual >= totalPassos) {
            clearInterval(timerSimulacao);
            timerSimulacao = null;
          }
        } catch (err) {
          console.error("Erro na simulação:", err);
        }
      }, 2500);
    } catch (err) {
      console.error("Erro ao criar viagem:", err);
      if (infoEl) infoEl.innerHTML = `Erro: ${String(err.message || err)}`;
    }
  }

  async function cicloRastreio() {
    try {
      let todasAtivas = [];
      if (modoTesteAtivo()) {
        todasAtivas = await apiSupabase(`${TABELA_VIAGENS}?status=neq.cancelada&order=criado_em.desc&limit=20`);
      }

      let codigoAtivo = localStorage.getItem(STORAGE_KEY_VIAGEM);
      if (!codigoAtivo && modoTesteAtivo() && todasAtivas.length > 0) {
        codigoAtivo = todasAtivas[0].codigo_viagem;
        localStorage.setItem(STORAGE_KEY_VIAGEM, codigoAtivo);
      }

      if (!codigoAtivo) {
        renderizarBarraAcompanhamento(null, todasAtivas);
        return;
      }

      const lista = await apiSupabase(`${TABELA_VIAGENS}?codigo_viagem=eq.${encodeURIComponent(codigoAtivo)}&select=*`);
      const viagem = Array.isArray(lista) && lista.length ? lista[0] : null;

      if (!viagem) {
        localStorage.removeItem(STORAGE_KEY_VIAGEM);
        renderizarBarraAcompanhamento(null, todasAtivas);
        return;
      }

      atualizarMarcadoresNoMapa(viagem);
      renderizarBarraAcompanhamento(viagem, todasAtivas);
    } catch (err) {
      console.error("Erro no rastreio:", err);
    }
  }

  window.seguirViagemRotaGB = function (codigoViagem) {
    if (!codigoViagem) return;
    localStorage.setItem(STORAGE_KEY_VIAGEM, String(codigoViagem));
    cicloRastreio();
  };

  function arrancar() {
    montarPainelTeste();
    cicloRastreio();
    if (timerRastreio) clearInterval(timerRastreio);
    timerRastreio = setInterval(cicloRastreio, 3000);
  }

  window.addEventListener("load", arrancar);
  setTimeout(arrancar, 600);
})();
/* === PAINEL DO MOTORISTA · ACEITAR CORRIDAS & GPS REAL ROTA GB === */
(function () {
  if (window.__rotaGBMotoristaReal_v1) return;
  window.__rotaGBMotoristaReal_v1 = true;

  const TABELA_VIAGENS = "viagens_rotagb";
  const STORAGE_KEY_MOTORISTA_NOME = "rotagb_motorista_nome";
  const STORAGE_KEY_VIAGEM_MOTORISTA = "rotagb_viagem_motorista_ativa";

  let watchIdGPS = null;
  let viagemMotoristaAtual = null;

  function obterCredenciais() {
    const url = window.ROTAGB_SUPABASE_URL;
    const key = window.ROTAGB_SUPABASE_ANON_KEY;
    if (!url || !key) {
      throw new Error("Credenciais do Supabase não encontradas.");
    }
    return { url: url.replace(/\/+$/, ""), key };
  }

  async function apiMotorista(caminho, opcoes = {}) {
    const { url, key } = obterCredenciais();
    const resp = await fetch(`${url}/rest/v1/${caminho}`, {
      ...opcoes,
      headers: {
        apikey: key,
        Authorization: `Bearer ${key}`,
        "Content-Type": "application/json",
        ...(opcoes.headers || {})
      }
    });
    const texto = await resp.text();
    let dados = null;
    try {
      dados = texto ? JSON.parse(texto) : null;
    } catch (_) {
      dados = texto;
    }
    if (!resp.ok) {
      throw new Error(typeof dados === "string" ? dados : JSON.stringify(dados));
    }
    return dados;
  }

  function criarModalMotorista() {
    let modal = document.getElementById("rotagb-driver-console");
    if (modal) return modal;

    modal = document.createElement("div");
    modal.id = "rotagb-driver-console";
    modal.style.cssText = [
      "position: fixed",
      "inset: 0",
      "z-index: 10000",
      "background: rgba(15, 23, 42, 0.55)",
      "display: none",
      "align-items: center",
      "justify-content: center",
      "padding: 14px",
      "font-family: system-ui, -apple-system, sans-serif"
    ].join(";");

    const nomeGuardado = localStorage.getItem(STORAGE_KEY_MOTORISTA_NOME) || "Motorista Bissau";

    modal.innerHTML = `
      <div style="width:100%;max-width:440px;max-height:88vh;overflow-y:auto;background:#ffffff;color:#0f172a;border-radius:16px;padding:16px;box-shadow:0 20px 40px rgba(0,0,0,0.28);">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;">
          <div>
            <div style="font-size:16px;font-weight:800;">ROTA GB · Painel Motorista</div>
            <div style="font-size:12px;color:#64748b;">Aceitar corridas e enviar GPS real</div>
          </div>
          <button id="rgbd-fechar" type="button" style="border:none;background:#f1f5f9;color:#0f172a;border-radius:8px;padding:6px 10px;font-weight:700;cursor:pointer;">✕</button>
        </div>

        <div style="margin-bottom:12px;">
          <label style="display:block;font-size:12px;font-weight:700;margin-bottom:4px;">Nome do Motorista</label>
          <input id="rgbd-nome" type="text" value="${nomeGuardado}" style="width:100%;box-sizing:border-box;padding:8px 10px;border:1px solid #cbd5e1;border-radius:8px;font-size:13px;" />
        </div>

        <div id="rgbd-viagem-ativa" style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:12px;padding:12px;margin-bottom:14px;">
          <div style="font-size:12px;color:#64748b;">Nenhuma corrida ativa no momento.</div>
        </div>

        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
          <strong style="font-size:13px;">Corridas Disponíveis</strong>
          <button id="rgbd-atualizar" type="button" style="border:1px solid #cbd5e1;background:#ffffff;color:#0f172a;border-radius:8px;padding:5px 9px;font-size:12px;font-weight:600;cursor:pointer;">Atualizar</button>
        </div>
        <div id="rgbd-lista-pendentes" style="display:flex;flex-direction:column;gap:8px;">
          <div style="font-size:12px;color:#64748b;">A carregar corridas...</div>
        </div>
      </div>
    `;

    document.body.appendChild(modal);

    document.getElementById("rgbd-fechar").onclick = () => {
      modal.style.display = "none";
    };

    document.getElementById("rgbd-nome").onchange = (e) => {
      localStorage.setItem(STORAGE_KEY_MOTORISTA_NOME, e.target.value.trim() || "Motorista Bissau");
    };

    document.getElementById("rgbd-atualizar").onclick = carregarDadosMotorista;

    return modal;
  }

  function pararGPS() {
    if (watchIdGPS !== null && navigator.geolocation) {
      navigator.geolocation.clearWatch(watchIdGPS);
      watchIdGPS = null;
    }
  }

  function iniciarGPSReal(codigoViagem) {
    pararGPS();
    if (!navigator.geolocation) {
      alert("Este dispositivo não suporta geolocalização GPS.");
      return;
    }

    watchIdGPS = navigator.geolocation.watchPosition(
      async (pos) => {
        try {
          const lat = Number(pos.coords.latitude.toFixed(6));
          const lng = Number(pos.coords.longitude.toFixed(6));
          await apiMotorista(`${TABELA_VIAGENS}?codigo_viagem=eq.${encodeURIComponent(codigoViagem)}`, {
            method: "PATCH",
            body: JSON.stringify({
              atual_lat: lat,
              atual_lng: lng,
              atualizado_em: new Date().toISOString()
            })
          });
        } catch (err) {
          console.error("Erro ao enviar GPS:", err);
        }
      },
      (err) => {
        console.warn("Aviso GPS:", err.message);
      },
      {
        enableHighAccuracy: true,
        maximumAge: 3000,
        timeout: 10000
      }
    );
  }

  async function atualizarEstadoViagem(codigoViagem, novoStatus) {
    const nomeMotorista = (document.getElementById("rgbd-nome")?.value || localStorage.getItem(STORAGE_KEY_MOTORISTA_NOME) || "Motorista Bissau").trim();
    localStorage.setItem(STORAGE_KEY_MOTORISTA_NOME, nomeMotorista);

    await apiMotorista(`${TABELA_VIAGENS}?codigo_viagem=eq.${encodeURIComponent(codigoViagem)}`, {
      method: "PATCH",
      body: JSON.stringify({
        status: novoStatus,
        motorista_nome: nomeMotorista,
        atualizado_em: new Date().toISOString()
      })
    });

    if (novoStatus === "aceite" || novoStatus === "a_caminho_recolha" || novoStatus === "em_viagem") {
      localStorage.setItem(STORAGE_KEY_VIAGEM_MOTORISTA, codigoViagem);
      if (typeof window.seguirViagemRotaGB === "function") {
        window.seguirViagemRotaGB(codigoViagem);
      }
      iniciarGPSReal(codigoViagem);
    } else if (novoStatus === "concluida" || novoStatus === "cancelada") {
      pararGPS();
      localStorage.removeItem(STORAGE_KEY_VIAGEM_MOTORISTA);
    }

    await carregarDadosMotorista();
  }

  function renderizarViagemAtivaMotorista(viagem) {
    const box = document.getElementById("rgbd-viagem-ativa");
    if (!box) return;

    if (!viagem) {
      box.innerHTML = `<div style="font-size:12px;color:#64748b;">Nenhuma corrida ativa atribuída a este motorista.</div>`;
      return;
    }

    box.innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;">
        <strong style="font-size:14px;">${viagem.codigo_viagem}</strong>
        <span style="background:#0284c7;color:#fff;font-size:11px;font-weight:700;padding:3px 8px;border-radius:999px;">${viagem.status}</span>
      </div>
      <div style="font-size:12px;color:#334155;margin-bottom:10px;">
        ${viagem.rota || "Rota em Bissau"} · <strong>${viagem.valor_xof || 0} XOF</strong><br/>
        GPS: ${viagem.atual_lat ?? "-"}, ${viagem.atual_lng ?? "-"}
      </div>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;">
        <button id="rgbd-btn-recolha" type="button" style="border:none;background:#d97706;color:#fff;font-weight:700;border-radius:8px;padding:8px;font-size:12px;cursor:pointer;">A caminho recolha</button>
        <button id="rgbd-btn-viagem" type="button" style="border:none;background:#0284c7;color:#fff;font-weight:700;border-radius:8px;padding:8px;font-size:12px;cursor:pointer;">Iniciar viagem</button>
        <button id="rgbd-btn-gps" type="button" style="border:1px solid #0284c7;background:#f0f9ff;color:#0369a1;font-weight:700;border-radius:8px;padding:8px;font-size:12px;cursor:pointer;">Enviar GPS agora</button>
        <button id="rgbd-btn-concluir" type="button" style="border:none;background:#059669;color:#fff;font-weight:700;border-radius:8px;padding:8px;font-size:12px;cursor:pointer;">Concluir corrida</button>
      </div>
    `;

    document.getElementById("rgbd-btn-recolha").onclick = () => atualizarEstadoViagem(viagem.codigo_viagem, "a_caminho_recolha");
    document.getElementById("rgbd-btn-viagem").onclick = () => atualizarEstadoViagem(viagem.codigo_viagem, "em_viagem");
    document.getElementById("rgbd-btn-concluir").onclick = () => atualizarEstadoViagem(viagem.codigo_viagem, "concluida");
    document.getElementById("rgbd-btn-gps").onclick = () => {
      iniciarGPSReal(viagem.codigo_viagem);
      alert("GPS ativado! A posição será enviada automaticamente para a viagem " + viagem.codigo_viagem + ".");
    };
  }

  async function carregarDadosMotorista() {
    const listaEl = document.getElementById("rgbd-lista-pendentes");
    if (!listaEl) return;

    try {
      const pendentes = await apiMotorista(`${TABELA_VIAGENS}?status=eq.pendente&order=criado_em.desc&limit=15`);
      const codigoGuardado = localStorage.getItem(STORAGE_KEY_VIAGEM_MOTORISTA);
      let ativa = null;

      if (codigoGuardado) {
        const resAtiva = await apiMotorista(`${TABELA_VIAGENS}?codigo_viagem=eq.${encodeURIComponent(codigoGuardado)}&select=*`);
        if (Array.isArray(resAtiva) && resAtiva.length && resAtiva[0].status !== "concluida" && resAtiva[0].status !== "cancelada") {
          ativa = resAtiva[0];
        } else {
          localStorage.removeItem(STORAGE_KEY_VIAGEM_MOTORISTA);
        }
      }

      viagemMotoristaAtual = ativa;
      renderizarViagemAtivaMotorista(ativa);

      if (!Array.isArray(pendentes) || pendentes.length === 0) {
        listaEl.innerHTML = `<div style="font-size:12px;color:#64748b;padding:8px;background:#f8fafc;border-radius:8px;">Não há viagens pendentes no momento.</div>`;
        return;
      }

      listaEl.innerHTML = pendentes
        .map(
          (v) => `
          <div style="border:1px solid #e2e8f0;border-radius:10px;padding:10px;display:flex;justify-content:space-between;align-items:center;gap:8px;">
            <div>
              <div style="font-weight:700;font-size:13px;">${v.codigo_viagem} · ${v.valor_xof || 0} XOF</div>
              <div style="font-size:12px;color:#475569;">${v.rota || "Rota em Bissau"}</div>
            </div>
            <button data-aceitar="${v.codigo_viagem}" type="button" style="border:none;background:#0284c7;color:#fff;font-weight:700;border-radius:8px;padding:7px 11px;font-size:12px;cursor:pointer;white-space:nowrap;">Aceitar</button>
          </div>
        `
        )
        .join("");

      listaEl.querySelectorAll("[data-aceitar]").forEach((btn) => {
        btn.onclick = () => atualizarEstadoViagem(btn.getAttribute("data-aceitar"), "aceite");
      });
    } catch (err) {
      listaEl.innerHTML = `<div style="font-size:12px;color:#dc2626;">Erro ao carregar viagens: ${String(err.message || err)}</div>`;
    }
  }

  function abrirPainelMotorista() {
    const modal = criarModalMotorista();
    modal.style.display = "flex";
    carregarDadosMotorista();
  }

  document.addEventListener("click", (ev) => {
    const alvo = ev.target.closest("button, [role='button'], a, span, div");
    if (!alvo) return;
    const texto = (alvo.textContent || "").trim().toLowerCase();
    const idOuClasse = `${alvo.id || ""} ${alvo.className || ""}`.toLowerCase();

    if (texto === "motorista" || idOuClasse.includes("motorista") || alvo.dataset?.mode === "motorista" || alvo.dataset?.role === "motorista") {
      // Evita abrir em contentores gigantes da página inteira
      if (alvo.offsetHeight > 0 && alvo.offsetHeight < 120 && alvo.offsetWidth < 300) {
        abrirPainelMotorista();
      }
    }
  });
})();
/* === FLUXO REAL DO CLIENTE · CRIAR VIAGEM PENDENTE NA ROTA GB === */
(function () {
  if (window.__rotaGBClienteReal_v1) return;
  window.__rotaGBClienteReal_v1 = true;

  const TABELA_VIAGENS = "viagens_rotagb";
  const STORAGE_KEY_VIAGEM = "rotagb_codigo_viagem_ativa";

  function obterCredenciais() {
    const url = window.ROTAGB_SUPABASE_URL;
    const key = window.ROTAGB_SUPABASE_ANON_KEY;
    if (!url || !key) {
      throw new Error("Credenciais do Supabase não configuradas.");
    }
    return { url: url.replace(/\/+$/, ""), key };
  }

  async function inserirViagemReal(payload) {
    const { url, key } = obterCredenciais();
    const resp = await fetch(`${url}/rest/v1/${TABELA_VIAGENS}`, {
      method: "POST",
      headers: {
        apikey: key,
        Authorization: `Bearer ${key}`,
        "Content-Type": "application/json",
        Prefer: "return=representation"
      },
      body: JSON.stringify(payload)
    });
    const texto = await resp.text();
    let dados = null;
    try {
      dados = texto ? JSON.parse(texto) : null;
    } catch (_) {
      dados = texto;
    }
    if (!resp.ok) {
      throw new Error(typeof dados === "string" ? dados : JSON.stringify(dados));
    }
    return Array.isArray(dados) && dados.length ? dados[0] : dados;
  }

  function extrairDadosFormulario(origemElemento) {
    const contentor = origemElemento?.closest("form, section, modal, [class*='modal'], [class*='booking'], [class*='checkout'], [class*='pedido']") || document.body;

    const camposTexto = Array.from(contentor.querySelectorAll("input, select, textarea"));
    let rotaTexto = "";
    let valorXof = 1500;
    let metodoPagamento = "numerario";

    for (const el of camposTexto) {
      const val = (el.value || "").trim();
      if (!val) continue;
      const dica = `${el.name || ""} ${el.id || ""} ${el.placeholder || ""} ${el.getAttribute("aria-label") || ""}`.toLowerCase();

      if (dica.includes("xof") || dica.includes("valor") || dica.includes("preco") || dica.includes("preço") || dica.includes("tarifa")) {
        const num = Number(val.replace(/[^\d.]/g, ""));
        if (Number.isFinite(num) && num > 0) valorXof = num;
      } else if (dica.includes("pag") || dica.includes("orange") || dica.includes("telecel") || dica.includes("numerario") || dica.includes("numerário")) {
        metodoPagamento = val.toLowerCase();
      } else if (!rotaTexto && (dica.includes("destino") || dica.includes("rota") || dica.includes("refer") || dica.includes("bairro") || dica.includes("onde") || dica.includes("origem"))) {
        rotaTexto = val;
      }
    }

    if (!rotaTexto) {
      const selecaoAtiva = contentor.querySelector("select option:checked")?.textContent?.trim();
      rotaTexto = selecaoAtiva && !selecaoAtiva.toLowerCase().includes("escolha")
        ? selecaoAtiva
        : "Pedido ROTA GB · Bissau";
    }

    return {
      rota: rotaTexto,
      valor_xof: valorXof,
      metodo_pagamento: metodoPagamento
    };
  }

  function parecerBotaoConfirmarPedido(el) {
    if (!el) return false;
    if (el.closest("#rotagb-tracker-box, #rotagb-client-tracking-bar, #rotagb-driver-console")) {
      return false;
    }
    const texto = (el.textContent || "").trim().toLowerCase();
    if (!texto || texto.length > 60) return false;

    const palavrasChave = [
      "confirmar",
      "pedir",
      "solicitar",
      "chamar",
      "reservar",
      "enviar pedido",
      "finalizar pedido",
      "pedir agora"
    ];
    return palavrasChave.some((p) => texto.includes(p));
  }

  document.addEventListener("click", async (ev) => {
    const botao = ev.target.closest("button, [role='button'], input[type='submit']");
    if (!parecerBotaoConfirmarPedido(botao)) return;

    // Evita duplo disparo rápido no mesmo botão
    if (botao.dataset.rotagbEnviando === "1") return;
    botao.dataset.rotagbEnviando = "1";

    try {
      const dados = extrairDadosFormulario(botao);
      const codigo = `ROTA-${Date.now().toString().slice(-6)}`;

      const criada = await inserirViagemReal({
        codigo_viagem: codigo,
        rota: dados.rota,
        valor_xof: dados.valor_xof,
        metodo_pagamento: dados.metodo_pagamento,
        status: "pendente",
        motorista_nome: null,
        origem_lat: 11.8636,
        origem_lng: -15.5977,
        destino_lat: 11.8745,
        destino_lng: -15.5865,
        atual_lat: 11.8636,
        atual_lng: -15.5977,
        atualizado_em: new Date().toISOString()
      });

      const codigoFinal = criada?.codigo_viagem || codigo;
      localStorage.setItem(STORAGE_KEY_VIAGEM, codigoFinal);

      if (typeof window.seguirViagemRotaGB === "function") {
        window.seguirViagemRotaGB(codigoFinal);
      }
    } catch (err) {
      console.error("Erro ao registar viagem real:", err);
    } finally {
      setTimeout(() => {
        delete botao.dataset.rotagbEnviando;
      }, 1500);
    }
  });
})();
/* === MODO LIMPO NO MODO NORMAL · SEM BARRA FLUTUANTE SOBRE O ECRÃ === */
(function () {
  if (window.__rotaGBModoLimpo_v1) return;
  window.__rotaGBModoLimpo_v1 = true;

  const STORAGE_KEY_VIAGEM = "rotagb_codigo_viagem_ativa";

  function estaEmModoTeste() {
    const params = new URLSearchParams(window.location.search);
    return params.get("teste") === "rotagb" || window.__ROTAGB_MODO_TESTE__ === true;
  }

  function limparBarraFlutuanteNormal() {
    if (estaEmModoTeste()) return;
    const barra = document.getElementById("rotagb-client-tracking-bar");
    if (barra) barra.remove();
  }

  // Observa e remove a barra flutuante sempre que surgir no modo normal
  const observer = new MutationObserver(() => {
    limparBarraFlutuanteNormal();
  });

  observer.observe(document.body, { childList: true, subtree: true });

  // Limpa código de viagem antiga se já estiver concluída ou cancelada no Supabase
  async function limparViagemFinalizada() {
    if (estaEmModoTeste()) return;
    const codigo = localStorage.getItem(STORAGE_KEY_VIAGEM);
    const url = window.ROTAGB_SUPABASE_URL;
    const key = window.ROTAGB_SUPABASE_ANON_KEY;
    if (!codigo || !url || !key) return;

    try {
      const resp = await fetch(
        `${url.replace(/\/+$/, "")}/rest/v1/viagens_rotagb?codigo_viagem=eq.${encodeURIComponent(codigo)}&select=status`,
        {
          headers: {
            apikey: key,
            Authorization: `Bearer ${key}`
          }
        }
      );
      if (!resp.ok) return;
      const dados = await resp.json();
      const estado = Array.isArray(dados) && dados[0] ? dados[0].status : null;
      if (estado === "concluida" || estado === "cancelada") {
        localStorage.removeItem(STORAGE_KEY_VIAGEM);
        limparBarraFlutuanteNormal();
      }
    } catch (_) {}
  }

  limparBarraFlutuanteNormal();
  limparViagemFinalizada();
  setInterval(() => {
    limparBarraFlutuanteNormal();
    limparViagemFinalizada();
  }, 3000);
})();
/* === CONTROLO DE ACESSO POR PIN · TABELA MOTORISTAS ROTA GB (CORRIGIDO) === */
(function () {
  if (window.__rotaGBPinMotorista_v3) return;
  window.__rotaGBPinMotorista_v3 = true;

  const TABELA_MOTORISTAS = "motoristas";
  const STORAGE_KEY_AUTH = "rotagb_motorista_autenticado";
  const STORAGE_KEY_MOTORISTA_NOME = "rotagb_motorista_nome";
  let atualizandoModal = false;

  function obterCredenciais() {
    const url = window.ROTAGB_SUPABASE_URL;
    const key = window.ROTAGB_SUPABASE_ANON_KEY;
    if (!url || !key) throw new Error("Credenciais Supabase em falta.");
    return { url: url.replace(/\/+$/, ""), key };
  }

  async function validarPinNoSupabase(pinDigitado) {
    const { url, key } = obterCredenciais();
    const pinLimpo = String(pinDigitado || "").trim();
    if (!pinLimpo) return null;

    const resp = await fetch(
      `${url}/rest/v1/${TABELA_MOTORISTAS}?pin=eq.${encodeURIComponent(pinLimpo)}&select=*`,
      {
        headers: {
          apikey: key,
          Authorization: `Bearer ${key}`
        }
      }
    );
    if (!resp.ok) throw new Error("Erro ao validar PIN do motorista.");
    const dados = await resp.json();
    if (!Array.isArray(dados) || dados.length === 0) return null;

    const motorista = dados[0];
    if (motorista.ativo === false) return null;
    return motorista;
  }

  function obterMotoristaLogado() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY_AUTH);
      return raw ? JSON.parse(raw) : null;
    } catch (_) {
      return null;
    }
  }

  function aplicarEstadoAutenticacaoNoModal() {
    if (atualizandoModal) return;
    const modal = document.getElementById("rotagb-driver-console");
    if (!modal || modal.style.display === "none") return;

    const caixaInterna = modal.firstElementChild;
    if (!caixaInterna) return;

    atualizandoModal = true;
    try {
      const motorista = obterMotoristaLogado();
      let telaPin = document.getElementById("rgbd-tela-pin");

      if (!telaPin) {
        telaPin = document.createElement("div");
        telaPin.id = "rgbd-tela-pin";
        telaPin.style.cssText = "padding: 8px 0;";
        telaPin.innerHTML = `
          <div style="background:#f8fafc;border:1px solid #cbd5e1;border-radius:12px;padding:14px;margin-bottom:10px;">
            <div style="font-weight:800;font-size:14px;color:#0f172a;margin-bottom:4px;">Acesso Restrito a Motoristas</div>
            <div style="font-size:12px;color:#475569;margin-bottom:12px;">
              Introduza o seu <strong>PIN de motorista</strong> cadastrado na ROTA GB para ver e aceitar corridas.
            </div>
            <input id="rgbd-input-pin" type="password" inputmode="numeric" maxlength="8" placeholder="Digite o seu PIN"
              style="width:100%;box-sizing:border-box;padding:10px 12px;border:1px solid #94a3b8;border-radius:8px;font-size:15px;letter-spacing:3px;text-align:center;margin-bottom:10px;" />
            <div id="rgbd-erro-pin" style="display:none;color:#dc2626;font-size:12px;font-weight:600;margin-bottom:8px;"></div>
            <button id="rgbd-btn-entrar-pin" type="button"
              style="width:100%;border:none;background:#0284c7;color:#ffffff;font-weight:700;border-radius:8px;padding:10px;font-size:13px;cursor:pointer;">
              Entrar como Motorista
            </button>
          </div>
        `;
        caixaInterna.insertBefore(telaPin, caixaInterna.children[1] || null);

        const inputPin = document.getElementById("rgbd-input-pin");
        const btnEntrar = document.getElementById("rgbd-btn-entrar-pin");
        const erroEl = document.getElementById("rgbd-erro-pin");

        const tentarLogin = async () => {
          erroEl.style.display = "none";
          btnEntrar.disabled = true;
          btnEntrar.textContent = "A verificar PIN...";
          try {
            const encontrado = await validarPinNoSupabase(inputPin.value);
            if (!encontrado) {
              erroEl.textContent = "PIN inválido ou motorista inativo. Contacte a central ROTA GB.";
              erroEl.style.display = "block";
              return;
            }
            localStorage.setItem(STORAGE_KEY_AUTH, JSON.stringify(encontrado));
            localStorage.setItem(STORAGE_KEY_MOTORISTA_NOME, encontrado.nome);
            inputPin.value = "";
            aplicarEstadoAutenticacaoNoModal();
            const btnAtualizar = document.getElementById("rgbd-atualizar");
            if (btnAtualizar) btnAtualizar.click();
          } catch (err) {
            erroEl.textContent = "Erro de ligação: " + String(err.message || err);
            erroEl.style.display = "block";
          } finally {
            btnEntrar.disabled = false;
            btnEntrar.textContent = "Entrar como Motorista";
          }
        };

        btnEntrar.onclick = tentarLogin;
        inputPin.onkeydown = (e) => {
          if (e.key === "Enter") tentarLogin();
        };
      }

      const filhosOperacionais = Array.from(caixaInterna.children).filter(
        (el, idx) => idx > 0 && el.id !== "rgbd-tela-pin" && el.id !== "rgbd-barra-sessao"
      );

      let barraSessao = document.getElementById("rgbd-barra-sessao");

      if (!motorista) {
        if (telaPin.style.display !== "block") telaPin.style.display = "block";
        if (barraSessao && barraSessao.style.display !== "none") barraSessao.style.display = "none";
        filhosOperacionais.forEach((el) => {
          if (el.style.display !== "none") el.style.display = "none";
        });
      } else {
        if (telaPin.style.display !== "none") telaPin.style.display = "none";
        filhosOperacionais.forEach((el) => {
          if (el.style.display !== "") el.style.display = "";
        });

        const infoVeiculo = [motorista.modelo_veiculo, motorista.placa_veiculo].filter(Boolean).join(" · ");
        const nomeCompleto = infoVeiculo ? `${motorista.nome} (${infoVeiculo})` : motorista.nome;

        const campoNome = document.getElementById("rgbd-nome");
        if (campoNome && campoNome.value !== nomeCompleto) {
          campoNome.value = nomeCompleto;
          campoNome.readOnly = true;
          campoNome.style.background = "#f1f5f9";
        }

        if (!barraSessao) {
          barraSessao = document.createElement("div");
          barraSessao.id = "rgbd-barra-sessao";
          barraSessao.style.cssText =
            "display:flex;justify-content:space-between;align-items:center;background:#ecfdf5;border:1px solid #a7f3d0;color:#065f46;border-radius:8px;padding:7px 10px;margin-bottom:10px;font-size:12px;";
          caixaInterna.insertBefore(barraSessao, telaPin.nextSibling);
        }
        if (barraSessao.style.display !== "flex") barraSessao.style.display = "flex";
        barraSessao.innerHTML = `
          <span>Sessão ativa: <strong>${motorista.nome}</strong>${infoVeiculo ? ` · ${infoVeiculo}` : ""}</span>
          <button id="rgbd-btn-sair-pin" type="button" style="border:none;background:#065f46;color:#fff;border-radius:6px;padding:4px 8px;font-size:11px;font-weight:700;cursor:pointer;">Sair</button>
        `;
        document.getElementById("rgbd-btn-sair-pin").onclick = () => {
          localStorage.removeItem(STORAGE_KEY_AUTH);
          aplicarEstadoAutenticacaoNoModal();
        };
      }
    } finally {
      setTimeout(() => {
        atualizandoModal = false;
      }, 50);
    }
  }

  // Verifica apenas ao clicar no botão Motorista ou a cada 500ms de forma leve (sem MutationObserver em loop)
  document.addEventListener("click", () => {
    setTimeout(aplicarEstadoAutenticacaoNoModal, 60);
  });

  setInterval(aplicarEstadoAutenticacaoNoModal, 600);
})();
/* === ALERTA SONORO AUTOMÁTICO DE NOVA CORRIDA · ROTA GB (SEM PISCAR) === */
(function () {
  if (window.__rotaGBAlertaSonoroMotorista_v4) return;
  window.__rotaGBAlertaSonoroMotorista_v4 = true;

  const STORAGE_KEY_AUTH = "rotagb_motorista_autenticado";
  const corridasJaNotificadas = new Set();
  let primeiraCargaConcluida = false;
  let audioCtx = null;
  let somAtivo = true;

  function obterMotoristaLogado() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY_AUTH);
      return raw ? JSON.parse(raw) : null;
    } catch (_) {
      return null;
    }
  }

  function desbloquearAudio() {
    try {
      const AudioContextClass = window.AudioContext || window.webkitAudioContext;
      if (!AudioContextClass) return null;
      if (!audioCtx) audioCtx = new AudioContextClass();
      if (audioCtx.state === "suspended") {
        audioCtx.resume();
      }
      return audioCtx;
    } catch (_) {
      return null;
    }
  }

  function tocarAlertaNovaCorrida() {
    if (!somAtivo) return;
    const ctx = desbloquearAudio();
    if (!ctx) return;

    const executarSom = () => {
      const notas = [
        { freq: 880, inicio: 0.0, duracao: 0.18 },
        { freq: 1174.66, inicio: 0.2, duracao: 0.24 },
        { freq: 880, inicio: 0.55, duracao: 0.18 },
        { freq: 1174.66, inicio: 0.75, duracao: 0.3 }
      ];

      notas.forEach((n) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "triangle";
        osc.frequency.setValueAtTime(n.freq, ctx.currentTime + n.inicio);

        gain.gain.setValueAtTime(0.001, ctx.currentTime + n.inicio);
        gain.gain.exponentialRampToValueAtTime(0.4, ctx.currentTime + n.inicio + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + n.inicio + n.duracao);

        osc.connect(gain);
        gain.connect(ctx.destination);

        osc.start(ctx.currentTime + n.inicio);
        osc.stop(ctx.currentTime + n.inicio + n.duracao + 0.03);
      });

      if (navigator.vibrate) {
        navigator.vibrate([250, 120, 250, 120, 400]);
      }
    };

    if (ctx.state === "suspended") {
      ctx.resume().then(executarSom).catch(() => {});
    } else {
      executarSom();
    }
  }

  function mostrarBannerNovaCorrida(corrida) {
    let banner = document.getElementById("rgbd-banner-alerta-corrida");
    if (banner) banner.remove();

    const codigo = corrida.codigo_viagem || corrida.id || "Nova Corrida";
    const preco = corrida.preco_xof ? `${corrida.preco_xof} XOF` : "";
    const origem = corrida.origem || "Bissau";
    const destino = corrida.destino || "";

    banner = document.createElement("div");
    banner.id = "rgbd-banner-alerta-corrida";
    banner.style.cssText =
      "position:fixed;top:14px;left:50%;transform:translateX(-50%);z-index:999999;width:92%;max-width:420px;background:#0f172a;color:#ffffff;border:2px solid #38bdf8;border-radius:14px;padding:14px 16px;box-shadow:0 18px 38px rgba(0,0,0,0.45);font-family:system-ui,-apple-system,sans-serif;";
    banner.innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;">
        <span style="background:#0284c7;color:#fff;font-size:11px;font-weight:800;padding:3px 8px;border-radius:999px;letter-spacing:0.5px;">NOVA CORRIDA DISPONÍVEL</span>
        <button id="rgbd-fechar-banner" type="button" style="background:none;border:none;color:#94a3b8;font-size:18px;cursor:pointer;line-height:1;">✕</button>
      </div>
      <div style="font-size:15px;font-weight:800;margin-bottom:3px;">${codigo} ${preco ? `· ${preco}` : ""}</div>
      <div style="font-size:12px;color:#cbd5e1;margin-bottom:10px;">${origem}${destino ? ` → ${destino}` : ""}</div>
      <button id="rgbd-ver-corrida-banner" type="button" style="width:100%;border:none;background:#10b981;color:#052e16;font-weight:800;border-radius:8px;padding:9px;font-size:13px;cursor:pointer;">
        Abrir Painel e Aceitar Corrida
      </button>
    `;
    document.body.appendChild(banner);

    document.getElementById("rgbd-fechar-banner").onclick = () => banner.remove();
    document.getElementById("rgbd-ver-corrida-banner").onclick = () => {
      banner.remove();
      const modal = document.getElementById("rotagb-driver-console");
      if (modal) modal.style.display = "flex";
      const btnAtualizar = document.getElementById("rgbd-atualizar");
      if (btnAtualizar) btnAtualizar.click();
    };
  }

  function atualizarBotaoFlutuanteSom() {
    const motorista = obterMotoristaLogado();
    let btn = document.getElementById("rgbd-btn-som-flutuante");

    if (!motorista) {
      if (btn) btn.remove();
      return;
    }

    if (!btn) {
      btn = document.createElement("button");
      btn.id = "rgbd-btn-som-flutuante";
      btn.type = "button";
      btn.style.cssText =
        "position:fixed;bottom:16px;right:16px;z-index:999990;background:#0284c7;color:#ffffff;border:2px solid #ffffff;border-radius:999px;padding:9px 14px;font-size:12px;font-weight:800;box-shadow:0 10px 24px rgba(0,0,0,0.35);cursor:pointer;font-family:system-ui,-apple-system,sans-serif;";
      btn.textContent = "🔔 Som ON";
      btn.onclick = () => {
        somAtivo = true;
        btn.textContent = "🔔 Som ON";
        btn.style.background = "#0284c7";
        desbloquearAudio();
        tocarAlertaNovaCorrida();
      };
      document.body.appendChild(btn);
    }
  }

  async function verificarNovasCorridas() {
    atualizarBotaoFlutuanteSom();

    const motorista = obterMotoristaLogado();
    if (!motorista) {
      primeiraCargaConcluida = false;
      corridasJaNotificadas.clear();
      return;
    }

    const url = window.ROTAGB_SUPABASE_URL;
    const key = window.ROTAGB_SUPABASE_ANON_KEY;
    if (!url || !key) return;

    try {
      const base = url.replace(/\/+$/, "");
      const resp = await fetch(
        `${base}/rest/v1/viagens_rotagb?status=eq.pendente&order=created_at.desc&limit=10`,
        {
          headers: {
            apikey: key,
            Authorization: `Bearer ${key}`
          }
        }
      );
      if (!resp.ok) return;
      const pendentes = await resp.json();
      if (!Array.isArray(pendentes)) return;

      if (!primeiraCargaConcluida) {
        pendentes.forEach((c) => corridasJaNotificadas.add(String(c.id || c.codigo_viagem)));
        primeiraCargaConcluida = true;
        return;
      }

      let novaDetectada = null;
      pendentes.forEach((c) => {
        const chave = String(c.id || c.codigo_viagem);
        if (!corridasJaNotificadas.has(chave)) {
          corridasJaNotificadas.add(chave);
          novaDetectada = c;
        }
      });

      if (novaDetectada) {
        tocarAlertaNovaCorrida();
        mostrarBannerNovaCorrida(novaDetectada);
        const btnAtualizar = document.getElementById("rgbd-atualizar");
        if (btnAtualizar) btnAtualizar.click();
      }
    } catch (_) {
      // Ignora falhas temporárias de rede
    }
  }

  ["click", "touchstart"].forEach((evt) => {
    document.addEventListener(evt, desbloquearAudio, { passive: true });
  });

  setInterval(verificarNovasCorridas, 4000);
})();
/* === SEGURANÇA RPC: AUTENTICAÇÃO DE MOTORISTA VIA SUPABASE === */
(function () {
  if (window.__rotaGBSegurancaRPC) return;
  window.__rotaGBSegurancaRPC = true;

  const STORAGE_KEY_AUTH = "rotagb_motorista_autenticado";

  window.rotaGBAutenticarViaRPC = async function (pinDigitado) {
    const url = window.ROTAGB_SUPABASE_URL;
    const key = window.ROTAGB_SUPABASE_ANON_KEY;
    if (!url || !key || !pinDigitado) return null;

    try {
      const base = url.replace(/\/+$/, "");
      const resp = await fetch(`${base}/rest/v1/rpc/autenticar_motorista_pin`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          apikey: key,
          Authorization: `Bearer ${key}`
        },
        body: JSON.stringify({ p_pin: String(pinDigitado).trim() })
      });

      if (!resp.ok) return null;
      const rows = await resp.json();
      if (!Array.isArray(rows) || rows.length === 0) return null;

      const motorista = rows[0];
      localStorage.setItem(STORAGE_KEY_AUTH, JSON.stringify(motorista));
      return motorista;
    } catch (_) {
      return null;
    }
  };
})();
/* === MAPA AO VIVO + AVATAR DO MOTORISTA (REAL & DEMO) · ROTA GB === */
(function () {
  if (window.__rotaGBMapaVivoPassageiro_v2) return;
  window.__rotaGBMapaVivoPassageiro_v2 = true;

  let mapaInstance = null;
  let marcadorVeiculo = null;
  let ultimaCoordChave = "";

  function carregarLeaflet(callback) {
    if (window.L) {
      callback();
      return;
    }
    if (!document.getElementById("rgbd-leaflet-css")) {
      const link = document.createElement("link");
      link.id = "rgbd-leaflet-css";
      link.rel = "stylesheet";
      link.href = "https://unpkg.com/leaflet@1.9.4/dist/leaflet.css";
      document.head.appendChild(link);
    }
    if (!document.getElementById("rgbd-leaflet-js")) {
      const script = document.createElement("script");
      script.id = "rgbd-leaflet-js";
      script.src = "https://unpkg.com/leaflet@1.9.4/dist/leaflet.js";
      script.onload = callback;
      document.body.appendChild(script);
    } else {
      setTimeout(() => carregarLeaflet(callback), 300);
    }
  }

  function gerarAvatarFallback(nome) {
    const iniciais = (nome || "AB")
      .replace(/\(Demo\)/gi, "")
      .split(" ")
      .filter(Boolean)
      .slice(0, 2)
      .map((p) => p[0].toUpperCase())
      .join("") || "GB";
    return `data:image/svg+xml;utf8,${encodeURIComponent(
      `<svg xmlns="http://www.w3.org/2000/svg" width="80" height="80"><rect width="100%" height="100%" rx="40" fill="#0f172a"/><text x="50%" y="54%" dominant-baseline="middle" text-anchor="middle" fill="#38bdf8" font-family="system-ui,sans-serif" font-size="28" font-weight="800">${iniciais}</text></svg>`
    )}`;
  }

  function encontrarCartaoViagemAtiva() {
    const candidatos = Array.from(document.querySelectorAll("div, section, article"));
    return candidatos.find((el) => {
      const txt = el.innerText || "";
      return (
        txt.includes("DADOS DO MOTORISTA") &&
        (txt.includes("Viagem em curso") || txt.includes("A procurar motorista")) &&
        el.offsetHeight > 120 &&
        el.offsetHeight < 1200
      );
    });
  }

  function extrairDadosDaTela(cartao) {
    const txt = cartao ? cartao.innerText : document.body.innerText || "";
    const matchCodigo = txt.match(/ROTA-\d{4,10}/);
    const matchNome = txt.match(/DADOS DO MOTORISTA[^\n]*\n(?:[A-Z0-9-]+\n)?([^\n]+)/i);
    const matchVeiculo = txt.match(/Veículo:\s*([^\n·]+)/i);
    const matchPlaca = txt.match(/Matrícula:\s*([A-Z0-9-]+)/i);

    return {
      codigo: matchCodigo ? matchCodigo[0] : "ROTA-DEMO",
      nome: matchNome ? matchNome[1].trim() : "Motorista ROTA GB",
      veiculo: matchVeiculo ? matchVeiculo[1].trim() : "Táxi Oficial",
      placa: matchPlaca ? matchPlaca[1].trim() : "GB-204-TX",
      emCurso: txt.includes("3. Viagem em curso") || txt.includes("Viagem em curso")
    };
  }

  function garantirBlocoMapaNoCartao(cartao) {
    let box = document.getElementById("rgbd-live-tracker-box");
    if (box && cartao.contains(box)) return box;
    if (box) box.remove();

    box = document.createElement("div");
    box.id = "rgbd-live-tracker-box";
    box.style.cssText =
      "margin:12px 0;background:#ffffff;border:1px solid #cbd5e1;border-radius:14px;overflow:hidden;box-shadow:0 8px 20px rgba(15,23,42,0.1);font-family:system-ui,-apple-system,sans-serif;";
    box.innerHTML = `
      <div style="background:#0f172a;color:#fff;padding:8px 12px;display:flex;justify-content:space-between;align-items:center;">
        <span style="font-size:11px;font-weight:800;letter-spacing:0.4px;">🛰️ RASTREIO AO VIVO · BISSAU</span>
        <span id="rgbd-live-status-badge" style="background:#10b981;color:#052e16;font-size:10px;font-weight:800;padding:2px 8px;border-radius:999px;">Ativo</span>
      </div>
      <div id="rgbd-live-map" style="width:100%;height:190px;background:#e2e8f0;"></div>
      <div style="padding:10px 12px;display:flex;align-items:center;gap:10px;border-top:1px solid #e2e8f0;background:#f8fafc;">
        <img id="rgbd-driver-photo" src="" alt="Avatar Motorista" style="width:48px;height:48px;border-radius:50%;object-fit:cover;border:2px solid #0284c7;flex-shrink:0;" />
        <div style="flex:1;min-width:0;">
          <div id="rgbd-driver-name" style="font-size:13px;font-weight:800;color:#0f172a;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">Motorista</div>
          <div id="rgbd-driver-vehicle" style="font-size:11px;color:#475569;margin-top:2px;">Veículo · Matrícula</div>
        </div>
        <button id="rgbd-btn-partilhar-viagem" type="button" style="border:none;background:#16a34a;color:#ffffff;font-size:11px;font-weight:800;padding:7px 10px;border-radius:8px;cursor:pointer;flex-shrink:0;">
          Partilhar
        </button>
      </div>
    `;

    // Insere logo antes do bloco "DADOS DO MOTORISTA" ou no topo do cartão
    const alvoInterno = Array.from(cartao.querySelectorAll("div")).find((d) =>
      (d.innerText || "").trim().startsWith("DADOS DO MOTORISTA")
    );
    if (alvoInterno && alvoInterno.parentElement) {
      alvoInterno.parentElement.insertBefore(box, alvoInterno);
    } else {
      cartao.appendChild(box);
    }

    mapaInstance = null;
    marcadorVeiculo = null;
    ultimaCoordChave = "";
    return box;
  }

  function renderizarMapaEAvatar(dados) {
    const imgEl = document.getElementById("rgbd-driver-photo");
    const nameEl = document.getElementById("rgbd-driver-name");
    const vehEl = document.getElementById("rgbd-driver-vehicle");
    const badgeEl = document.getElementById("rgbd-live-status-badge");
    const btnPartilhar = document.getElementById("rgbd-btn-partilhar-viagem");

    const foto = dados.foto || gerarAvatarFallback(dados.nome);
    if (imgEl && imgEl.src !== foto) imgEl.src = foto;
    if (nameEl) nameEl.textContent = dados.nome;
    if (vehEl) vehEl.textContent = `${dados.veiculo} · ${dados.placa}`;
    if (badgeEl) badgeEl.textContent = dados.statusTexto || "Em curso";

    if (btnPartilhar) {
      btnPartilhar.onclick = () => {
        const msg = encodeURIComponent(
          `ROTA GB · Segurança de Viagem\nCódigo: ${dados.codigo}\nMotorista: ${dados.nome}\nVeículo: ${dados.veiculo} (${dados.placa})`
        );
        window.open(`https://wa.me/?text=${msg}`, "_blank");
      };
    }

    const lat = parseFloat(dados.lat) || 11.8636;
    const lng = parseFloat(dados.lng) || -15.5977;

    carregarLeaflet(() => {
      const mapEl = document.getElementById("rgbd-live-map");
      if (!mapEl || !window.L) return;

      if (!mapaInstance) {
        mapaInstance = window.L.map(mapEl, { zoomControl: true }).setView([lat, lng], 15);
        window.L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
          attribution: "&copy; OpenStreetMap"
        }).addTo(mapaInstance);

        const iconeCarro = window.L.divIcon({
          html: '<div style="background:#0f172a;color:#38bdf8;border:2px solid #fff;border-radius:50%;width:32px;height:32px;display:flex;align-items:center;justify-content:center;font-size:16px;box-shadow:0 4px 10px rgba(0,0,0,0.4);">🚕</div>',
          className: "",
          iconSize: [32, 32],
          iconAnchor: [16, 16]
        });

        marcadorVeiculo = window.L.marker([lat, lng], { icon: iconeCarro }).addTo(mapaInstance);
      }

      const novaChave = `${lat.toFixed(5)},${lng.toFixed(5)}`;
      if (novaChave !== ultimaCoordChave && marcadorVeiculo) {
        ultimaCoordChave = novaChave;
        marcadorVeiculo.setLatLng([lat, lng]);
        mapaInstance.panTo([lat, lng], { animate: true });
      }
      setTimeout(() => mapaInstance && mapaInstance.invalidateSize(), 200);
    });
  }

  async function atualizarRastreioCompleto() {
    const cartao = encontrarCartaoViagemAtiva();
    if (!cartao) return;

    garantirBlocoMapaNoCartao(cartao);
    const dadosTela = extrairDadosDaTela(cartao);

    // Se existir código ROTA- real no Supabase, busca GPS e foto reais
    const url = window.ROTAGB_SUPABASE_URL;
    const key = window.ROTAGB_SUPABASE_ANON_KEY;
    if (url && key && dadosTela.codigo && dadosTela.codigo !== "ROTA-DEMO") {
      try {
        const base = url.replace(/\/+$/, "");
        const resp = await fetch(
          `${base}/rest/v1/viagens_rotagb?codigo_viagem=eq.${encodeURIComponent(dadosTela.codigo)}&limit=1`,
          {
            headers: {
              apikey: key,
              Authorization: `Bearer ${key}`
            }
          }
        );
        if (resp.ok) {
          const rows = await resp.json();
          if (Array.isArray(rows) && rows.length > 0) {
            const v = rows[0];
            renderizarMapaEAvatar({
              codigo: v.codigo_viagem || dadosTela.codigo,
              nome: v.motorista_nome || dadosTela.nome,
              veiculo: v.motorista_veiculo || dadosTela.veiculo,
              placa: v.motorista_placa || dadosTela.placa,
              foto: v.motorista_foto_url || "",
              lat: v.motorista_lat || v.lat_atual,
              lng: v.motorista_lng || v.lng_atual,
              statusTexto: v.status || "Em curso"
            });
            return;
          }
        }
      } catch (_) {}
    }

    // Fallback imediato (Modo Demo ou antes da sincronização)
    renderizarMapaEAvatar({
      codigo: dadosTela.codigo,
      nome: dadosTela.nome,
      veiculo: dadosTela.veiculo,
      placa: dadosTela.placa,
      foto: "",
      lat: 11.8636,
      lng: -15.5977,
      statusTexto: dadosTela.emCurso ? "Em viagem" : "A caminho"
    });
  }

  setInterval(atualizarRastreioCompleto, 2500);
})();
/* === PEDIR VIAGEM PARA OUTRA PESSOA + PARTILHA COMPLETA · ROTA GB === */
(function () {
  if (window.__rotaGBPassageiroAlternativo) return;
  window.__rotaGBPassageiroAlternativo = true;

  function obterEstadoPassageiroExtra() {
    const chk = document.getElementById("rgbd-chk-outra-pessoa");
    const nomeEl = document.getElementById("rgbd-nome-passageiro-extra");
    const telEl = document.getElementById("rgbd-tel-passageiro-extra");
    if (!chk || !chk.checked) {
      return { ativo: false, nome: "", telefone: "" };
    }
    return {
      ativo: true,
      nome: (nomeEl && nomeEl.value ? nomeEl.value.trim() : ""),
      telefone: (telEl && telEl.value ? telEl.value.trim() : "")
    };
  }

  function encontrarBotaoConfirmarPedido() {
    const botoes = Array.from(document.querySelectorAll("button"));
    return botoes.find((b) => {
      const t = (b.innerText || "").trim();
      return (
        t.startsWith("Pedir ") ||
        t.includes("Confirmar Pedido") ||
        t.includes("Solicitar Viagem")
      );
    });
  }

  function injetarCampoOutraPessoa() {
    if (document.getElementById("rgbd-bloco-outra-pessoa")) return;
    const btnConfirmar = encontrarBotaoConfirmarPedido();
    if (!btnConfirmar || !btnConfirmar.parentElement) return;

    const bloco = document.createElement("div");
    bloco.id = "rgbd-bloco-outra-pessoa";
    bloco.style.cssText =
      "margin:10px 0 12px 0;padding:10px 12px;background:#f8fafc;border:1px solid #cbd5e1;border-radius:10px;font-family:system-ui,-apple-system,sans-serif;";
    bloco.innerHTML = `
      <label style="display:flex;align-items:center;gap:8px;font-size:12px;font-weight:800;color:#0f172a;cursor:pointer;">
        <input id="rgbd-chk-outra-pessoa" type="checkbox" style="width:15px;height:15px;cursor:pointer;" />
        <span>Pedir viagem para outra pessoa</span>
      </label>
      <div id="rgbd-campos-outra-pessoa" style="display:none;margin-top:8px;gap:8px;flex-direction:column;">
        <input id="rgbd-nome-passageiro-extra" type="text" placeholder="Nome de quem vai viajar (ex.: Maria Baldé)" style="width:100%;box-sizing:border-box;padding:8px 10px;border:1px solid #cbd5e1;border-radius:8px;font-size:12px;background:#ffffff;" />
        <input id="rgbd-tel-passageiro-extra" type="tel" placeholder="Telemóvel/WhatsApp do passageiro (ex.: +245 955...)" style="width:100%;box-sizing:border-box;padding:8px 10px;border:1px solid #cbd5e1;border-radius:8px;font-size:12px;background:#ffffff;" />
      </div>
    `;

    btnConfirmar.parentElement.insertBefore(bloco, btnConfirmar);

    const chk = document.getElementById("rgbd-chk-outra-pessoa");
    const campos = document.getElementById("rgbd-campos-outra-pessoa");
    chk.onchange = () => {
      campos.style.display = chk.checked ? "flex" : "none";
    };
  }

  // Envia passageiro_nome e passageiro_telefone nos pedidos POST para viagens_rotagb
  const fetchOriginal = window.fetch.bind(window);
  window.fetch = async function (input, init) {
    try {
      const urlStr = typeof input === "string" ? input : (input && input.url) || "";
      const method = (init && init.method ? init.method : "GET").toUpperCase();

      if (urlStr.includes("/rest/v1/viagens_rotagb") && method === "POST" && init && init.body) {
        const extra = obterEstadoPassageiroExtra();
        if (extra.ativo && (extra.nome || extra.telefone)) {
          const parsed = JSON.parse(init.body);
          const payload = Array.isArray(parsed) ? parsed[0] : parsed;
          if (payload && typeof payload === "object") {
            if (extra.nome) payload.passageiro_nome = extra.nome;
            if (extra.telefone) payload.passageiro_telefone = extra.telefone;
            init = Object.assign({}, init, {
              body: JSON.stringify(Array.isArray(parsed) ? [payload] : payload)
            });
          }
        }
      }
    } catch (_) {}

    return fetchOriginal(input, init);
  };

  // Reforça a mensagem de partilha WhatsApp com os dados do passageiro alternativo quando existirem
  document.addEventListener("click", function (ev) {
    const btn = ev.target && ev.target.closest ? ev.target.closest("#rgbd-btn-partilhar-viagem") : null;
    if (!btn) return;

    const extra = obterEstadoPassageiroExtra();
    if (!extra.ativo || (!extra.nome && !extra.telefone)) return;

    ev.preventDefault();
    ev.stopPropagation();

    const nomeMot = (document.getElementById("rgbd-driver-name") || {}).innerText || "Motorista";
    const veicMot = (document.getElementById("rgbd-driver-vehicle") || {}).innerText || "";
    const txtCartao = document.body.innerText || "";
    const matchCodigo = txtCartao.match(/ROTA-\d{4,10}|ROTA-DEMO/);
    const codigo = matchCodigo ? matchCodigo[0] : "ROTA GB";

    const msg = encodeURIComponent(
      `ROTA GB · Viagem Agendada/Ativa\nCódigo: ${codigo}\nPassageiro: ${extra.nome || "—"}${extra.telefone ? ` (${extra.telefone})` : ""}\nMotorista: ${nomeMot}\nVeículo: ${veicMot}`
    );
    window.open(`https://wa.me/?text=${msg}`, "_blank");
  }, true);

  setInterval(injetarCampoOutraPessoa, 1000);
})();
/* === PAINEL ADMIN DISCRETO SOB A ASSINATURA · ROTA GB === */
(function () {
  if (window.__rotaGBPainelAdmin_v3) return;
  window.__rotaGBPainelAdmin_v3 = true;

  // Remove qualquer botão flutuante antigo no canto inferior esquerdo
  const antigoFixo = document.getElementById("rgbd-btn-admin-fixo");
  if (antigoFixo) antigoFixo.remove();

  let taxaComissaoPct = 10;
  let pinAdminAtual = "";

  function calcularMetricas(viagens) {
    let brutoConcluido = 0;
    let brutoTotal = 0;
    let concluidas = 0;
    let ativas = 0;

    (viagens || []).forEach((v) => {
      const valor =
        parseFloat(
          v.preco_xof ?? v.valor_xof ?? v.preco ?? v.total_xof ?? v.valor ?? 0
        ) || 0;
      brutoTotal += valor;
      if (v.status === "concluida") {
        brutoConcluido += valor;
        concluidas += 1;
      } else if (v.status !== "cancelada") {
        ativas += 1;
      }
    });

    const comissaoAdmin = Math.round((brutoConcluido * taxaComissaoPct) / 100);
    const liquidoMotoristas = Math.max(0, Math.round(brutoConcluido - comissaoAdmin));

    return {
      brutoConcluido,
      brutoTotal,
      concluidas,
      ativas,
      comissaoAdmin,
      liquidoMotoristas
    };
  }

  function renderizarConteudoAdmin(dados) {
    const corpo = document.getElementById("rgbd-admin-corpo");
    if (!corpo) return;

    const m = calcularMetricas(dados.viagens);
    const linhasViagens = (dados.viagens || [])
      .slice(0, 12)
      .map((v) => {
        const val =
          parseFloat(
            v.preco_xof ?? v.valor_xof ?? v.preco ?? v.total_xof ?? v.valor ?? 0
          ) || 0;
        const com = v.status === "concluida" ? Math.round((val * taxaComissaoPct) / 100) : 0;
        return `
          <tr>
            <td style="padding:6px;border-bottom:1px solid #e2e8f0;font-weight:700;">${v.codigo_viagem || "-"}</td>
            <td style="padding:6px;border-bottom:1px solid #e2e8f0;">${v.status || "-"}</td>
            <td style="padding:6px;border-bottom:1px solid #e2e8f0;text-align:right;">${val.toLocaleString("pt-PT")} XOF</td>
            <td style="padding:6px;border-bottom:1px solid #e2e8f0;text-align:right;color:#0284c7;font-weight:700;">${com.toLocaleString("pt-PT")} XOF</td>
          </tr>
        `;
      })
      .join("");

    const linhasMotoristas = (dados.motoristas || [])
      .map(
        (mot) => `
        <div style="display:flex;justify-content:space-between;align-items:center;padding:8px 10px;border:1px solid #e2e8f0;border-radius:10px;margin-bottom:6px;background:#f8fafc;">
          <div>
            <div style="font-size:12px;font-weight:800;color:#0f172a;">${mot.nome || "Sem nome"} · PIN: <span style="color:#0284c7;">${mot.pin || "—"}</span></div>
            <div style="font-size:11px;color:#475569;">${mot.modelo_veiculo || ""} ${mot.placa_veiculo ? `(${mot.placa_veiculo})` : ""}</div>
          </div>
          <span style="font-size:10px;font-weight:800;padding:3px 8px;border-radius:999px;background:${mot.ativo !== false ? "#dcfce7" : "#fee2e2"};color:${mot.ativo !== false ? "#166534" : "#991b1b"};">
            ${mot.ativo !== false ? "Ativo" : "Inativo"}
          </span>
        </div>
      `
      )
      .join("");

    corpo.innerHTML = `
      <div style="display:grid;grid-template-columns:repeat(2,1fr);gap:8px;margin-bottom:12px;">
        <div style="background:#f0fdf4;border:1px solid #bbf7d0;border-radius:10px;padding:10px;">
          <div style="font-size:10px;font-weight:700;color:#166534;">FATURAÇÃO CONCLUÍDA</div>
          <div style="font-size:15px;font-weight:800;color:#052e16;">${m.brutoConcluido.toLocaleString("pt-PT")} XOF</div>
          <div style="font-size:10px;color:#15803d;">${m.concluidas} viagens concluídas · ${m.ativas} ativas</div>
        </div>
        <div style="background:#eff6ff;border:1px solid #bfdbfe;border-radius:10px;padding:10px;">
          <div style="font-size:10px;font-weight:700;color:#1e40af;">COMISSÃO ROTA GB (${taxaComissaoPct}%)</div>
          <div style="font-size:15px;font-weight:800;color:#0284c7;">${m.comissaoAdmin.toLocaleString("pt-PT")} XOF</div>
          <div style="font-size:10px;color:#334155;">Líquido motoristas: ${m.liquidoMotoristas.toLocaleString("pt-PT")} XOF</div>
        </div>
      </div>

      <div style="display:flex;align-items:center;gap:8px;margin-bottom:12px;font-size:12px;">
        <label for="rgbd-taxa-comissao-input" style="font-weight:700;color:#334155;">Taxa de comissão (%):</label>
        <input id="rgbd-taxa-comissao-input" type="number" min="0" max="50" value="${taxaComissaoPct}" style="width:68px;padding:4px 8px;border:1px solid #cbd5e1;border-radius:6px;font-weight:700;" />
        <button id="rgbd-recalcular-comissao" type="button" style="border:none;background:#0f172a;color:#fff;padding:5px 10px;border-radius:6px;font-size:11px;font-weight:700;cursor:pointer;">Atualizar</button>
      </div>

      <div style="font-size:12px;font-weight:800;color:#0f172a;margin-bottom:6px;">Motoristas & PINs (${(dados.motoristas || []).length})</div>
      <div style="max-height:150px;overflow-y:auto;margin-bottom:12px;">${linhasMotoristas || "<div style='font-size:12px;color:#64748b;'>Sem motoristas registados.</div>"}</div>

      <div style="font-size:12px;font-weight:800;color:#0f172a;margin-bottom:6px;">Viagens Recentes & Comissões</div>
      <div style="max-height:180px;overflow-y:auto;border:1px solid #e2e8f0;border-radius:10px;">
        <table style="width:100%;border-collapse:collapse;font-size:11px;">
          <thead>
            <tr style="background:#f1f5f9;text-align:left;">
              <th style="padding:6px;">Código</th>
              <th style="padding:6px;">Estado</th>
              <th style="padding:6px;text-align:right;">Valor</th>
              <th style="padding:6px;text-align:right;">Comissão</th>
            </tr>
          </thead>
          <tbody>${linhasViagens || "<tr><td colspan='4' style='padding:8px;text-align:center;'>Sem viagens.</td></tr>"}</tbody>
        </table>
      </div>
    `;

    const btnRecalc = document.getElementById("rgbd-recalcular-comissao");
    if (btnRecalc) {
      btnRecalc.onclick = () => {
        const inp = document.getElementById("rgbd-taxa-comissao-input");
        const novaTaxa = parseFloat(inp && inp.value);
        if (!Number.isNaN(novaTaxa) && novaTaxa >= 0 && novaTaxa <= 50) {
          taxaComissaoPct = novaTaxa;
          renderizarConteudoAdmin(dados);
        }
      };
    }
  }

  async function carregarDadosAdmin(pin) {
    const url = window.ROTAGB_SUPABASE_URL;
    const key = window.ROTAGB_SUPABASE_ANON_KEY;
    const corpo = document.getElementById("rgbd-admin-corpo");
    if (!url || !key || !corpo) return;

    corpo.innerHTML = "<div style='font-size:12px;color:#475569;padding:12px 0;'>A carregar métricas e comissões...</div>";

    try {
      const base = url.replace(/\/+$/, "");
      const resp = await fetch(`${base}/rest/v1/rpc/admin_resumo_rotagb`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          apikey: key,
          Authorization: `Bearer ${key}`
        },
        body: JSON.stringify({ p_pin_admin: String(pin).trim() })
      });

      if (!resp.ok) {
        corpo.innerHTML =
          "<div style='color:#dc2626;font-size:12px;font-weight:700;padding:10px 0;'>PIN de administrador incorreto ou sem permissão.</div>";
        return;
      }

      pinAdminAtual = String(pin).trim();
      const dados = await resp.json();
      renderizarConteudoAdmin(dados || { viagens: [], motoristas: [] });
    } catch (_) {
      corpo.innerHTML = "<div style='color:#dc2626;font-size:12px;padding:10px 0;'>Erro ao ligar ao Supabase.</div>";
    }
  }

  function abrirModalAdmin() {
    let modal = document.getElementById("rgbd-modal-admin");
    if (!modal) {
      modal = document.createElement("div");
      modal.id = "rgbd-modal-admin";
      modal.style.cssText =
        "position:fixed;inset:0;background:rgba(15,23,42,0.72);z-index:2147483647;display:flex;align-items:center;justify-content:center;padding:14px;font-family:system-ui,-apple-system,sans-serif;";
      modal.innerHTML = `
        <div style="width:100%;max-width:480px;max-height:88vh;overflow-y:auto;background:#ffffff;border-radius:16px;padding:16px;box-shadow:0 24px 48px rgba(0,0,0,0.45);">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;">
            <div>
              <div style="font-size:15px;font-weight:800;color:#0f172a;">ROTA GB · Painel Admin & Comissões</div>
              <div style="font-size:11px;color:#64748b;">Controlo financeiro, motoristas e PINs</div>
            </div>
            <button id="rgbd-fechar-admin" type="button" style="border:none;background:#f1f5f9;color:#0f172a;width:30px;height:30px;border-radius:8px;font-weight:800;cursor:pointer;">✕</button>
          </div>

          <div style="display:flex;gap:8px;margin-bottom:12px;">
            <input id="rgbd-input-pin-admin" type="password" placeholder="PIN de Administrador" style="flex:1;padding:8px 10px;border:1px solid #cbd5e1;border-radius:8px;font-size:13px;" />
            <button id="rgbd-entrar-admin" type="button" style="border:none;background:#0284c7;color:#ffffff;padding:8px 14px;border-radius:8px;font-size:12px;font-weight:800;cursor:pointer;">Entrar</button>
          </div>

          <div id="rgbd-admin-corpo">
            <div style="font-size:12px;color:#64748b;">Introduza o PIN de administrador para ver a faturação, comissões e motoristas.</div>
          </div>
        </div>
      `;
      document.body.appendChild(modal);

      document.getElementById("rgbd-fechar-admin").onclick = () => {
        modal.style.display = "none";
      };
      document.getElementById("rgbd-entrar-admin").onclick = () => {
        const val = document.getElementById("rgbd-input-pin-admin").value;
        carregarDadosAdmin(val);
      };
    }

    modal.style.display = "flex";
    if (pinAdminAtual) {
      const inp = document.getElementById("rgbd-input-pin-admin");
      if (inp) inp.value = pinAdminAtual;
      carregarDadosAdmin(pinAdminAtual);
    }
  }

  function encontrarElementoAssinatura() {
    const candidatos = Array.from(document.querySelectorAll("div, p, span, footer, small"));
    return candidatos.find((el) => {
      const txt = (el.innerText || "").trim();
      return (
        txt.includes("Powered by Engenheiro Lavi Duarte Indeque") &&
        txt.length < 180 &&
        el.children.length <= 2
      );
    });
  }

  function inserirLinkDiscretoSobAssinatura() {
    if (document.getElementById("rgbd-link-admin-rodape")) return;
    const alvo = encontrarElementoAssinatura();
    if (!alvo || !alvo.parentElement) return;

    const wrap = document.createElement("div");
    wrap.id = "rgbd-link-admin-rodape";
    wrap.style.cssText =
      "text-align:center;margin-top:4px;margin-bottom:8px;font-family:system-ui,-apple-system,sans-serif;";

    const link = document.createElement("button");
    link.type = "button";
    link.textContent = "Acesso Restrito · Admin";
    link.style.cssText =
      "background:transparent;border:none;color:#94a3b8;font-size:10px;font-weight:600;text-decoration:underline;cursor:pointer;padding:2px 6px;opacity:0.75;";
    link.onmouseenter = () => {
      link.style.opacity = "1";
      link.style.color = "#475569";
    };
    link.onmouseleave = () => {
      link.style.opacity = "0.75";
      link.style.color = "#94a3b8";
    };
    link.onclick = abrirModalAdmin;

    wrap.appendChild(link);
    alvo.parentElement.insertBefore(wrap, alvo.nextSibling);
  }

  inserirLinkDiscretoSobAssinatura();
  setInterval(inserirLinkDiscretoSobAssinatura, 1500);
})();
/* === REFINAMENTO VISUAL DOS BOTÕES DE RESERVA (MANTÉM IMAGENS) · ROTA GB === */
(function () {
  if (window.__rotaGBBotoesPro) return;
  window.__rotaGBBotoesPro = true;

  const estilo = document.createElement("style");
  estilo.id = "rgbd-estilo-botoes-reserva";
  estilo.textContent = `
    .rgbd-nav-grupo {
      display: flex !important;
      justify-content: center !important;
      align-items: center !important;
      gap: 10px !important;
      margin: 10px 0 12px 0 !important;
    }

    button.rgbd-btn-nav-pro {
      background: #0f172a !important;
      color: #f8fafc !important;
      border: 1px solid #1e293b !important;
      border-radius: 10px !important;
      padding: 8px 16px !important;
      font-size: 12px !important;
      font-weight: 700 !important;
      letter-spacing: 0.2px !important;
      box-shadow: 0 3px 8px rgba(15, 23, 42, 0.16) !important;
      cursor: pointer !important;
      transition: transform 0.12s ease, background-color 0.15s ease, box-shadow 0.15s ease !important;
    }

    button.rgbd-btn-nav-pro:hover {
      background: #1e293b !important;
      transform: translateY(-1px) !important;
      box-shadow: 0 5px 12px rgba(15, 23, 42, 0.22) !important;
    }

    button.rgbd-btn-nav-pro:active {
      transform: translateY(0) !important;
    }

    button.rgbd-btn-confirmar-pro {
      width: 100% !important;
      background: linear-gradient(135deg, #059669 0%, #047857 100%) !important;
      color: #ffffff !important;
      border: none !important;
      border-radius: 12px !important;
      padding: 13px 18px !important;
      font-size: 14px !important;
      font-weight: 800 !important;
      letter-spacing: 0.3px !important;
      box-shadow: 0 8px 18px rgba(5, 150, 105, 0.28) !important;
      cursor: pointer !important;
      margin-top: 4px !important;
      margin-bottom: 8px !important;
      transition: transform 0.12s ease, filter 0.15s ease, box-shadow 0.15s ease !important;
    }

    button.rgbd-btn-confirmar-pro:hover {
      filter: brightness(1.05) !important;
      transform: translateY(-1px) !important;
      box-shadow: 0 10px 22px rgba(5, 150, 105, 0.35) !important;
    }

    button.rgbd-btn-confirmar-pro:active {
      transform: translateY(0) !important;
    }

    button.rgbd-btn-cancelar-pro {
      width: 100% !important;
      background: #ffffff !important;
      color: #475569 !important;
      border: 1px solid #cbd5e1 !important;
      border-radius: 12px !important;
      padding: 11px 16px !important;
      font-size: 13px !important;
      font-weight: 700 !important;
      cursor: pointer !important;
      transition: background-color 0.15s ease, color 0.15s ease, border-color 0.15s ease !important;
    }

    button.rgbd-btn-cancelar-pro:hover {
      background: #f1f5f9 !important;
      color: #0f172a !important;
      border-color: #94a3b8 !important;
    }
  `;
  document.head.appendChild(estilo);

  function aplicarEstiloBotoes() {
    const botoes = Array.from(document.querySelectorAll("button"));
    const navBtns = [];

    botoes.forEach((btn) => {
      if (btn.closest("#rgbd-modal-admin") || btn.id === "rgbd-link-admin-rodape") return;

      const txt = (btn.innerText || "").trim();

      if (txt.includes("Anterior") || txt.includes("Seguinte")) {
        btn.classList.add("rgbd-btn-nav-pro");
        navBtns.push(btn);
      } else if (txt === "Confirmar & Pagar") {
        btn.classList.add("rgbd-btn-confirmar-pro");
      } else if (txt === "Cancelar") {
        btn.classList.add("rgbd-btn-cancelar-pro");
      }
    });

    navBtns.forEach((btn) => {
      if (btn.parentElement && !btn.parentElement.classList.contains("rgbd-nav-grupo")) {
        const irmaosNav = Array.from(btn.parentElement.children).filter(
          (el) => el.tagName === "BUTTON" && el.classList.contains("rgbd-btn-nav-pro")
        );
        if (irmaosNav.length >= 2) {
          const grupo = document.createElement("div");
          grupo.className = "rgbd-nav-grupo";
          btn.parentElement.insertBefore(grupo, irmaosNav[0]);
          irmaosNav.forEach((b) => grupo.appendChild(b));
        }
      }
    });
  }

  aplicarEstiloBotoes();
  setInterval(aplicarEstiloBotoes, 800);
})();
/* === ESCOLHER DESTINO INTELIGENTE + REMOVER ANTERIOR/SEGUINTE · ROTA GB === */
(function () {
  if (window.__rotaGBDestinoModal_v2) return;
  window.__rotaGBDestinoModal_v2 = true;

  const DESTINOS_ROTA_GB = [
    { label: "Aeroporto Osvaldo Vieira (Bissau)", preco: 1500 },
    { label: "Mercado de Bandim", preco: 1000 },
    { label: "Praça / Centro da Cidade", preco: 1000 },
    { label: "Bairro Militar / Antula", preco: 1500 },
    { label: "Safim / Linha do Interior", preco: 2000 },
    { label: "Outro destino (escrever manualmente)", preco: null }
  ];

  function identificarTipoModal(modal) {
    const txt = (modal.innerText || "").toLowerCase();
    if (txt.includes("aluguer de carros") || txt.includes("sem motorista") || txt.includes("xof/dia")) {
      return "aluguer";
    }
    if (txt.includes("toca-toca") || txt.includes("terminal tub") || txt.includes("linha bissau")) {
      return "tocatoca";
    }
    return "taxi";
  }

  function removerBotoesAnteriorSeguinte(container) {
    const botoes = Array.from(container.querySelectorAll("button"));
    botoes.forEach((btn) => {
      const txt = (btn.innerText || "").trim();
      if (txt.includes("Anterior") || txt.includes("Seguinte")) {
        btn.remove();
      }
    });
  }

  function extrairPrecoBaseXof(container) {
    const candidatos = Array.from(container.querySelectorAll("div, p, span, h2, h3, h4"));
    for (const el of candidatos) {
      if (el.children.length === 0) {
        const match = (el.textContent || "").match(/(\d[\d.\s]*)\s*XOF/i);
        if (match) {
          const limpo = parseFloat(match[1].replace(/[^\d]/g, ""));
          if (!Number.isNaN(limpo) && limpo > 0) return limpo;
        }
      }
    }
    return 1500;
  }

  function atualizarPrecoNoTexto(container, novoPreco) {
    if (!novoPreco) return;
    const candidatos = Array.from(container.querySelectorAll("div, p, span, h2, h3, h4"));
    candidatos.forEach((el) => {
      if (el.children.length === 0 && /\d[\d.\s]*\s*XOF/i.test(el.textContent || "")) {
        el.textContent = el.textContent.replace(
          /(\d[\d.\s]*)\s*XOF(\/dia)?/i,
          (_, __, sufixo) => `${novoPreco.toLocaleString("pt-PT")} XOF${sufixo || ""}`
        );
      }
    });
  }

  function sincronizarDestinoNosCampos(container, tipoModal, destinoTexto, precoDestino) {
    const inputs = Array.from(container.querySelectorAll("input, textarea"));
    const campoDetalhes = inputs.find((inp) => {
      const ph = (inp.placeholder || "").toLowerCase();
      return ph.includes("detalhes") || ph.includes("destino") || ph.includes("referência");
    });

    const rotuloCampo = tipoModal === "aluguer" ? "Entrega/Destino" : "Destino";

    if (campoDetalhes) {
      const limpo = (campoDetalhes.value || "")
        .replace(/(Entrega\/Destino|Destino):\s*[^|]+(\|\s*)?/i, "")
        .trim();
      campoDetalhes.value = destinoTexto
        ? (limpo ? `${rotuloCampo}: ${destinoTexto} | ${limpo}` : `${rotuloCampo}: ${destinoTexto}`)
        : limpo;
      campoDetalhes.dispatchEvent(new Event("input", { bubbles: true }));
      campoDetalhes.dispatchEvent(new Event("change", { bubbles: true }));
    }

    const precoBase = container.dataset.rgbdPrecoBase
      ? parseFloat(container.dataset.rgbdPrecoBase)
      : extrairPrecoBaseXof(container);
    container.dataset.rgbdPrecoBase = String(precoBase);

    const precoFinal = tipoModal === "taxi" && precoDestino ? precoDestino : precoBase;

    container.dataset.rgbdDestinoEscolhido = destinoTexto || "";
    container.dataset.rgbdPrecoXof = String(precoFinal);

    if (tipoModal === "taxi" && precoDestino) {
      atualizarPrecoNoTexto(container, precoDestino);
    }
  }

  function prepararModaisReserva() {
    const modais = Array.from(document.querySelectorAll("div")).filter((el) => {
      const txt = el.innerText || "";
      return (
        txt.includes("Confirmar & Pagar") &&
        (txt.includes("Método de Pagamento") ||
          txt.includes("Táxi") ||
          txt.includes("Toca-toca") ||
          txt.includes("Aluguer")) &&
        el.querySelector("button")
      );
    });

    modais.forEach((modal) => {
      removerBotoesAnteriorSeguinte(modal);

      if (modal.querySelector("#rgbd-bloco-destino-cliente")) return;

      const btns = Array.from(modal.querySelectorAll("button"));
      const btnConfirmar = btns.find((b) => (b.innerText || "").trim().includes("Confirmar & Pagar"));
      if (!btnConfirmar || !btnConfirmar.parentElement) return;

      const tipoModal = identificarTipoModal(modal);
      const bloco = document.createElement("div");
      bloco.id = "rgbd-bloco-destino-cliente";
      bloco.style.cssText =
        "margin:10px 0 12px 0;padding:10px 12px;background:#f8fafc;border:1px solid #cbd5e1;border-radius:10px;font-family:system-ui,-apple-system,sans-serif;";

      const opcoesHtml = DESTINOS_ROTA_GB.map(
        (d, idx) =>
          `<option value="${idx}">${d.label}${
            tipoModal === "taxi" && d.preco ? ` — ${d.preco.toLocaleString("pt-PT")} XOF` : ""
          }</option>`
      ).join("");

      const tituloBloco =
        tipoModal === "aluguer"
          ? "Escolher local de entrega / destino"
          : "Escolher destino da viagem";

      bloco.innerHTML = `
        <label for="rgbd-select-destino" style="display:block;font-size:12px;font-weight:800;color:#0f172a;margin-bottom:6px;">
          ${tituloBloco}
        </label>
        <select id="rgbd-select-destino" style="width:100%;box-sizing:border-box;padding:9px 10px;border:1px solid #cbd5e1;border-radius:8px;font-size:12px;background:#ffffff;color:#0f172a;font-weight:600;">
          ${opcoesHtml}
        </select>
        <input id="rgbd-input-destino-livre" type="text" placeholder="Digite o bairro ou local em Bissau..." style="display:none;width:100%;box-sizing:border-box;margin-top:8px;padding:8px 10px;border:1px solid #cbd5e1;border-radius:8px;font-size:12px;background:#ffffff;" />
      `;

      btnConfirmar.parentElement.insertBefore(bloco, btnConfirmar);

      const selectEl = bloco.querySelector("#rgbd-select-destino");
      const inputLivre = bloco.querySelector("#rgbd-input-destino-livre");

      function aplicarSelecao() {
        const item = DESTINOS_ROTA_GB[parseInt(selectEl.value, 10)] || DESTINOS_ROTA_GB[0];
        if (item.preco === null) {
          inputLivre.style.display = "block";
          const textoLivre = (inputLivre.value || "").trim();
          sincronizarDestinoNosCampos(modal, tipoModal, textoLivre, 1500);
        } else {
          inputLivre.style.display = "none";
          sincronizarDestinoNosCampos(modal, tipoModal, item.label, item.preco);
        }
      }

      selectEl.addEventListener("change", aplicarSelecao);
      inputLivre.addEventListener("input", aplicarSelecao);
      aplicarSelecao();
    });
  }

  prepararModaisReserva();
  setInterval(prepararModaisReserva, 800);
})();
/* === MÓDULO COMPLETO TOCA-TOCA (ALUGUER DIÁRIO & LINHA) · ROTA GB === */
(function () {
  if (window.__rotaGBTocaTocaModuloCompleto_v1) return;
  window.__rotaGBTocaTocaModuloCompleto_v1 = true;

  const CONFIG_TOCATOCA = {
    precoDiarioXof: 35000, // Altere aqui o valor diário em XOF se desejar
    precoLinhaXof: 350,   // Valor da passagem avulsa na linha
    finalidades: [
      "Funeral",
      "Desporto / Jogo",
      "Cerimónia / Festa",
      "Transporte de Grupo"
    ]
  };

  function ehModalTocaToca(modal) {
    if (!modal || !modal.querySelector) return false;
    const txt = (modal.innerText || "").toLowerCase();
    const temConfirmar = txt.includes("confirmar & pagar");
    const temToca =
      txt.includes("toca-toca") ||
      txt.includes("terminal tub") ||
      txt.includes("linha bissau") ||
      Boolean(modal.querySelector("#rgbd-bloco-toca-aluguer"));
    return temConfirmar && temToca;
  }

  function limparPrecoFixoAntigo(modal) {
    const els = Array.from(modal.querySelectorAll("div, p, span, h2, h3, h4, strong"));
    els.forEach((el) => {
      if (el.id === "rgbd-toca-resumo-xof") return;
      if (el.children.length === 0 && /toca-toca.*350\s*xof/i.test(el.textContent || "")) {
        el.textContent = el.textContent.replace(/\s*[–—-]\s*350\s*XOF/i, "").trim();
      }
    });
  }

  function formatarOpcoesDestino(modal, modo) {
    const selDestino = modal.querySelector("#rgbd-select-destino");
    if (!selDestino) return;

    Array.from(selDestino.options).forEach((opt) => {
      if (!opt.dataset.tocaTextoBase) {
        opt.dataset.tocaTextoBase = opt.textContent || "";
      }
      if (modo === "diario") {
        opt.textContent = opt.dataset.tocaTextoBase
          .replace(/\s*[—–-]\s*\d[\d.\s]*\s*XOF.*$/i, "")
          .trim();
      } else {
        opt.textContent = opt.dataset.tocaTextoBase;
      }
    });
  }

  function obterDestinoAtual(modal) {
    const inputLivre = modal.querySelector("#rgbd-input-destino-livre");
    const selDestino = modal.querySelector("#rgbd-select-destino");

    if (inputLivre && inputLivre.style.display !== "none" && inputLivre.value.trim()) {
      return inputLivre.value.trim();
    }
    if (selDestino && selDestino.selectedOptions && selDestino.selectedOptions[0]) {
      const rotulo = selDestino.selectedOptions[0].textContent || "";
      if (!/outro destino/i.test(rotulo)) {
        return rotulo.replace(/\s*[—–-]\s*\d[\d.\s]*\s*XOF.*$/i, "").trim();
      }
    }
    return (modal.dataset.rgbdDestinoEscolhido || "").trim();
  }

  function atualizarEstadoTocaToca(modal) {
    if (!modal) return;
    limparPrecoFixoAntigo(modal);

    const selModo = modal.querySelector("#rgbd-toca-modo");
    const divDiario = modal.querySelector("#rgbd-toca-opcoes-diario");
    const selMotivo = modal.querySelector("#rgbd-toca-motivo");
    const inpDias = modal.querySelector("#rgbd-toca-dias");
    if (!selModo || !selMotivo || !inpDias) return;

    const modo = selModo.value === "linha" ? "linha" : "diario";
    const motivo = selMotivo.value || "Funeral";
    const dias = Math.max(1, parseInt(inpDias.value, 10) || 1);

    if (divDiario) {
      divDiario.style.display = modo === "diario" ? "grid" : "none";
    }

    formatarOpcoesDestino(modal, modo);

    const totalXof =
      modo === "diario"
        ? CONFIG_TOCATOCA.precoDiarioXof * dias
        : CONFIG_TOCATOCA.precoLinhaXof;

    const destinoTexto = obterDestinoAtual(modal);

    const resumoTexto =
      modo === "diario"
        ? `${totalXof.toLocaleString("pt-PT")} XOF (${dias} ${dias === 1 ? "dia" : "dias"} · ${motivo})`
        : `${totalXof.toLocaleString("pt-PT")} XOF (Linha avulsa)`;

    let badge = modal.querySelector("#rgbd-toca-resumo-xof");
    if (!badge) {
      badge = document.createElement("div");
      badge.id = "rgbd-toca-resumo-xof";
      badge.style.cssText =
        "margin:8px 0 10px 0;padding:10px 12px;border-radius:10px;background:#ecfdf5;border:1px solid #a7f3d0;color:#065f46;font-size:12px;font-weight:800;font-family:system-ui,-apple-system,sans-serif;";
      const blocoDestino = modal.querySelector("#rgbd-bloco-destino-cliente");
      if (blocoDestino && blocoDestino.parentElement) {
        blocoDestino.parentElement.insertBefore(badge, blocoDestino);
      }
    }
    badge.textContent = `Valor estimado: ${resumoTexto}`;

    const inputs = Array.from(modal.querySelectorAll("input, textarea"));
    const campoDetalhes = inputs.find((inp) => {
      if (inp.id === "rgbd-toca-dias" || inp.id === "rgbd-input-destino-livre") return false;
      const ph = (inp.placeholder || "").toLowerCase();
      return ph.includes("detalhes") || ph.includes("destino") || ph.includes("referência");
    });

    if (campoDetalhes) {
      const semTags = (campoDetalhes.value || "")
        .replace(/Modalidade:\s*[^|]+(\|\s*)?/gi, "")
        .replace(/Destino:\s*[^|]+(\|\s*)?/gi, "")
        .trim();

      const tagModo =
        modo === "diario"
          ? `Modalidade: Aluguer (${motivo}, ${dias}d)`
          : "Modalidade: Linha";
      const tagDestino = destinoTexto ? `Destino: ${destinoTexto}` : "";

      const novoValor = [tagDestino, tagModo, semTags].filter(Boolean).join(" | ");
      if (campoDetalhes.value !== novoValor) {
        campoDetalhes.value = novoValor;
        campoDetalhes.dispatchEvent(new Event("input", { bubbles: true }));
        campoDetalhes.dispatchEvent(new Event("change", { bubbles: true }));
      }
    }

    modal.dataset.rgbdPrecoXof = String(totalXof);
    modal.dataset.rgbdModoToca = modo;
    modal.dataset.rgbdMotivoToca = motivo;
    modal.dataset.rgbdDiasToca = String(dias);
  }

  function montarBlocoTocaToca(modal) {
    if (modal.querySelector("#rgbd-bloco-toca-aluguer")) {
      atualizarEstadoTocaToca(modal);
      return;
    }

    const btns = Array.from(modal.querySelectorAll("button"));
    const btnConfirmar = btns.find((b) => (b.innerText || "").trim().includes("Confirmar & Pagar"));
    if (!btnConfirmar || !btnConfirmar.parentElement) return;

    const bloco = document.createElement("div");
    bloco.id = "rgbd-bloco-toca-aluguer";
    bloco.style.cssText =
      "margin:10px 0 10px 0;padding:10px 12px;background:#fffbeb;border:1px solid #fde68a;border-radius:10px;font-family:system-ui,-apple-system,sans-serif;";

    const finalidadesHtml = CONFIG_TOCATOCA.finalidades
      .map((f) => `<option value="${f}">${f}</option>`)
      .join("");

    bloco.innerHTML = `
      <label for="rgbd-toca-modo" style="display:block;font-size:12px;font-weight:800;color:#78350f;margin-bottom:6px;">
        Tipo de serviço de Toca-toca
      </label>
      <select id="rgbd-toca-modo" style="width:100%;box-sizing:border-box;padding:8px 10px;border:1px solid #fcd34d;border-radius:8px;font-size:12px;background:#ffffff;color:#0f172a;font-weight:700;margin-bottom:8px;">
        <option value="diario">Aluguer Diário / Eventos — ${CONFIG_TOCATOCA.precoDiarioXof.toLocaleString("pt-PT")} XOF/dia</option>
        <option value="linha">Passagem na Linha — ${CONFIG_TOCATOCA.precoLinhaXof.toLocaleString("pt-PT")} XOF</option>
      </select>

      <div id="rgbd-toca-opcoes-diario" style="display:grid;grid-template-columns:1.4fr 0.8fr;gap:8px;">
        <div>
          <label for="rgbd-toca-motivo" style="display:block;font-size:11px;font-weight:700;color:#92400e;margin-bottom:4px;">Finalidade</label>
          <select id="rgbd-toca-motivo" style="width:100%;box-sizing:border-box;padding:7px 8px;border:1px solid #fcd34d;border-radius:8px;font-size:12px;background:#ffffff;color:#0f172a;font-weight:600;">
            ${finalidadesHtml}
          </select>
        </div>
        <div>
          <label for="rgbd-toca-dias" style="display:block;font-size:11px;font-weight:700;color:#92400e;margin-bottom:4px;">Dias</label>
          <input id="rgbd-toca-dias" type="number" min="1" max="30" value="1" style="width:100%;box-sizing:border-box;padding:7px 8px;border:1px solid #fcd34d;border-radius:8px;font-size:12px;background:#ffffff;color:#0f172a;font-weight:700;" />
        </div>
      </div>
    `;

    const blocoDestino = modal.querySelector("#rgbd-bloco-destino-cliente");
    if (blocoDestino && blocoDestino.parentElement) {
      blocoDestino.parentElement.insertBefore(bloco, blocoDestino);
    } else {
      btnConfirmar.parentElement.insertBefore(bloco, btnConfirmar);
    }

    const selModo = bloco.querySelector("#rgbd-toca-modo");
    const selMotivo = bloco.querySelector("#rgbd-toca-motivo");
    const inpDias = bloco.querySelector("#rgbd-toca-dias");

    selModo.addEventListener("change", () => atualizarEstadoTocaToca(modal));
    selMotivo.addEventListener("change", () => atualizarEstadoTocaToca(modal));
    inpDias.addEventListener("input", () => atualizarEstadoTocaToca(modal));

    const selDestino = modal.querySelector("#rgbd-select-destino");
    const inputLivre = modal.querySelector("#rgbd-input-destino-livre");
    if (selDestino) {
      selDestino.addEventListener("change", () =>
        setTimeout(() => atualizarEstadoTocaToca(modal), 30)
      );
    }
    if (inputLivre) {
      inputLivre.addEventListener("input", () =>
        setTimeout(() => atualizarEstadoTocaToca(modal), 30)
      );
    }

    atualizarEstadoTocaToca(modal);
  }

  function executarCicloTocaToca() {
    const modais = Array.from(document.querySelectorAll("div")).filter(ehModalTocaToca);
    modais.forEach((modal) => {
      montarBlocoTocaToca(modal);
      atualizarEstadoTocaToca(modal);
    });
  }

  executarCicloTocaToca();
  setInterval(executarCicloTocaToca, 500);
})();
/* === CÓDIGO COMPLETO FIXO: TRANSPORTE MISTO · REGIÕES · ROTA GB === */
(function () {
  if (window.__rotaGBTransporteMistoFixo_v6) return;
  window.__rotaGBTransporteMistoFixo_v6 = true;

  // Guarde a imagem escolhida em public/transporte-misto.jpg (acessível em /transporte-misto.jpg)
  const IMAGEM_MISTO_URL = "/transporte-misto.jpg";

  const CONFIG_MISTO = {
    rotas: [
      {
        destino: "Bafatá",
        preco7Lugares: 3500,
        preco10Lugares: 3000,
        precoAutocarro: 2500
      },
      {
        destino: "Gabú",
        preco7Lugares: 4500,
        preco10Lugares: 4000,
        precoAutocarro: 3500
      },
      {
        destino: "Mansoa",
        preco7Lugares: 2000,
        preco10Lugares: 1800,
        precoAutocarro: 1500
      },
      {
        destino: "Canchungo",
        preco7Lugares: 2500,
        preco10Lugares: 2000,
        precoAutocarro: 1800
      },
      {
        destino: "Cacheu",
        preco7Lugares: 3000,
        preco10Lugares: 2500,
        precoAutocarro: 2000
      },
      {
        destino: "Buba / Sul",
        preco7Lugares: 4000,
        preco10Lugares: 3500,
        precoAutocarro: 3000
      }
    ]
  };

  function obterPrecoFixo(rota, tipoVeiculo) {
    if (!rota) return 2500;
    if (tipoVeiculo === "10_lugares") return rota.preco10Lugares;
    if (tipoVeiculo === "autocarro") return rota.precoAutocarro;
    return rota.preco7Lugares;
  }

  function nomeTipoVeiculo(tipoVeiculo) {
    if (tipoVeiculo === "10_lugares") return "Misto 10 Lugares";
    if (tipoVeiculo === "autocarro") return "Autocarro Regional";
    return "Misto 7 Lugares";
  }

  function criarIconeAutocarroSvg() {
    const svgIcon = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svgIcon.setAttribute("viewBox", "0 0 80 56");
    svgIcon.setAttribute("width", "100%");
    svgIcon.setAttribute("height", "56");
    svgIcon.dataset.mistoSvg = "1";
    svgIcon.style.cssText =
      "display:block;border-radius:10px;background:linear-gradient(135deg,#0f172a 0%,#1e3a8a 100%);padding:6px;box-sizing:border-box;";

    svgIcon.innerHTML = `
      <rect x="10" y="10" width="60" height="28" rx="6" fill="#f8fafc" />
      <rect x="15" y="14" width="14" height="10" rx="2" fill="#0284c7" />
      <rect x="33" y="14" width="14" height="10" rx="2" fill="#0284c7" />
      <rect x="51" y="14" width="14" height="10" rx="2" fill="#0284c7" />
      <rect x="15" y="28" width="50" height="4" rx="2" fill="#f59e0b" />
      <circle cx="24" cy="42" r="5" fill="#0f172a" stroke="#f8fafc" stroke-width="2" />
      <circle cx="56" cy="42" r="5" fill="#0f172a" stroke="#f8fafc" stroke-width="2" />
    `;
    return svgIcon;
  }

  function aplicarVisualCartaoMisto(cartao) {
    if (!cartao) return;
    if (cartao.dataset.mistoVisualFixado === "1") return;
    cartao.dataset.mistoVisualFixado = "1";

    const urlLimpa = (IMAGEM_MISTO_URL || "").trim();
    if (!urlLimpa) {
      const imgAtual = cartao.querySelector("img");
      if (imgAtual) imgAtual.replaceWith(criarIconeAutocarroSvg());
      else if (!cartao.querySelector("svg")) cartao.prepend(criarIconeAutocarroSvg());
      return;
    }

    const img = document.createElement("img");
    img.alt = "Transporte Misto · 7 Lugares e Autocarro";
    img.style.cssText =
      "width:100%;height:56px;object-fit:cover;border-radius:10px;display:block;";

    img.onload = function () {
      cartao.dataset.mistoImagemCarregada = "1";
    };

    img.onerror = function () {
      img.onerror = null;
      if (img.parentElement) {
        img.replaceWith(criarIconeAutocarroSvg());
      }
    };

    const mediaAntiga = cartao.querySelector("img, svg");
    if (mediaAntiga) {
      mediaAntiga.replaceWith(img);
    } else {
      cartao.prepend(img);
    }

    img.src = urlLimpa;
  }

  function fecharModaisTaxiInterferentes() {
    const candidatos = Array.from(document.querySelectorAll("div, section"));
    candidatos.forEach((el) => {
      if (el.id === "rgbd-modal-transporte-misto") return;
      const txt = (el.innerText || "").toLowerCase();
      const ehTaxiModal =
        txt.includes("trip / táxi & moto") ||
        txt.includes("central táxis bissau") ||
        txt.includes("táxi oficial rota gb");
      if (ehTaxiModal && el.offsetParent !== null) {
        const btnFechar = Array.from(el.querySelectorAll("button")).find((b) => {
          const t = (b.innerText || b.textContent || "").trim();
          return t === "✕" || t === "×" || t === "X";
        });
        if (btnFechar) {
          btnFechar.click();
        } else {
          el.style.display = "none";
        }
      }
    });
  }

  function abrirModalTransporteMisto() {
    fecharModaisTaxiInterferentes();
    setTimeout(fecharModaisTaxiInterferentes, 60);

    let modal = document.getElementById("rgbd-modal-transporte-misto");
    if (!modal) {
      modal = document.createElement("div");
      modal.id = "rgbd-modal-transporte-misto";
      modal.style.cssText =
        "position:fixed;inset:0;background:rgba(15,23,42,0.72);z-index:2147483647;display:flex;align-items:center;justify-content:center;padding:14px;font-family:system-ui,-apple-system,sans-serif;";

      const rotasOpts = CONFIG_MISTO.rotas
        .map((r, idx) => `<option value="${idx}">${r.destino}</option>`)
        .join("");

      const bannerHtml =
        IMAGEM_MISTO_URL && IMAGEM_MISTO_URL.trim() !== ""
          ? `<img src="${IMAGEM_MISTO_URL.trim()}" alt="Transporte Misto Regiões" onerror="this.style.display='none'" style="width:100%;height:125px;object-fit:cover;border-radius:12px;margin-bottom:12px;display:block;" />`
          : "";

      modal.innerHTML = `
        <div style="width:100%;max-width:440px;max-height:90vh;overflow-y:auto;background:#ffffff;border-radius:16px;padding:16px;box-shadow:0 24px 48px rgba(0,0,0,0.45);">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;">
            <div>
              <div style="font-size:15px;font-weight:800;color:#0f172a;">Transporte Misto · Regiões</div>
              <div style="font-size:11px;color:#64748b;">7 lugares, 10 lugares e autocarros com preço fixo</div>
            </div>
            <button id="rgbd-fechar-misto" type="button" style="border:none;background:#f1f5f9;color:#0f172a;width:30px;height:30px;border-radius:8px;font-weight:800;cursor:pointer;">✕</button>
          </div>

          ${bannerHtml}

          <div style="margin-bottom:10px;">
            <label for="rgbd-misto-rota" style="display:block;font-size:12px;font-weight:700;color:#0f172a;margin-bottom:4px;">Região / Destino</label>
            <select id="rgbd-misto-rota" style="width:100%;box-sizing:border-box;padding:9px 10px;border:1px solid #cbd5e1;border-radius:8px;font-size:12px;font-weight:600;background:#ffffff;color:#0f172a;">
              ${rotasOpts}
            </select>
          </div>

          <div style="margin-bottom:10px;">
            <label for="rgbd-misto-tipo" style="display:block;font-size:12px;font-weight:700;color:#0f172a;margin-bottom:4px;">Tipo de transporte</label>
            <select id="rgbd-misto-tipo" style="width:100%;box-sizing:border-box;padding:9px 10px;border:1px solid #cbd5e1;border-radius:8px;font-size:12px;font-weight:600;background:#ffffff;color:#0f172a;">
              <option value="7_lugares">Misto 7 Lugares (Passageiros + Carga)</option>
              <option value="10_lugares">Misto 10 Lugares (Passageiros + Carga)</option>
              <option value="autocarro">Autocarro para a Região</option>
            </select>
          </div>

          <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:10px;">
            <div>
              <label for="rgbd-misto-lugares" style="display:block;font-size:11px;font-weight:700;color:#334155;margin-bottom:4px;">Lugares / bilhetes</label>
              <input id="rgbd-misto-lugares" type="number" min="1" max="50" value="1" style="width:100%;box-sizing:border-box;padding:8px 10px;border:1px solid #cbd5e1;border-radius:8px;font-size:12px;font-weight:700;" />
            </div>
            <div>
              <label for="rgbd-misto-pagamento" style="display:block;font-size:11px;font-weight:700;color:#334155;margin-bottom:4px;">Pagamento</label>
              <select id="rgbd-misto-pagamento" style="width:100%;box-sizing:border-box;padding:8px 10px;border:1px solid #cbd5e1;border-radius:8px;font-size:12px;font-weight:600;background:#ffffff;">
                <option value="Mobile Money (Orange / Telecel)">Mobile Money (Orange / Telecel)</option>
                <option value="Dinheiro (Cash)">Dinheiro (Cash)</option>
              </select>
            </div>
          </div>

          <div style="margin-bottom:10px;">
            <input id="rgbd-misto-telefone" type="tel" placeholder="Número de contacto / Orange ou Telecel (+245...)" style="width:100%;box-sizing:border-box;padding:8px 10px;border:1px solid #cbd5e1;border-radius:8px;font-size:12px;" />
          </div>

          <div style="margin-bottom:12px;">
            <input id="rgbd-misto-carga" type="text" placeholder="Bagagem / mercadoria / ponto de partida em Bissau..." style="width:100%;box-sizing:border-box;padding:8px 10px;border:1px solid #cbd5e1;border-radius:8px;font-size:12px;" />
          </div>

          <div id="rgbd-misto-resumo" style="padding:10px 12px;border-radius:10px;background:#eff6ff;border:1px solid #bfdbfe;color:#1e3a8a;font-size:12px;font-weight:800;margin-bottom:12px;">
            Preço fixo por lugar: 3 500 XOF · Total: 3 500 XOF
          </div>

          <button id="rgbd-misto-confirmar" type="button" style="width:100%;border:none;border-radius:12px;padding:12px 16px;background:linear-gradient(135deg,#059669 0%,#047857 100%);color:#ffffff;font-size:13px;font-weight:800;cursor:pointer;margin-bottom:8px;">
            Confirmar Reserva Mista
          </button>
          <button id="rgbd-misto-cancelar" type="button" style="width:100%;border:1px solid #cbd5e1;border-radius:12px;padding:10px 14px;background:#ffffff;color:#475569;font-size:12px;font-weight:700;cursor:pointer;">
            Cancelar
          </button>
        </div>
      `;

      document.body.appendChild(modal);

      const selRota = modal.querySelector("#rgbd-misto-rota");
      const selTipo = modal.querySelector("#rgbd-misto-tipo");
      const inpLugares = modal.querySelector("#rgbd-misto-lugares");
      const resumoEl = modal.querySelector("#rgbd-misto-resumo");

      function atualizarResumo() {
        const rota = CONFIG_MISTO.rotas[parseInt(selRota.value, 10)] || CONFIG_MISTO.rotas[0];
        const tipo = selTipo.value;
        const qtd = Math.max(1, parseInt(inpLugares.value, 10) || 1);
        const precoUnit = obterPrecoFixo(rota, tipo);
        const total = precoUnit * qtd;
        resumoEl.textContent = `Preço fixo (${nomeTipoVeiculo(tipo)}): ${precoUnit.toLocaleString("pt-PT")} XOF · Total (${qtd}): ${total.toLocaleString("pt-PT")} XOF`;
      }

      selRota.addEventListener("change", atualizarResumo);
      selTipo.addEventListener("change", atualizarResumo);
      inpLugares.addEventListener("input", atualizarResumo);
      atualizarResumo();

      modal.querySelector("#rgbd-fechar-misto").onclick = () => {
        modal.style.display = "none";
      };
      modal.querySelector("#rgbd-misto-cancelar").onclick = () => {
        modal.style.display = "none";
      };

      modal.querySelector("#rgbd-misto-confirmar").onclick = () => {
        const rota = CONFIG_MISTO.rotas[parseInt(selRota.value, 10)] || CONFIG_MISTO.rotas[0];
        const tipo = selTipo.value;
        const qtd = Math.max(1, parseInt(inpLugares.value, 10) || 1);
        const precoUnit = obterPrecoFixo(rota, tipo);
        const total = precoUnit * qtd;
        const pagamento = modal.querySelector("#rgbd-misto-pagamento").value;
        const contacto = (modal.querySelector("#rgbd-misto-telefone").value || "").trim();
        const carga = (modal.querySelector("#rgbd-misto-carga").value || "").trim();

        const pedidoMisto = {
          servico: "transporte_misto",
          tipo_veiculo: nomeTipoVeiculo(tipo),
          destino_regiao: rota.destino,
          lugares: qtd,
          preco_unitario_xof: precoUnit,
          preco_xof: total,
          metodo_pagamento: pagamento,
          contacto,
          detalhes_carga: carga,
          criado_em: new Date().toISOString()
        };

        window.__ROTAGB_ULTIMO_PEDIDO_MISTO = pedidoMisto;
        try {
          localStorage.setItem("rotagb_ultimo_pedido_misto", JSON.stringify(pedidoMisto));
        } catch (_) {}

        modal.style.display = "none";
        alert(
          `Reserva de ${nomeTipoVeiculo(tipo)} para ${rota.destino} (${qtd} lugar/bilhete) confirmada — ${total.toLocaleString("pt-PT")} XOF.`
        );
      };
    }

    modal.style.display = "flex";
  }

  function inserirCartaoTransporteMisto() {
    const existente = document.getElementById("rgbd-cartao-transporte-misto");
    if (existente) {
      aplicarVisualCartaoMisto(existente);
      return;
    }

    const candidatos = Array.from(document.querySelectorAll("div, section"));
    const grelhaVoos = candidatos.find((el) => {
      const txt = (el.innerText || "").trim();
      return (
        txt.includes("Voos") &&
        !txt.includes("Alojamento") &&
        !txt.includes("Pedir entregas") &&
        el.children.length >= 3 &&
        el.children.length <= 8
      );
    });

    if (!grelhaVoos) return;

    const modeloCartao = grelhaVoos.children[0];
    if (!modeloCartao) return;

    const cartaoBruto = modeloCartao.cloneNode(true);
    const cartao = cartaoBruto.cloneNode(true);
    cartao.id = "rgbd-cartao-transporte-misto";
    cartao.style.cursor = "pointer";
    cartao.removeAttribute("onclick");

    cartao.querySelectorAll("*").forEach((filho) => {
      filho.removeAttribute("onclick");
    });

    aplicarVisualCartaoMisto(cartao);

    const textos = Array.from(cartao.querySelectorAll("span, p, div, strong, b")).filter(
      (n) => n.children.length === 0 && (n.textContent || "").trim().length > 0
    );
    if (textos.length > 0) {
      textos[textos.length - 1].textContent = "Transp. Misto";
    }

    cartao.addEventListener(
      "click",
      (e) => {
        e.preventDefault();
        e.stopPropagation();
        if (typeof e.stopImmediatePropagation === "function") {
          e.stopImmediatePropagation();
        }
        abrirModalTransporteMisto();
      },
      true
    );

    grelhaVoos.appendChild(cartao);
  }

  inserirCartaoTransporteMisto();
   setInterval(inserirCartaoTransporteMisto, 1500);
})();
/* === MÓDULO PRODUÇÃO: CONVENIÊNCIA · MERCADO ROTA GB (VALIDAÇÃO + SUPABASE + CENTRAL) === */
(function () {
  if (window.__rotaGBConvenienciaMercadoProd_v4) return;
  window.__rotaGBConvenienciaMercadoProd_v4 = true;

  const TAXA_ENTREGA_XOF = 500;
  // Coloque aqui o mesmo número WhatsApp oficial da Central ROTA GB
  const WHATSAPP_CENTRAL_ROTAGB = "245955000000";

  const CATALOGO_CONVENIENCIA = [
    { id: "agua_pack6", nome: "Água Mineral 1,5L (Pack 6)", categoria: "Bebidas", preco: 1800, badge: "Essencial", cor: "#0284c7" },
    { id: "sumo_lata", nome: "Sumos / Refrigerantes (Lata)", categoria: "Bebidas", preco: 500, badge: "Fresco", cor: "#0369a1" },
    { id: "agua_garrafa", nome: "Água Fresca 0,5L", categoria: "Bebidas", preco: 300, badge: "Rápido", cor: "#0ea5e9" },
    { id: "pao_peq_almoco", nome: "Pão + Manteiga / Pequeno-Almoço", categoria: "Padaria & Snacks", preco: 1000, badge: "Manhã", cor: "#d97706" },
    { id: "snacks_bolachas", nome: "Snacks, Bolachas e Doces", categoria: "Padaria & Snacks", preco: 1200, badge: "Popular", cor: "#ea580c" },
    { id: "recarga_movel", nome: "Recarga Móvel / Dados (Orange / Telecel)", categoria: "Recargas", preco: 1000, badge: "Instantâneo", cor: "#7c3aed" },
    { id: "higiene_essenciais", nome: "Artigos de Higiene / Casa", categoria: "Essenciais", preco: 2500, badge: "Casa", cor: "#059669" }
  ];

  const CATEGORIAS = ["Todos", "Bebidas", "Padaria & Snacks", "Recargas", "Essenciais"];

  function formatarXof(valor) {
    return `${(Number(valor) || 0).toLocaleString("pt-PT")} XOF`;
  }

  function gerarCodigoPedido(prefixo) {
    const rand = Math.floor(1000 + Math.random() * 9000);
    return `RGB-${prefixo}-${rand}`;
  }

  function validarTelefoneGB(tel) {
    return (tel || "").replace(/\D/g, "").length >= 7;
  }

  async function registarPedidoConveniencia(payload) {
    try {
      window.dispatchEvent(new CustomEvent("rotagb:novo_pedido", { detail: payload }));
    } catch (_) {}

    const sb = window.supabaseClient || window._supabase || window.sb;
    if (sb && typeof sb.from === "function") {
      try {
        await sb.from("pedidos_servicos").insert([
          {
            codigo_pedido: payload.codigo_pedido,
            servico: payload.servico,
            detalhes: payload,
            valor_xof: payload.preco_xof,
            contacto: payload.contacto,
            estado: "pendente",
            criado_em: payload.criado_em
          }
        ]);
      } catch (err) {
        console.warn("Aviso ao gravar conveniência no Supabase:", err);
      }
    }

    try {
      const hist = JSON.parse(localStorage.getItem("rotagb_meus_pedidos") || "[]");
      hist.unshift(payload);
      localStorage.setItem("rotagb_meus_pedidos", JSON.stringify(hist.slice(0, 20)));
    } catch (_) {}
  }

  function abrirWhatsAppCentral(mensagemTexto) {
    const numeroLimpo = (WHATSAPP_CENTRAL_ROTAGB || "").replace(/\D/g, "");
    if (!numeroLimpo || numeroLimpo === "245955000000") return;
    window.open(`https://wa.me/${numeroLimpo}?text=${encodeURIComponent(mensagemTexto)}`, "_blank", "noopener,noreferrer");
  }

  function abrirModalConveniencia() {
    let modal = document.getElementById("rgbd-modal-conveniencia");
    if (!modal) {
      modal = document.createElement("div");
      modal.id = "rgbd-modal-conveniencia";
      modal.style.cssText =
        "position:fixed;inset:0;background:rgba(15,23,42,0.75);z-index:2147483647;display:flex;align-items:center;justify-content:center;padding:12px;font-family:system-ui,-apple-system,sans-serif;";

      modal.innerHTML = `
        <div id="rgbd-conv-caixa" style="width:100%;max-width:480px;max-height:92vh;overflow-y:auto;background:#ffffff;border-radius:18px;padding:16px;box-shadow:0 24px 48px rgba(0,0,0,0.45);">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;">
            <div>
              <div style="font-size:16px;font-weight:800;color:#0f172a;">Conveniência · Mercado ROTA GB</div>
              <div style="font-size:11px;color:#64748b;">Escolha os produtos na vitrine, monte o carrinho e finalize o pedido</div>
            </div>
            <button id="rgbd-fechar-conv" type="button" style="border:none;background:#f1f5f9;color:#0f172a;width:32px;height:32px;border-radius:10px;font-weight:800;cursor:pointer;">✕</button>
          </div>

          <div id="rgbd-conv-filtros" style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:12px;"></div>
          <div id="rgbd-conv-vitrine" style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:14px;"></div>

          <div style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:14px;padding:12px;margin-bottom:12px;">
            <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:8px;flex-wrap:wrap;">
              <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
                <span style="font-size:12px;font-weight:800;color:#0f172a;">Seu Carrinho de Compras</span>
                <span id="rgbd-conv-badge-total" style="font-size:11px;font-weight:800;color:#0369a1;background:#e0f2fe;padding:2px 8px;border-radius:999px;">0 XOF</span>
              </div>
              <button id="rgbd-conv-limpar-carrinho" type="button" style="border:none;background:transparent;color:#dc2626;font-size:11px;font-weight:700;cursor:pointer;">Limpar</button>
            </div>
            <div id="rgbd-conv-carrinho-lista" style="font-size:12px;color:#334155;"></div>
          </div>

          <div style="margin-bottom:8px;">
            <label style="display:block;font-size:11px;font-weight:700;color:#334155;margin-bottom:4px;">Método de Pagamento</label>
            <select id="rgbd-conv-pagamento" style="width:100%;box-sizing:border-box;padding:9px 10px;border:1px solid #cbd5e1;border-radius:10px;font-size:12px;font-weight:600;background:#ffffff;color:#0f172a;">
              <option value="Mobile Money (Orange / Telecel)">Mobile Money (Orange / Telecel)</option>
              <option value="Dinheiro (Cash na entrega)">Dinheiro (Cash na entrega)</option>
            </select>
          </div>

          <div style="margin-bottom:8px;">
            <input id="rgbd-conv-endereco" type="text" required placeholder="Bairro / ponto de entrega em Bissau (obrigatório)..." style="width:100%;box-sizing:border-box;padding:9px 10px;border:1px solid #cbd5e1;border-radius:10px;font-size:12px;" />
          </div>

          <div style="margin-bottom:8px;">
            <input id="rgbd-conv-telefone" type="tel" required placeholder="Número de contacto obrigatório (+245...)" style="width:100%;box-sizing:border-box;padding:9px 10px;border:1px solid #cbd5e1;border-radius:10px;font-size:12px;" />
          </div>

          <div style="margin-bottom:10px;">
            <input id="rgbd-conv-notas" type="text" placeholder="Observações (ex.: número para recarga, preferência de sabor)..." style="width:100%;box-sizing:border-box;padding:9px 10px;border:1px solid #cbd5e1;border-radius:10px;font-size:12px;" />
          </div>

          <div id="rgbd-conv-erro" style="display:none;padding:8px 10px;border-radius:8px;background:#fef2f2;border:1px solid #fecaca;color:#b91c1c;font-size:11px;font-weight:700;margin-bottom:10px;"></div>

          <div id="rgbd-conv-resumo" style="padding:10px 12px;border-radius:12px;background:#eff6ff;border:1px solid #bfdbfe;color:#1e3a8a;font-size:12px;font-weight:800;margin-bottom:12px;">
            Carrinho vazio · Selecione produtos acima para comprar
          </div>

          <button id="rgbd-conv-confirmar" type="button" style="width:100%;border:none;border-radius:12px;padding:12px 16px;background:linear-gradient(135deg,#059669 0%,#047857 100%);color:#ffffff;font-size:13px;font-weight:800;cursor:pointer;margin-bottom:8px;">
            Finalizar Compra
          </button>
          <button id="rgbd-conv-continuar" type="button" style="width:100%;border:1px solid #cbd5e1;border-radius:12px;padding:10px 14px;background:#ffffff;color:#0f172a;font-size:12px;font-weight:700;cursor:pointer;">
            Continuar a Ver Produtos
          </button>
        </div>
      `;

      document.body.appendChild(modal);

      let categoriaAtiva = "Todos";
      const carrinho = {};

      const caixaEl = modal.querySelector("#rgbd-conv-caixa");
      const filtrosEl = modal.querySelector("#rgbd-conv-filtros");
      const vitrineEl = modal.querySelector("#rgbd-conv-vitrine");
      const badgeTotalEl = modal.querySelector("#rgbd-conv-badge-total");
      const carrinhoEl = modal.querySelector("#rgbd-conv-carrinho-lista");
      const resumoEl = modal.querySelector("#rgbd-conv-resumo");
      const erroEl = modal.querySelector("#rgbd-conv-erro");

      function alterarQuantidade(id, delta) {
        const proximo = (carrinho[id] || 0) + delta;
        if (proximo <= 0) delete carrinho[id];
        else carrinho[id] = proximo;
        renderizarTudo();
      }

      function renderizarFiltros() {
        filtrosEl.innerHTML = "";
        CATEGORIAS.forEach((cat) => {
          const ativa = cat === categoriaAtiva;
          const btn = document.createElement("button");
          btn.type = "button";
          btn.textContent = cat;
          btn.style.cssText = ativa
            ? "border:none;background:#0f172a;color:#ffffff;padding:6px 11px;border-radius:999px;font-size:11px;font-weight:700;cursor:pointer;"
            : "border:1px solid #cbd5e1;background:#ffffff;color:#334155;padding:6px 11px;border-radius:999px;font-size:11px;font-weight:600;cursor:pointer;";
          btn.onclick = () => {
            categoriaAtiva = cat;
            renderizarTudo();
          };
          filtrosEl.appendChild(btn);
        });
      }

      function renderizarVitrine() {
        vitrineEl.innerHTML = "";
        const itens =
          categoriaAtiva === "Todos"
            ? CATALOGO_CONVENIENCIA
            : CATALOGO_CONVENIENCIA.filter((p) => p.categoria === categoriaAtiva);

        itens.forEach((item) => {
          const qtdNoCarrinho = carrinho[item.id] || 0;
          const card = document.createElement("div");
          card.style.cssText =
            "border:1px solid #e2e8f0;border-radius:12px;padding:10px;background:#ffffff;display:flex;flex-direction:column;justify-content:space-between;gap:8px;";

          card.innerHTML = `
            <div>
              <div style="display:flex;justify-content:space-between;align-items:center;gap:4px;margin-bottom:4px;">
                <span style="font-size:10px;font-weight:800;color:${item.cor};background:#f1f5f9;padding:2px 7px;border-radius:6px;">${item.badge}</span>
                <span style="font-size:10px;color:#64748b;">${item.categoria}</span>
              </div>
              <div style="font-size:12px;font-weight:800;color:#0f172a;line-height:1.25;margin-bottom:4px;">${item.nome}</div>
              <div style="font-size:12px;font-weight:800;color:#0369a1;">${formatarXof(item.preco)}</div>
            </div>
          `;

          const acoes = document.createElement("div");
          acoes.style.cssText = "display:flex;align-items:center;justify-content:space-between;gap:6px;";

          if (qtdNoCarrinho === 0) {
            const btnAdd = document.createElement("button");
            btnAdd.type = "button";
            btnAdd.textContent = "+ Adicionar";
            btnAdd.style.cssText =
              "width:100%;border:none;border-radius:8px;padding:7px 8px;background:#0284c7;color:#ffffff;font-size:11px;font-weight:800;cursor:pointer;";
            btnAdd.onclick = () => alterarQuantidade(item.id, 1);
            acoes.appendChild(btnAdd);
          } else {
            const btnMenos = document.createElement("button");
            btnMenos.type = "button";
            btnMenos.textContent = "−";
            btnMenos.style.cssText =
              "width:28px;height:28px;border:1px solid #cbd5e1;border-radius:8px;background:#f8fafc;color:#0f172a;font-size:14px;font-weight:800;cursor:pointer;";
            btnMenos.onclick = () => alterarQuantidade(item.id, -1);

            const spanQtd = document.createElement("span");
            spanQtd.textContent = String(qtdNoCarrinho);
            spanQtd.style.cssText = "font-size:12px;font-weight:800;color:#0f172a;";

            const btnMais = document.createElement("button");
            btnMais.type = "button";
            btnMais.textContent = "+";
            btnMais.style.cssText =
              "width:28px;height:28px;border:none;border-radius:8px;background:#059669;color:#ffffff;font-size:14px;font-weight:800;cursor:pointer;";
            btnMais.onclick = () => alterarQuantidade(item.id, 1);

            acoes.appendChild(btnMenos);
            acoes.appendChild(spanQtd);
            acoes.appendChild(btnMais);
          }

          card.appendChild(acoes);
          vitrineEl.appendChild(card);
        });
      }

      function renderizarCarrinhoEResumo() {
        const ids = Object.keys(carrinho);
        if (ids.length === 0) {
          badgeTotalEl.textContent = "0 XOF";
          carrinhoEl.innerHTML =
            '<div style="color:#64748b;font-size:11px;">Nenhum item adicionado ainda. Clique em <strong>+ Adicionar</strong> num produto acima.</div>';
          resumoEl.textContent = "Carrinho vazio · Selecione produtos na vitrine para comprar";
          return;
        }

        let subtotal = 0;
        let totalItens = 0;
        carrinhoEl.innerHTML = "";

        ids.forEach((id) => {
          const prod = CATALOGO_CONVENIENCIA.find((p) => p.id === id);
          const qtd = carrinho[id];
          if (!prod || !qtd) return;
          const linhaTotal = prod.preco * qtd;
          subtotal += linhaTotal;
          totalItens += qtd;

          const linha = document.createElement("div");
          linha.style.cssText =
            "display:flex;justify-content:space-between;align-items:center;padding:5px 0;border-bottom:1px dashed #e2e8f0;gap:8px;";
          linha.innerHTML = `
            <span style="font-size:11px;font-weight:700;color:#0f172a;">${qtd}× ${prod.nome}</span>
            <span style="font-size:11px;font-weight:800;color:#0f172a;white-space:nowrap;">${formatarXof(linhaTotal)}</span>
          `;
          carrinhoEl.appendChild(linha);
        });

        const totalGeral = subtotal + TAXA_ENTREGA_XOF;
        badgeTotalEl.textContent = `Total: ${formatarXof(totalGeral)}`;
        resumoEl.textContent = `Itens (${totalItens}): ${formatarXof(subtotal)} + Entrega (${formatarXof(TAXA_ENTREGA_XOF)}) · Total: ${formatarXof(totalGeral)}`;
      }

      function renderizarTudo() {
        renderizarFiltros();
        renderizarVitrine();
        renderizarCarrinhoEResumo();
      }

      modal.querySelector("#rgbd-conv-limpar-carrinho").onclick = () => {
        Object.keys(carrinho).forEach((k) => delete carrinho[k]);
        renderizarTudo();
      };
      modal.querySelector("#rgbd-fechar-conv").onclick = () => (modal.style.display = "none");
      modal.querySelector("#rgbd-conv-continuar").onclick = () => {
        if (caixaEl) caixaEl.scrollTo({ top: 0, behavior: "smooth" });
      };

      modal.querySelector("#rgbd-conv-confirmar").onclick = async () => {
        const ids = Object.keys(carrinho);
        const pagamento = modal.querySelector("#rgbd-conv-pagamento").value;
        const endereco = (modal.querySelector("#rgbd-conv-endereco").value || "").trim();
        const contacto = (modal.querySelector("#rgbd-conv-telefone").value || "").trim();
        const notas = (modal.querySelector("#rgbd-conv-notas").value || "").trim();

        if (ids.length === 0) {
          erroEl.textContent = "Adicione pelo menos um produto ao carrinho antes de finalizar.";
          erroEl.style.display = "block";
          return;
        }
        if (endereco.length < 3) {
          erroEl.textContent = "Indique o bairro ou ponto de entrega em Bissau.";
          erroEl.style.display = "block";
          return;
        }
        if (!validarTelefoneGB(contacto)) {
          erroEl.textContent = "Insira um número de contacto válido (+245...) para entrega.";
          erroEl.style.display = "block";
          return;
        }
        erroEl.style.display = "none";

        const itensComprados = ids
          .map((id) => {
            const prod = CATALOGO_CONVENIENCIA.find((p) => p.id === id);
            const qtd = carrinho[id];
            if (!prod || !qtd) return null;
            return {
              id: prod.id,
              nome: prod.nome,
              preco_unitario_xof: prod.preco,
              quantidade: qtd,
              subtotal_xof: prod.preco * qtd
            };
          })
          .filter(Boolean);

        const subtotal = itensComprados.reduce((acc, i) => acc + i.subtotal_xof, 0);
        const total = subtotal + TAXA_ENTREGA_XOF;
        const codigo = gerarCodigoPedido("CONV");

        const pedidoMercado = {
          codigo_pedido: codigo,
          servico: "conveniencia_mercado",
          itens: itensComprados,
          subtotal_xof: subtotal,
          taxa_entrega_xof: TAXA_ENTREGA_XOF,
          preco_xof: total,
          metodo_pagamento: pagamento,
          endereco_entrega: endereco,
          contacto,
          notas,
          criado_em: new Date().toISOString()
        };

        await registarPedidoConveniencia(pedidoMercado);

        const listaTexto = itensComprados.map((i) => `- ${i.quantidade}x ${i.nome} (${formatarXof(i.subtotal_xof)})`).join("\n");
        const msgCentral =
          `*ROTA GB · NOVO PEDIDO CONVENIÊNCIA*\n` +
          `Código: ${codigo}\n` +
          `Itens:\n${listaTexto}\n` +
          `Entrega: ${formatarXof(TAXA_ENTREGA_XOF)}\n` +
          `Total: ${formatarXof(total)}\n` +
          `Pagamento: ${pagamento}\n` +
          `Local: ${endereco}\n` +
          `Contacto: ${contacto}` +
          (notas ? `\nNotas: ${notas}` : "");

        Object.keys(carrinho).forEach((k) => delete carrinho[k]);
        renderizarTudo();
        modal.style.display = "none";
        alert(`Pedido ${codigo} confirmado!\nTotal: ${formatarXof(total)}\nEntrega em: ${endereco}`);
        abrirWhatsAppCentral(msgCentral);
      };

      renderizarTudo();
    }

    modal.style.display = "flex";
  }

  const timerConv = setInterval(() => {
    const candidatos = Array.from(document.querySelectorAll("div, button, a, section"));
    for (const el of candidatos) {
      const txt = (el.innerText || "").trim();
      if (txt === "Conveniência" && el.offsetParent !== null) {
        const cartao = el.closest("div[class], button, a") || el;
        if (cartao.dataset.convMercadoLigado === "1") {
          clearInterval(timerConv);
          return;
        }
        cartao.dataset.convMercadoLigado = "1";
        cartao.style.cursor = "pointer";
        cartao.addEventListener(
          "click",
          (e) => {
            e.preventDefault();
            e.stopPropagation();
            if (typeof e.stopImmediatePropagation === "function") e.stopImmediatePropagation();
            abrirModalConveniencia();
          },
          true
        );
        clearInterval(timerConv);
        return;
      }
    }
  }, 800);
})();
/* === AJUSTE VISUAL: UNIFORMIZAR CARTÃO TRANSP. MISTO (MANTÉM A MESMA FOTO) === */
(function () {
  if (window.__rotaGBUniformizarMisto_v1) return;
  window.__rotaGBUniformizarMisto_v1 = true;

  function uniformizarCartaoMisto() {
    const cartaoMisto = document.getElementById("rgbd-cartao-transporte-misto");
    if (!cartaoMisto || cartaoMisto.dataset.uniformizado === "1") return;

    // Encontra o cartão "Voos" na mesma grelha para copiar exatamente as medidas e letra
    const grelha = cartaoMisto.parentElement;
    if (!grelha) return;

    const cartaoRef = Array.from(grelha.children).find(
      (c) => c !== cartaoMisto && (c.innerText || "").includes("Voos")
    );
    if (!cartaoRef) return;

    const imgRef = cartaoRef.querySelector("img");
    const imgMisto = cartaoMisto.querySelector("img");
    if (imgRef && imgMisto) {
      const stImg = window.getComputedStyle(imgRef);
      imgMisto.style.width = stImg.width;
      imgMisto.style.height = stImg.height;
      imgMisto.style.borderRadius = stImg.borderRadius;
      imgMisto.style.objectFit = "cover";
      imgMisto.style.margin = stImg.margin;
    }

    const txtRef = Array.from(cartaoRef.querySelectorAll("span, p, div, strong, b")).find(
      (n) => n.children.length === 0 && (n.textContent || "").trim() === "Voos"
    );
    const txtMisto = Array.from(cartaoMisto.querySelectorAll("span, p, div, strong, b")).find(
      (n) => n.children.length === 0 && (n.textContent || "").trim().includes("Transp. Misto")
    );

    if (txtRef && txtMisto) {
      const stTxt = window.getComputedStyle(txtRef);
      txtMisto.style.fontSize = stTxt.fontSize;
      txtMisto.style.fontWeight = stTxt.fontWeight;
      txtMisto.style.fontFamily = stTxt.fontFamily;
      txtMisto.style.color = stTxt.color;
    }

    cartaoMisto.dataset.uniformizado = "1";
  }

  uniformizarCartaoMisto();
  setInterval(uniformizarCartaoMisto, 1000);
})();
/* === CORREÇÃO DE IMAGEM PARTIDA NAS FARMÁCIAS (ROTA GB) === */
(function () {
  if (window.__rotaGBFixFarmaciasImg_v1) return;
  window.__rotaGBFixFarmaciasImg_v1 = true;

  // Usa uma imagem já carregada com sucesso noutro cartão de farmácia como apoio seguro
  function obterImagemFallback() {
    const imgsValidas = Array.from(document.querySelectorAll("img")).filter(
      (img) => img.complete && img.naturalWidth > 50 && !img.dataset.usouFallback
    );
    return imgsValidas.length ? imgsValidas[0].src : "";
  }

  function repararImagensFarmacias() {
    const fallbackSrc = obterImagemFallback();
    if (!fallbackSrc) return;

    const imagens = document.querySelectorAll("img");
    imagens.forEach((img) => {
      const textoProximo = (img.parentElement ? img.parentElement.innerText : "").toLowerCase();
      const pareceFarmacia =
        textoProximo.includes("farmácia") ||
        textoProximo.includes("farmacia") ||
        textoProximo.includes("urgência 24h");

      if (!pareceFarmacia) return;

      const aplicarFallback = () => {
        if (img.dataset.corrigidoFarmacia === "1") return;
        img.dataset.corrigidoFarmacia = "1";
        img.dataset.usouFallback = "1";
        img.src = fallbackSrc;
        img.style.objectFit = "cover";
      };

      if (img.complete && img.naturalWidth === 0) {
        aplicarFallback();
      } else if (!img.dataset.listenerErro) {
        img.dataset.listenerErro = "1";
        img.addEventListener("error", aplicarFallback, { once: true });
      }
    });
  }

  repararImagensFarmacias();
  setInterval(repararImagensFarmacias, 1000);
})();
/* === DADOS CENTRALIZADOS: 8 FARMÁCIAS PRINCIPAIS EM BISSAU (ROTA GB) === */
const IMAGEM_FARMACIA_PADRAO =
  "https://images.unsplash.com/photo-1587854692152-cbe660dbde88?auto=format&fit=crop&w=900&q=80";

const FARMACIAS_BISSAU = [
  {
    id: "farmacia-mocambique",
    nome: "Farmácia Moçambique",
    horario: "Seg–Sex: 08h–21h · Sáb: 08h–14h",
    zona: "Rua Moçambique × Angola, Bissau",
    destaque: "Referência em Bissau · Teste de paludismo na hora",
    telefone: "+245 955 131 313",
    imagem:
      "https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?auto=format&fit=crop&w=900&q=80",
    fallback: IMAGEM_FARMACIA_PADRAO,
  },
  {
    id: "farmacia-municipal",
    nome: "Farmácia Municipal",
    horario: "Seg–Sex: 08h–19h · Sáb: 08h–13h",
    zona: "Av. Pansau Na Isna, Bissau",
    destaque: "Próxima ao eixo hospitalar de Bissau",
    telefone: "+245 955 850 085",
    imagem:
      "https://images.unsplash.com/photo-1576602976047-174e57a47881?auto=format&fit=crop&w=900&q=80",
    fallback: IMAGEM_FARMACIA_PADRAO,
  },
  {
    id: "farmacia-portuguesa",
    nome: "Farmácia Portuguesa",
    horario: "Seg–Sáb: 08h–20h",
    zona: "Av. Amílcar Cabral / Rua Justino Lopes",
    destaque: "Medicamentos & cuidados diários",
    telefone: "+245 955 942 994",
    imagem:
      "https://images.unsplash.com/photo-1631549916768-4119b2e5f926?auto=format&fit=crop&w=900&q=80",
    fallback: IMAGEM_FARMACIA_PADRAO,
  },
  {
    id: "farmacia-nur-din",
    nome: "Farmácia Nur-Din",
    horario: "Seg–Sex: 08h–21h · Sáb: 08h–13h",
    zona: "Praça / Rotunda de Amura, Bissau",
    destaque: "Zona central com acesso rápido",
    telefone: "+245 955 924 145",
    imagem:
      "https://images.unsplash.com/photo-1550572017-edd951aa8f72?auto=format&fit=crop&w=900&q=80",
    fallback: IMAGEM_FARMACIA_PADRAO,
  },
  {
    id: "farmacias-de-caracol",
    nome: "Farmácias de Caracol",
    horario: "Todos os dias: 08h–23h",
    zona: "Rotunda de Caracol, Bissau",
    destaque: "Horário alargado até às 23h",
    telefone: "+245 956 330 015",
    imagem:
      "https://images.unsplash.com/photo-1607619056574-7b8d3ee536b2?auto=format&fit=crop&w=900&q=80",
    fallback: IMAGEM_FARMACIA_PADRAO,
  },
  {
    id: "farmacia-central-24h",
    nome: "Farmácia Central Bissau — Urgência 24h",
    horario: "24 Horas",
    zona: "Centro da Cidade, Bissau",
    destaque: "Urgências & medicamentos essenciais",
    telefone: "+245 955 555 112",
    imagem:
      "https://images.unsplash.com/photo-1587854692152-cbe660dbde88?auto=format&fit=crop&w=900&q=80",
    fallback: IMAGEM_FARMACIA_PADRAO,
  },
  {
    id: "farmacia-bandim",
    nome: "Farmácia do Bandim",
    horario: "Seg–Sáb: 08h–20h",
    zona: "Zona de Bandim, Bissau",
    destaque: "Acesso rápido para a zona sul e mercados",
    telefone: "+245 966 663 128",
    imagem:
      "https://images.unsplash.com/photo-1579154204601-01588f351e67?auto=format&fit=crop&w=900&q=80",
    fallback: IMAGEM_FARMACIA_PADRAO,
  },
  {
    id: "farmacia-antar-guia",
    nome: "Farmácia Antula / Guia",
    horario: "Seg–Sáb: 08h–20h",
    zona: "Eixo de Antula, Bissau",
    destaque: "Apoio diário a famílias e bairros periféricos",
    telefone: "+245 955 410 220",
    imagem:
      "https://images.unsplash.com/photo-1563453392212-326f5e854473?auto=format&fit=crop&w=900&q=80",
    fallback: IMAGEM_FARMACIA_PADRAO,
  },
];
/* === RENDERIZAÇÃO BLINDADA DOS CARTÕES DE FARMÁCIAS === */
function criarElementoImagemFarmacia(farmacia) {
  const img = document.createElement("img");
  img.alt = farmacia.nome;
  img.loading = "lazy";
  img.decoding = "async";
  img.style.width = "100%";
  img.style.height = "150px";
  img.style.objectFit = "cover";
  img.style.borderRadius = "12px";
  img.style.display = "block";
  img.style.backgroundColor = "#eef2f6";

  let tentativasFallback = 0;

  img.onerror = function () {
    tentativasFallback += 1;
    if (tentativasFallback === 1 && farmacia.fallback && img.src !== farmacia.fallback) {
      img.src = farmacia.fallback;
    } else if (tentativasFallback === 2 && img.src !== IMAGEM_FARMACIA_PADRAO) {
      img.src = IMAGEM_FARMACIA_PADRAO;
    } else {
      // Último recurso visual: mantém bloco limpo sem ícone [?] partido
      img.style.display = "none";
    }
  };

  img.src = farmacia.imagem || IMAGEM_FARMACIA_PADRAO;
  return img;
}
/* === ROTA GB · VOOS ESTILO BOOKING (FINAL COM SUPABASE DIRETO + EMAIL + QR + PDF) === */
(function () {
  if (window.__rotaGBVoosBookingFinal) return;
  window.__rotaGBVoosBookingFinal = true;

  const SUPABASE_URL_FIXO =
    window.SUPABASE_URL ||
    window.supabaseUrl ||
    "https://ymuldaviwfbcvocfknaw.supabase.co";

  const SUPABASE_KEY_FIXO =
    window.SUPABASE_ANON_KEY ||
    window.supabaseAnonKey ||
    window.SUPABASE_KEY ||
    window.SUPABASE_PUBLISHABLE_KEY ||
    "sb_publishable_1UyOPoQPhgdMWZ4lN6fxgQ_eKNQCop3";

  const AEROPORTOS = [
    { codigo: "OXB", nome: "OXB · Bissau — Osvaldo Vieira" },
    { codigo: "LIS", nome: "LIS · Lisboa — Humberto Delgado" },
    { codigo: "OPO", nome: "OPO · Porto — Sá Carneiro" },
    { codigo: "CMN", nome: "CMN · Casablanca — Mohammed V" },
    { codigo: "DSS", nome: "DSS · Dakar — Blaise Diagne" },
    { codigo: "LFW", nome: "LFW · Lomé — Gnassingbé" },
    { codigo: "ORY", nome: "ORY · Paris — Orly / CDG" },
    { codigo: "MAD", nome: "MAD · Madrid — Barajas" },
  ];

  const TARIFAS_PADRAO = [
    { companhia: "Royal Air Maroc", numero_voo: "AT 578", partida: "04:20", chegada: "13:15", duracao: "7h 55m", escala: "1 escala", bagagem: "2× 23kg", preco_base_xof: 230000 },
    { companhia: "EuroAtlantic Airways", numero_voo: "YU 308", partida: "22:30", chegada: "04:05+1", duracao: "4h 35m", escala: "Direto", bagagem: "1× 23kg", preco_base_xof: 245000 },
    { companhia: "TAP Air Portugal", numero_voo: "TP 1492", partida: "23:45", chegada: "05:10+1", duracao: "4h 25m", escala: "Direto", bagagem: "1× 23kg", preco_base_xof: 265000 },
  ];

  window.imprimirBilheteRotaGB = function () {
    const styleId = "rgb-print-bilhete-qr";
    if (!document.getElementById(styleId)) {
      const style = document.createElement("style");
      style.id = styleId;
      style.textContent = `
        @media print {
          body * { visibility: hidden !important; }
          #rgb-b-ticket, #rgb-b-ticket * {
            visibility: visible !important;
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
          }
          #rgb-b-ticket {
            display: block !important;
            position: fixed !important;
            left: 50% !important;
            top: 16px !important;
            transform: translateX(-50%) !important;
            width: 100% !important;
            max-width: 440px !important;
            margin: 0 !important;
          }
          .rgb-no-print { display: none !important; }
        }
      `;
      document.head.appendChild(style);
    }
    window.print();
  };

  function carregarScriptSupabase() {
    return new Promise((resolve) => {
      const jaTem = () => {
        const lib = window.supabase || window.Supabase;
        return Boolean(lib && typeof lib.createClient === "function");
      };
      if (jaTem()) return resolve(true);

      const existente = document.querySelector('script[data-rgb-supabase-sdk="1"]');
      if (existente) {
        existente.addEventListener("load", () => resolve(jaTem()));
        existente.addEventListener("error", () => resolve(false));
        return;
      }

      const s = document.createElement("script");
      s.src = "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2";
      s.async = true;
      s.dataset.rgbSupabaseSdk = "1";
      s.onload = () => resolve(jaTem());
      s.onerror = () => resolve(false);
      document.head.appendChild(s);
    });
  }

  async function obterSupabase() {
    const candidatos = [
      window.supabaseClient,
      window.sb,
      window.supabaseInstance,
      window.db,
      window.__rgbSupabaseClient,
    ];
    for (const c of candidatos) {
      if (c && typeof c.from === "function") return c;
    }

    await carregarScriptSupabase();

    const lib = window.supabase || window.Supabase;
    if (lib && typeof lib.createClient === "function" && SUPABASE_URL_FIXO && SUPABASE_KEY_FIXO) {
      window.__rgbSupabaseClient = lib.createClient(SUPABASE_URL_FIXO, SUPABASE_KEY_FIXO);
      return window.__rgbSupabaseClient;
    }
    return null;
  }

  function numeroSeguro(val, fallback) {
    const n = Number(val);
    return Number.isFinite(n) && n > 0 ? n : fallback;
  }

  function arredondarXOF(v) {
    return Math.round(numeroSeguro(v, 230000) / 500) * 500;
  }

  function moedaXOF(v) {
    return arredondarXOF(v).toLocaleString("pt-PT") + " XOF";
  }

  function etiquetaK(v) {
    return Math.round(arredondarXOF(v) / 1000) + "k";
  }

  function fatorData(iso) {
    if (!iso) return 1.0;
    const d = new Date(iso + "T12:00:00");
    if (isNaN(d.getTime())) return 1.0;
    const sem = [1.14, 0.91, 0.86, 0.93, 1.03, 1.19, 1.16][d.getDay()] || 1.0;
    const osc = ((d.getDate() % 5) - 2) * 0.03;
    const f = sem + osc;
    return Number.isFinite(f) && f > 0.5 ? Math.max(0.80, f) : 1.0;
  }

  function somarDias(iso, delta) {
    const d = iso ? new Date(iso + "T12:00:00") : new Date();
    if (isNaN(d.getTime())) {
      const agora = new Date();
      agora.setDate(agora.getDate() + delta);
      return agora.toISOString().split("T")[0];
    }
    d.setDate(d.getDate() + delta);
    return d.toISOString().split("T")[0];
  }

  function labelDia(iso) {
    const d = new Date(iso + "T12:00:00");
    if (isNaN(d.getTime())) return "Data";
    const dias = ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"];
    const meses = ["Jan", "Fev", "Mar", "Abr", "Mai", "Jun", "Jul", "Ago", "Set", "Out", "Nov", "Dez"];
    return `${dias[d.getDay()]}, ${d.getDate()} ${meses[d.getMonth()]}`;
  }

  async function buscarTarifas(orig, dest) {
    try {
      const query = `tarifas_voos?select=*&ativo=eq.true&or=(and(origem.eq.${encodeURIComponent(orig)},destino.eq.${encodeURIComponent(dest)}),and(origem.eq.${encodeURIComponent(dest)},destino.eq.${encodeURIComponent(orig)}))`;
      const resp = await fetch(`${SUPABASE_URL_FIXO}/rest/v1/${query}`, {
        headers: {
          apikey: SUPABASE_KEY_FIXO,
          Authorization: `Bearer ${SUPABASE_KEY_FIXO}`,
        },
      });
      const data = await resp.json().catch(() => null);
      if (!resp.ok || !Array.isArray(data) || data.length === 0) {
        return TARIFAS_PADRAO;
      }
      const validas = data
        .map((row) => ({
          companhia: row.companhia || "Companhia Aérea",
          numero_voo: row.numero_voo || "VO 100",
          partida: row.partida || "04:20",
          chegada: row.chegada || "13:15",
          duracao: row.duracao || "7h 30m",
          escala: row.escala || "1 escala",
          bagagem: row.bagagem || "1× 23kg",
          preco_base_xof: numeroSeguro(row.preco_base_xof, 235000),
        }))
        .sort((a, b) => a.preco_base_xof - b.preco_base_xof);

      return validas.length > 0 ? validas : TARIFAS_PADRAO;
    } catch (_) {
      return TARIFAS_PADRAO;
    }
  }

  function iniciarModalVoos() {
    const btnPagar = Array.from(document.querySelectorAll("button")).find((b) =>
      (b.textContent || "").includes("Confirmar & Pagar Bilhete")
    );
    if (!btnPagar) return;

    const form = btnPagar.closest("form") || btnPagar.parentElement;
    if (!form) return;

    Array.from(form.querySelectorAll("div, label")).forEach((el) => {
      if (el.closest("#rgb-voos-booking")) return;
      const t = (el.innerText || "").trim();
      if ((t.startsWith("Escolher destino da viagem") || (t.includes("Aeroporto Osvaldo Vieira") && t.includes("1500 XOF"))) && t.length < 220) {
        el.style.display = "none";
      }
    });

    if (document.getElementById("rgb-voos-booking")) return;

    Array.from(form.children).forEach((filho) => {
      const txt = filho.innerText || "";
      const temPagamento = txt.includes("Método de Pagamento") || txt.includes("Confirmar & Pagar Bilhete") || txt.includes("Cancelar");
      if (!temPagamento) {
        filho.style.display = "none";
      }
    });

    const hojeISO = somarDias(null, 3);
    const voltaISO = somarDias(null, 10);
    let vooAtivo = null;
    let tarifasAtuais = [];

    const box = document.createElement("div");
    box.id = "rgb-voos-booking";
    box.style.cssText =
      "width:100%;max-width:100%;box-sizing:border-box;overflow:hidden;background:#ffffff;border:2px solid #0284c7;box-shadow:0 0 0 3px rgba(245,158,11,0.22);border-radius:16px;padding:12px;margin:10px 0;";

    box.innerHTML = `
      <style>
        #rgb-voos-booking, #rgb-voos-booking * { box-sizing: border-box; }
        #rgb-voos-booking input[type="date"],
        #rgb-voos-booking select,
        #rgb-voos-booking input[type="text"],
        #rgb-voos-booking input[type="email"],
        #rgb-voos-booking input[type="tel"] {
          width: 100%;
          min-width: 0;
          max-width: 100%;
        }
      </style>

      <div style="background:linear-gradient(90deg,#0c4a6e,#0284c7);color:#fff;border-radius:12px;padding:11px 13px;margin-bottom:12px;display:flex;justify-content:space-between;align-items:center;gap:8px;">
        <div style="min-width:0;">
          <div style="font-size:10px;letter-spacing:0.6px;font-weight:700;color:#fde68a;">ROTA GB · VOOS &amp; BILHETES</div>
          <div style="font-size:15px;font-weight:800;">Pesquisa de Voos</div>
        </div>
        <span style="flex-shrink:0;background:rgba(255,255,255,0.16);border:1px solid rgba(255,255,255,0.35);color:#fff;font-size:10px;font-weight:700;padding:4px 8px;border-radius:999px;">XOF · REAL</span>
      </div>

      <div style="display:flex;flex-wrap:wrap;gap:10px;align-items:center;font-size:12px;font-weight:700;color:#1e293b;margin-bottom:10px;">
        <label style="display:inline-flex;align-items:center;gap:5px;cursor:pointer;">
          <input type="radio" name="rgb-b-modo" id="rgb-b-iv" checked /> Ida e volta
        </label>
        <label style="display:inline-flex;align-items:center;gap:5px;cursor:pointer;">
          <input type="radio" name="rgb-b-modo" id="rgb-b-si" /> Só ida
        </label>
        <label style="display:inline-flex;align-items:center;gap:5px;cursor:pointer;">
          <input type="checkbox" id="rgb-b-direto" /> Apenas diretos
        </label>
      </div>

      <div style="width:100%;min-width:0;background:#f8fafc;border:2px solid #f59e0b;border-radius:12px;padding:8px;display:flex;flex-direction:column;gap:8px;margin-bottom:12px;">
        <div style="min-width:0;background:#fff;border:1px solid #cbd5e1;border-radius:9px;padding:7px 9px;">
          <div style="font-size:10px;font-weight:700;color:#64748b;">ORIGEM</div>
          <select id="rgb-b-orig" style="border:none;background:transparent;font-size:12px;font-weight:700;color:#0f172a;padding-top:2px;outline:none;">
            ${AEROPORTOS.map((a) => `<option value="${a.codigo}" ${a.codigo === "OXB" ? "selected" : ""}>${a.nome}</option>`).join("")}
          </select>
        </div>

        <button type="button" id="rgb-b-inv" style="align-self:center;padding:4px 12px;border-radius:999px;border:1px solid #0284c7;background:#e0f2fe;color:#0369a1;font-size:11px;font-weight:800;cursor:pointer;">⇄ Trocar origem e destino</button>

        <div style="min-width:0;background:#fff;border:1.5px solid #0284c7;border-radius:9px;padding:7px 9px;">
          <div style="font-size:10px;font-weight:700;color:#0369a1;">DESTINO *</div>
          <select id="rgb-b-dest" style="border:none;background:transparent;font-size:12px;font-weight:700;color:#0f172a;padding-top:2px;outline:none;">
            <option value="" selected>Escolher destino...</option>
            ${AEROPORTOS.map((a) => `<option value="${a.codigo}">${a.nome}</option>`).join("")}
          </select>
        </div>

        <div id="rgb-b-grid-datas" style="display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:6px;width:100%;">
          <div style="min-width:0;background:#fff;border:1px solid #cbd5e1;border-radius:9px;padding:7px 8px;">
            <div style="font-size:10px;font-weight:700;color:#64748b;">PARTIDA</div>
            <input type="date" id="rgb-b-ida" value="${hojeISO}" style="border:none;background:transparent;font-size:11.5px;font-weight:700;color:#0f172a;padding-top:2px;outline:none;" />
          </div>
          <div id="rgb-b-box-volta" style="min-width:0;background:#fff;border:1px solid #cbd5e1;border-radius:9px;padding:7px 8px;">
            <div style="font-size:10px;font-weight:700;color:#64748b;">REGRESSO</div>
            <input type="date" id="rgb-b-volta" value="${voltaISO}" style="border:none;background:transparent;font-size:11.5px;font-weight:700;color:#0f172a;padding-top:2px;outline:none;" />
          </div>
        </div>

        <div style="display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:6px;width:100%;">
          <div style="min-width:0;background:#fff;border:1px solid #cbd5e1;border-radius:9px;padding:7px 8px;">
            <div style="font-size:10px;font-weight:700;color:#64748b;">PASSAGEIROS</div>
            <select id="rgb-b-pax" style="border:none;background:transparent;font-size:11.5px;font-weight:700;color:#0f172a;padding-top:2px;outline:none;">
              <option value="1">1 adulto</option>
              <option value="2">2 adultos</option>
              <option value="3">3 passageiros</option>
              <option value="4">4 passageiros</option>
            </select>
          </div>
          <div style="min-width:0;background:#fff;border:1px solid #cbd5e1;border-radius:9px;padding:7px 8px;">
            <div style="font-size:10px;font-weight:700;color:#64748b;">CLASSE</div>
            <select id="rgb-b-cls" style="border:none;background:transparent;font-size:11.5px;font-weight:700;color:#0f172a;padding-top:2px;outline:none;">
              <option value="1">Económica</option>
              <option value="1.65">Executiva</option>
            </select>
          </div>
        </div>
      </div>

      <div id="rgb-b-dias"></div>
      <div id="rgb-b-res" style="margin-top:10px;display:flex;flex-direction:column;gap:10px;">
        <div style="padding:12px;background:#f0f9ff;border:1px solid #bae6fd;border-radius:12px;color:#0369a1;font-size:12px;text-align:center;">
          Selecione o <strong>destino</strong> para comparar preços por data e escolher o voo antes dos dados do passageiro.
        </div>
      </div>

      <div id="rgb-b-sel" style="display:none;margin-top:10px;padding:10px 12px;border-radius:10px;background:#f0fdf4;border:1.5px solid #22c55e;color:#166534;font-size:12px;"></div>

      <div id="rgb-b-pax-box" style="margin-top:12px;padding:12px;border-radius:12px;background:#ffffff;border:1.5px solid #0284c7;">
        <div style="font-weight:800;font-size:13px;color:#0f172a;margin-bottom:8px;">Dados do passageiro</div>
        <div style="display:flex;flex-direction:column;gap:8px;">
          <input type="text" id="rgb-b-nome" placeholder="Nome completo (conforme passaporte ou BI) *" style="padding:10px;border-radius:9px;border:1px solid #cbd5e1;font-size:13px;" />
          <input type="text" id="rgb-b-doc" placeholder="Nº de Passaporte ou BI *" style="padding:10px;border-radius:9px;border:1px solid #cbd5e1;font-size:13px;" />
          <input type="email" id="rgb-b-email" placeholder="E-mail para envio do bilhete *" style="padding:10px;border-radius:9px;border:1px solid #cbd5e1;font-size:13px;" />
          <input type="tel" id="rgb-b-tel" placeholder="Telemóvel / WhatsApp (+245...) *" style="padding:10px;border-radius:9px;border:1px solid #cbd5e1;font-size:13px;" />
        </div>
      </div>

      <div id="rgb-b-ticket" style="display:none;margin-top:12px;"></div>

      <div style="margin-top:10px;text-align:center;font-size:10px;font-weight:700;letter-spacing:0.5px;color:#475569;">
        POWERED BY ENGENHEIRO LAVI DUARTE INDEQUE
      </div>
    `;

    form.insertBefore(box, form.firstChild);

    const rdIV = box.querySelector("#rgb-b-iv");
    const rdSI = box.querySelector("#rgb-b-si");
    const chkDireto = box.querySelector("#rgb-b-direto");
    const gridDatas = box.querySelector("#rgb-b-grid-datas");
    const boxVolta = box.querySelector("#rgb-b-box-volta");
    const selOrig = box.querySelector("#rgb-b-orig");
    const selDest = box.querySelector("#rgb-b-dest");
    const inpIda = box.querySelector("#rgb-b-ida");
    const inpVolta = box.querySelector("#rgb-b-volta");
    const selPax = box.querySelector("#rgb-b-pax");
    const selCls = box.querySelector("#rgb-b-cls");
    const diasDiv = box.querySelector("#rgb-b-dias");
    const resDiv = box.querySelector("#rgb-b-res");
    const selDiv = box.querySelector("#rgb-b-sel");
    const ticketDiv = box.querySelector("#rgb-b-ticket");

    function isIdaVolta() {
      return rdIV.checked;
    }

    function atualizarModo() {
      if (isIdaVolta()) {
        gridDatas.style.gridTemplateColumns = "minmax(0,1fr) minmax(0,1fr)";
        boxVolta.style.display = "block";
      } else {
        gridDatas.style.gridTemplateColumns = "minmax(0,1fr)";
        boxVolta.style.display = "none";
      }
      carregarERenderizar(false);
    }

    rdIV.addEventListener("change", atualizarModo);
    rdSI.addEventListener("change", atualizarModo);
    chkDireto.addEventListener("change", () => carregarERenderizar(false));

    box.querySelector("#rgb-b-inv").addEventListener("click", () => {
      if (!selDest.value) return;
      const tmp = selOrig.value;
      selOrig.value = selDest.value;
      selDest.value = tmp;
      carregarERenderizar(true);
    });

    function calcularPreco(baseXof, iso) {
      const base = numeroSeguro(baseXof, 230000);
      const pax = numeroSeguro(selPax.value, 1);
      const cls = numeroSeguro(selCls.value, 1);
      const iv = isIdaVolta() ? 1.85 : 1.0;
      const dt = fatorData(iso);
      return arredondarXOF(base * dt * iv * cls * pax);
    }

    async function carregarERenderizar(recarregarBD) {
      const orig = selOrig.value;
      const dest = selDest.value;

      if (!dest) {
        diasDiv.innerHTML = "";
        resDiv.innerHTML = `<div style="padding:12px;background:#f0f9ff;border:1px solid #bae6fd;border-radius:12px;color:#0369a1;font-size:12px;text-align:center;">Selecione o <strong>destino</strong> para comparar preços por data e escolher o voo antes dos dados do passageiro.</div>`;
        return;
      }

      if (orig === dest) {
        diasDiv.innerHTML = "";
        resDiv.innerHTML = `<div style="padding:10px;background:#fef2f2;color:#991b1b;border-radius:10px;font-size:12px;font-weight:600;">Escolha um destino diferente da origem.</div>`;
        return;
      }

      if (recarregarBD || tarifasAtuais.length === 0) {
        resDiv.innerHTML = `<div style="padding:12px;background:#f8fafc;border-radius:10px;font-size:12px;text-align:center;color:#475569;">A carregar voos e tarifas...</div>`;
        tarifasAtuais = await buscarTarifas(orig, dest);
      }

      const listaFiltrada = chkDireto.checked
        ? tarifasAtuais.filter((t) => (t.escala || "").toLowerCase().includes("direto"))
        : tarifasAtuais;
      const voosVisiveis = listaFiltrada.length > 0 ? listaFiltrada : tarifasAtuais;

      const baseData = inpIda.value || hojeISO;
      const menorBase = Math.min(...voosVisiveis.map((t) => numeroSeguro(t.preco_base_xof, 230000)));

      const dias = [-2, -1, 0, 1, 2].map((d) => {
        const dt = somarDias(baseData, d);
        return { data: dt, preco: calcularPreco(menorBase, dt), ativa: d === 0 };
      });
      const barato = Math.min(...dias.map((x) => x.preco));

      diasDiv.innerHTML = `
        <div style="font-size:12px;font-weight:800;color:#0f172a;margin-bottom:6px;">Explorar outras datas de partida</div>
        <div style="display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:4px;">
          ${dias
            .map((o) => {
              const best = o.preco === barato;
              const bd = o.ativa ? "2px solid #0284c7" : "1px solid #cbd5e1";
              const bg = o.ativa ? "#f0f9ff" : "#ffffff";
              const fg = o.ativa ? "#0369a1" : "#0f172a";
              return `
                <button type="button" data-d="${o.data}" style="min-width:0;padding:6px 2px;border-radius:9px;border:${bd};background:${bg};color:${fg};cursor:pointer;text-align:center;">
                  <div style="font-size:11px;font-weight:800;">${etiquetaK(o.preco)}</div>
                  <div style="font-size:9.5px;font-weight:600;color:#475569;margin-top:2px;">${labelDia(o.data)}</div>
                  ${best ? `<div style="font-size:7.5px;font-weight:800;color:#15803d;margin-top:2px;">MAIS BARATO</div>` : ""}
                </button>
              `;
            })
            .join("")}
        </div>
      `;

      diasDiv.querySelectorAll("button[data-d]").forEach((b) => {
        b.addEventListener("click", () => {
          inpIda.value = b.getAttribute("data-d");
          carregarERenderizar(false);
        });
      });

      const pax = numeroSeguro(selPax.value, 1);
      const clsNome = numeroSeguro(selCls.value, 1) > 1 ? "Executiva" : "Económica";

      resDiv.innerHTML =
        `<div style="font-size:12px;font-weight:800;color:#0f172a;">${voosVisiveis.length} opções de voo (${orig} → ${dest})</div>` +
        voosVisiveis
          .map((cia, idx) => {
            const total = calcularPreco(cia.preco_base_xof, baseData);
            const eDireto = (cia.escala || "").toLowerCase().includes("direto");
            const selecionado = vooAtivo && vooAtivo.indice === idx && vooAtivo.orig === orig && vooAtivo.dest === dest;
            return `
              <div style="background:${selecionado ? "#f0f9ff" : "#ffffff"};border:${selecionado ? "2px solid #0284c7" : "1px solid #cbd5e1"};border-radius:12px;padding:12px;display:flex;flex-direction:column;gap:8px;">
                <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;font-size:11px;color:#475569;flex-wrap:wrap;">
                  <span style="font-weight:800;color:#0f172a;">${cia.companhia} · ${cia.numero_voo}</span>
                  <span style="background:#f1f5f9;color:#334155;font-weight:700;padding:2px 7px;border-radius:6px;">${cia.bagagem} · ${clsNome}</span>
                </div>

                <div style="display:grid;grid-template-columns:auto minmax(0,1fr) auto;gap:8px;align-items:center;">
                  <div>
                    <div style="font-size:15px;font-weight:800;color:#0f172a;">${cia.partida}</div>
                    <div style="font-size:11px;color:#64748b;">${orig}</div>
                  </div>
                  <div style="text-align:center;min-width:0;">
                    <div style="font-size:10px;color:#64748b;margin-bottom:2px;">${cia.duracao}</div>
                    <div style="height:1px;background:#cbd5e1;position:relative;margin:4px 0;">
                      <span style="background:${eDireto ? "#dcfce7" : "#f1f5f9"};color:${eDireto ? "#166534" : "#334155"};font-size:10px;font-weight:700;padding:1px 7px;border-radius:999px;border:1px solid ${eDireto ? "#86efac" : "#cbd5e1"};position:relative;top:-9px;">
                        ${cia.escala}
                      </span>
                    </div>
                  </div>
                  <div style="text-align:right;">
                    <div style="font-size:15px;font-weight:800;color:#0f172a;">${cia.chegada}</div>
                    <div style="font-size:11px;color:#64748b;">${dest}</div>
                  </div>
                </div>

                <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;padding-top:8px;border-top:1px solid #e2e8f0;">
                  <div>
                    <div style="font-size:10px;color:#64748b;">${isIdaVolta() ? "Ida e volta" : "Só ida"} · ${pax} pax</div>
                    <div style="font-size:16px;font-weight:900;color:#0f172a;">${moedaXOF(total)}</div>
                  </div>
                  <button type="button" data-idx="${idx}" style="padding:9px 14px;border-radius:9px;border:1px solid ${selecionado ? "#15803d" : "#0284c7"};background:${selecionado ? "#16a34a" : "#0284c7"};color:#ffffff;font-weight:700;font-size:12px;cursor:pointer;">
                    ${selecionado ? "✓ Voo escolhido" : "Selecionar voo"}
                  </button>
                </div>
              </div>
            `;
          })
          .join("");

      resDiv.querySelectorAll("button[data-idx]").forEach((b) => {
        b.addEventListener("click", () => {
          const idx = Number(b.getAttribute("data-idx"));
          const cia = voosVisiveis[idx] || TARIFAS_PADRAO[0];
          const total = calcularPreco(cia.preco_base_xof, baseData);
          const resumo = `${cia.companhia} (${cia.numero_voo}) · ${orig} → ${dest} · ${baseData}${isIdaVolta() ? " / " + inpVolta.value : ""} · ${pax} pax (${clsNome}) · ${moedaXOF(total)}`;

          vooAtivo = {
            indice: idx,
            cia,
            orig,
            dest,
            dataIda: baseData,
            dataVolta: isIdaVolta() ? inpVolta.value || null : null,
            pax,
            classe: clsNome,
            totalXof: total,
            resumo,
          };

          selDiv.style.display = "block";
          selDiv.innerHTML = `<strong>Voo selecionado:</strong> ${resumo}`;
          carregarERenderizar(false);
          box.querySelector("#rgb-b-nome").focus();
        });
      });
    }

    selOrig.addEventListener("change", () => {
      vooAtivo = null;
      selDiv.style.display = "none";
      carregarERenderizar(true);
    });
    selDest.addEventListener("change", () => {
      vooAtivo = null;
      selDiv.style.display = "none";
      carregarERenderizar(true);
    });
    [inpIda, inpVolta, selPax, selCls].forEach((el) =>
      el.addEventListener("change", () => carregarERenderizar(false))
    );

    if (!btnPagar.dataset.supabaseBoundFinal) {
      btnPagar.dataset.supabaseBoundFinal = "1";
      btnPagar.addEventListener(
        "click",
        async function (ev) {
          ev.preventDefault();
          ev.stopImmediatePropagation();

          if (!selDest.value) {
            alert("Escolha primeiro o destino para ver os preços e selecionar o voo.");
            selDest.focus();
            return;
          }

          const nome = (box.querySelector("#rgb-b-nome").value || "").trim();
          const doc = (box.querySelector("#rgb-b-doc").value || "").trim();
          const email = (box.querySelector("#rgb-b-email").value || "").trim();
          const tel = (box.querySelector("#rgb-b-tel").value || "").trim();

          if (!nome || !doc || !email || !tel) {
            alert("Preencha Nome completo, Passaporte/BI, E-mail e Telemóvel/WhatsApp do passageiro.");
            return;
          }

          const lista = tarifasAtuais.length > 0 ? tarifasAtuais : TARIFAS_PADRAO;
          const ciaAtual = vooAtivo ? vooAtivo.cia : lista[0];
          const totalXof = vooAtivo
            ? vooAtivo.totalXof
            : calcularPreco(ciaAtual.preco_base_xof, inpIda.value || hojeISO);
          const codigoReserva = "RGB-" + Math.floor(100000 + Math.random() * 900000);

          const selectPag = form.querySelector("select");
          const inputConta = form.querySelector('input[type="text"], input[type="tel"]');
          const metodoPag = selectPag ? selectPag.value : "Mobile Money (Orange / Telecel)";
          const contaPag = inputConta ? inputConta.value : null;

          btnPagar.disabled = true;
          const textoOriginal = btnPagar.textContent;
          btnPagar.textContent = "A registar reserva...";

          const payload = {
            codigo_reserva: codigoReserva,
            origem: selOrig.value,
            destino: selDest.value,
            tipo_viagem: isIdaVolta() ? "ida_volta" : "so_ida",
            data_ida: inpIda.value || hojeISO,
            data_volta: isIdaVolta() ? inpVolta.value || voltaISO : null,
            companhia: ciaAtual.companhia,
            numero_voo: ciaAtual.numero_voo,
            classe: numeroSeguro(selCls.value, 1) > 1 ? "Executiva" : "Económica",
            passageiros: numeroSeguro(selPax.value, 1),
            valor_total_xof: totalXof,
            passageiro_nome: nome,
            passageiro_documento: doc,
            passageiro_email: email,
            passageiro_whatsapp: tel,
            metodo_pagamento: metodoPag,
            conta_pagamento: contaPag,
            status_pagamento: "pendente",
            status_emissao: "aguardando_emissao",
          };

          let data = null;
          let error = null;

          try {
            const resp = await fetch(`${SUPABASE_URL_FIXO}/rest/v1/reservas_voos`, {
              method: "POST",
              headers: {
                "Content-Type": "application/json",
                apikey: SUPABASE_KEY_FIXO,
                Authorization: `Bearer ${SUPABASE_KEY_FIXO}`,
                Prefer: "return=representation",
              },
              body: JSON.stringify(payload),
            });
            const json = await resp.json().catch(() => null);
            if (!resp.ok) {
              error = { message: (json && (json.message || json.details)) || `HTTP ${resp.status}` };
            } else {
              data = Array.isArray(json) ? json[0] : json || payload;
            }
          } catch (redeErr) {
            error = { message: redeErr.message || "Falha de rede ao ligar ao Supabase" };
          }

          if (error) {
            btnPagar.disabled = false;
            btnPagar.textContent = textoOriginal;
            alert("Erro ao guardar reserva: " + error.message);
            return;
          }

          const registoFinal = data || payload;
          let emailEnviado = false;

          try {
            const fnResp = await fetch(`${SUPABASE_URL_FIXO}/functions/v1/enviar-bilhete-voo`, {
              method: "POST",
              headers: {
                "Content-Type": "application/json",
                apikey: SUPABASE_KEY_FIXO,
                Authorization: `Bearer ${SUPABASE_KEY_FIXO}`,
              },
              body: JSON.stringify(registoFinal),
            });
            const mailRes = await fnResp.json().catch(() => null);
            if (fnResp.ok && mailRes?.ok) {
              emailEnviado = true;
            }
          } catch (e) {
            console.warn("Aviso ao chamar função de e-mail:", e);
          }

          btnPagar.disabled = false;
          btnPagar.textContent = textoOriginal;

          const infoVoo = vooAtivo
            ? vooAtivo.resumo
            : `${ciaAtual.companhia} (${ciaAtual.numero_voo}) · ${selOrig.value} → ${selDest.value} · ${payload.data_ida} · ${moedaXOF(totalXof)}`;

          const dadosQR = [
            `ROTA GB | RESERVA: ${registoFinal.codigo_reserva}`,
            `PAX: ${nome.toUpperCase()}`,
            `DOC: ${doc}`,
            `VOO: ${ciaAtual.companhia} (${ciaAtual.numero_voo})`,
            `ROTA: ${selOrig.value} -> ${selDest.value}`,
            `DATA: ${payload.data_ida}`,
            `VALOR: ${moedaXOF(totalXof)}`,
            `ESTADO: Pendente`
          ].join(" | ");

          const qrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=180x180&margin=6&data=${encodeURIComponent(dadosQR)}`;
          const textoWhatsApp = `ROTA GB - RESERVA DE VOO\nCódigo: ${registoFinal.codigo_reserva}\nPassageiro: ${nome.toUpperCase()}\nVoo: ${infoVoo}\nQR Code: ${qrUrl}`;

          ticketDiv.style.display = "block";
          ticketDiv.innerHTML = `
            <div style="background:#0f172a;color:#fff;border-radius:14px;overflow:hidden;border:2px solid #0284c7;">
              <div style="background:#0284c7;padding:11px 14px;display:flex;justify-content:space-between;align-items:center;">
                <div>
                  <div style="font-size:10px;font-weight:700;color:#fde68a;">ROTA GB · RESERVA GRAVADA</div>
                  <div style="font-size:14px;font-weight:800;">PEDIDO REGISTADO</div>
                </div>
                <div style="background:#fff;color:#0f172a;padding:3px 9px;border-radius:6px;font-size:12px;font-weight:900;">${registoFinal.codigo_reserva}</div>
              </div>
              <div style="padding:13px;font-size:12px;display:flex;flex-direction:column;gap:8px;">
                <div>
                  <div style="color:#94a3b8;font-size:10px;">PASSAGEIRO</div>
                  <div style="font-weight:800;font-size:13px;">${nome.toUpperCase()}</div>
                  <div style="color:#cbd5e1;font-size:11px;">Doc: ${doc} · Tel: ${tel} · ${email}</div>
                </div>
                <div style="background:#1e293b;padding:9px;border-radius:9px;color:#e2e8f0;font-size:11px;">
                  ${infoVoo}
                </div>
                <div style="background:#1e293b;border:1px solid #334155;border-radius:10px;padding:10px;text-align:center;">
                  <img src="${qrUrl}" alt="QR Code ${registoFinal.codigo_reserva}" width="128" height="128" style="background:#ffffff;padding:5px;border-radius:8px;display:inline-block;" />
                  <div style="font-size:11px;font-weight:800;color:#38bdf8;margin-top:5px;">QR DE VERIFICAÇÃO · ${registoFinal.codigo_reserva}</div>
                  <div style="font-size:10px;color:#94a3b8;">Inclui dados do passageiro, voo e reserva (ecrã e PDF)</div>
                </div>
                <div style="font-size:11px;color:#93c5fd;">
                  ${
                    emailEnviado
                      ? `Pagamento: <strong>Pendente</strong> · E-mail de confirmação enviado para <strong>${email}</strong>.`
                      : `Pagamento: <strong>Pendente</strong> · Reserva gravada; verifica os logs da função ou o domínio no Resend para o envio a <strong>${email}</strong>.`
                  }
                </div>
                <div class="rgb-no-print" style="display:grid;grid-template-columns:1fr 1fr;gap:8px;">
                  <button type="button" onclick="window.imprimirBilheteRotaGB()" style="padding:8px;border-radius:8px;border:none;background:#fff;color:#0f172a;font-weight:800;font-size:12px;cursor:pointer;">Guardar / PDF</button>
                  <a target="_blank" rel="noopener" href="https://wa.me/${tel.replace(/\D/g, "")}?text=${encodeURIComponent(textoWhatsApp)}" style="display:flex;align-items:center;justify-content:center;padding:8px;border-radius:8px;background:#16a34a;color:#fff;font-weight:800;font-size:12px;text-decoration:none;">Partilhar WhatsApp</a>
                </div>
              </div>
              <div style="background:#090d16;padding:8px 12px;text-align:center;font-size:10px;color:#94a3b8;">
                Serviço de intermediação de reservas · Emissão sujeita a confirmação de tarifa e pagamento.
              </div>
            </div>
          `;
        },
        true
      );
    }
  }

  function arrancar() {
    iniciarModalVoos();
    const obs = new MutationObserver(() => iniciarModalVoos());
    obs.observe(document.body, { childList: true, subtree: true });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", arrancar);
  } else {
    arrancar();
  }
})
(function () {
  if (window.__rotaGbModuloTransporteLimpo) return;
  window.__rotaGbModuloTransporteLimpo = true;

  const SUPABASE_URL = "https://ymuldaviwfbcvocfknaw.supabase.co";
  const SUPABASE_KEY = "sb_publishable_1UyOPoQPhgdMWZ4lN6fxgQ_eKNQCop3";

  const GRUPOS_ROTAS_DGVTT = [
    {
      grupo: "📍 Partidas: Centro da Cidade (Praça / Centro)",
      rotas: [
        { nome: "Cidade → Mercado de Bandim", baseXOF: 225 },
        { nome: "Cidade → Cristo Redentor", baseXOF: 250 },
        { nome: "Cidade → Belém / Missira", baseXOF: 325 },
        { nome: "Cidade → Bairro d'Ajuda 1º e 2º fase", baseXOF: 350 },
        { nome: "Cidade → Hospital 3 de Agosto", baseXOF: 375 },
        { nome: "Cidade → Bairro Internacional", baseXOF: 425 },
        { nome: "Cidade → Hotel Emb. América", baseXOF: 200 },
        { nome: "Cidade → Bairro Militar / Prédio Nino", baseXOF: 450 },
        { nome: "Cidade → Bairro Militar Feira", baseXOF: 450 },
        { nome: "Cidade → Bairro Militar Somec", baseXOF: 475 },
        { nome: "Cidade → B. Militar / Terminal TUB", baseXOF: 525 },
        { nome: "Cidade → Brá / Seminário", baseXOF: 550 },
        { nome: "Cidade → Paragem Central", baseXOF: 475 },
        { nome: "Cidade → Guimetal", baseXOF: 525 },
        { nome: "Cidade → São Paulo", baseXOF: 550 },
        { nome: "Cidade → Háfia / Cruzamento", baseXOF: 575 },
        { nome: "Cidade → Paragem Manjaco", baseXOF: 650 },
        { nome: "Cidade → Rotunda do Aeroporto", baseXOF: 675 },
        { nome: "Cidade → Aeroporto", baseXOF: 700 },
        { nome: "Cidade → Base Aérea / PRAKLAS", baseXOF: 750 },
        { nome: "Cidade → Bissalanca Poilão", baseXOF: 800 },
        { nome: "Cidade → Enterramento", baseXOF: 200 },
        { nome: "Cidade → STENACKS / Safim", baseXOF: 950 },
        { nome: "Cidade → ENA (CENFA)", baseXOF: 650 },
        { nome: "Cidade → Bairro Cupul", baseXOF: 575 },
        { nome: "Cidade → Av. Brasil", baseXOF: 700 },
        { nome: "Cidade → Paulo Barros", baseXOF: 775 },
        { nome: "Cidade → Caracol", baseXOF: 175 },
        { nome: "Cidade → Padaria Nhonho", baseXOF: 250 },
        { nome: "Cidade → Zona 7", baseXOF: 275 },
        { nome: "Cidade → Bairro Plano", baseXOF: 325 },
        { nome: "Cidade → Bairro Ministro", baseXOF: 375 },
        { nome: "Cidade → Cuntum Madina", baseXOF: 375 },
        { nome: "Cidade → SHEL Quelelê", baseXOF: 425 },
        { nome: "Cidade → Sobrade", baseXOF: 475 },
        { nome: "Cidade → Quelelê (Entroncamento)", baseXOF: 500 },
        { nome: "Cidade → Ponta Neto", baseXOF: 525 },
        { nome: "Cidade → Bôr / Terminal TUB", baseXOF: 550 },
        { nome: "Cidade → Aldeia SOS", baseXOF: 575 },
        { nome: "Cidade → Cemitério de N'hala", baseXOF: 600 },
        { nome: "Cidade → Bairro Bissack (Ponte Cibe)", baseXOF: 275 },
        { nome: "Cidade → Bissack / Terminal TUB", baseXOF: 325 },
        { nome: "Cidade → Estado Major / QG", baseXOF: 275 },
        { nome: "Cidade → Igreja Católica de Antula", baseXOF: 450 },
        { nome: "Cidade → Pluba / Abílio Santos", baseXOF: 475 },
        { nome: "Cidade → Pefine", baseXOF: 650 },
        { nome: "Cidade → Estádio 24 de Setembro", baseXOF: 800 }
      ]
    },
    {
      grupo: "📍 Partidas: Mercado de Bandim",
      rotas: [
        { nome: "Mercado Bandim → SHEL / Palmeiras", baseXOF: 225 },
        { nome: "Mercado Bandim → Chapa de Bissau", baseXOF: 275 },
        { nome: "Mercado Bandim → Belém / Missira", baseXOF: 275 },
        { nome: "Mercado Bandim → Bairro d'Ajuda", baseXOF: 325 },
        { nome: "Mercado Bandim → Hospital 3 de Agosto", baseXOF: 350 },
        { nome: "Mercado Bandim → Bairro Internacional", baseXOF: 375 },
        { nome: "Mercado Bandim → Embaixada América", baseXOF: 425 },
        { nome: "Mercado Bandim → Bairro Militar Prédio Nino", baseXOF: 450 },
        { nome: "Mercado Bandim → Bairro Militar Mercado", baseXOF: 475 },
        { nome: "Mercado Bandim → Bairro Militar Somec", baseXOF: 525 },
        { nome: "Mercado Bandim → Bº Militar / Terminal TUB", baseXOF: 525 },
        { nome: "Mercado Bandim → Paragem Central", baseXOF: 550 },
        { nome: "Mercado Bandim → Enterramento", baseXOF: 450 },
        { nome: "Mercado Bandim → Seminário Brá", baseXOF: 400 },
        { nome: "Mercado Bandim → Aeroporto", baseXOF: 325 },
        { nome: "Mercado Bandim → Safim", baseXOF: 550 }
      ]
    },
    {
      grupo: "📍 Partidas: Santa Luzia",
      rotas: [
        { nome: "Santa Luzia → Sobrade", baseXOF: 375 },
        { nome: "Santa Luzia → C. Quelelê", baseXOF: 450 }
      ]
    },
    {
      grupo: "📍 Partidas: Caracol & C. Quelelê",
      rotas: [
        { nome: "Caracol → Belém / Missira", baseXOF: 250 },
        { nome: "Caracol → Bº d'Ajuda 1º e 2º Fase", baseXOF: 225 },
        { nome: "Caracol → Bº Internacional", baseXOF: 250 },
        { nome: "Caracol → Hoti Hotel / Embaixada", baseXOF: 350 },
        { nome: "Caracol → Bº Militar / SOMEC", baseXOF: 375 },
        { nome: "Caracol → Paragem Central", baseXOF: 375 },
        { nome: "Caracol → Cruzamento Háfia", baseXOF: 450 },
        { nome: "Caracol → Aeroporto", baseXOF: 525 },
        { nome: "Caracol → Zona 7", baseXOF: 200 },
        { nome: "Caracol → Bº Plano", baseXOF: 200 },
        { nome: "Caracol → Bº Ministros", baseXOF: 250 },
        { nome: "Caracol → C. Madina / Terminal TUB", baseXOF: 375 },
        { nome: "Caracol → Guiné Visão", baseXOF: 200 },
        { nome: "Caracol → Sobrade", baseXOF: 225 },
        { nome: "Caracol → C. Quelelê", baseXOF: 250 },
        { nome: "Caracol → Rotunda 2ª Esquadra", baseXOF: 325 },
        { nome: "Caracol → Pefine Veterinária", baseXOF: 400 },
        { nome: "C. Quelelê → Guiné Visão", baseXOF: 200 },
        { nome: "C. Quelelê → Bº d'Ajuda 1º e 2º Fase", baseXOF: 250 },
        { nome: "C. Quelelê → Belém / Missira", baseXOF: 275 },
        { nome: "C. Quelelê → QG / Mercado", baseXOF: 550 },
        { nome: "C. Quelelê → B. Militar / SOMEC", baseXOF: 250 },
        { nome: "C. Quelelê → Paragem Central", baseXOF: 250 },
        { nome: "C. Quelelê → Cruzamento Háfia", baseXOF: 375 },
        { nome: "C. Quelelê → Háfia", baseXOF: 375 },
        { nome: "C. Quelelê → Av. Brasil", baseXOF: 250 },
        { nome: "C. Quelelê → Pefine", baseXOF: 525 }
      ]
    },
    {
      grupo: "📍 Partidas: Bairro Militar",
      rotas: [
        { nome: "Bairro Militar → Bairro Ajuda", baseXOF: 275 }
      ]
    },
    {
      grupo: "📍 Partidas: Safim, Pluba, ENA & Outros",
      rotas: [
        { nome: "Safim → Centro da Cidade", baseXOF: 950 },
        { nome: "Safim → Mercado Bandim", baseXOF: 550 },
        { nome: "Safim → Bairro Militar", baseXOF: 675 },
        { nome: "Safim → Antula", baseXOF: 775 },
        { nome: "Safim → Pluba", baseXOF: 850 },
        { nome: "Safim → Belém / Missira", baseXOF: 700 },
        { nome: "Safim → Penha", baseXOF: 600 },
        { nome: "Safim → Háfia", baseXOF: 500 },
        { nome: "Pluba → Quelelê", baseXOF: 450 },
        { nome: "Pluba → Enterramento", baseXOF: 550 },
        { nome: "Pluba → Centro Saúde de Luanda", baseXOF: 250 },
        { nome: "ENA → Pluba", baseXOF: 500 },
        { nome: "ENA → Belém / Missira", baseXOF: 350 },
        { nome: "ENA → QG", baseXOF: 550 },
        { nome: "ENA → Pefine", baseXOF: 375 },
        { nome: "ENA → Bôr", baseXOF: 300 },
        { nome: "ENA → Háfia", baseXOF: 250 }
      ]
    }
  ];

  const TODAS_ROTAS = GRUPOS_ROTAS_DGVTT.flatMap((g) => g.rotas);
  const MULTS = { TAXI: 2.0, PRIVADO: 2.6, MOTO: 1.4 };
  const NOMES_VEIC = { TAXI: "Táxi Oficial", PRIVADO: "Carro Privado", MOTO: "Moto-Táxi" };

  let rotaSel = TODAS_ROTAS[0];
  let ultimoPedido = null;
  let ocupadaTroca = false;

  if (!document.getElementById("rotagb-estilo-estatico")) {
    const css = document.createElement("style");
    css.id = "rotagb-estilo-estatico";
    css.textContent = `
      #rotagb-btn-trocar-unico {
        width: 100%;
        padding: 11px 10px;
        border-radius: 10px;
        border: 1px solid #f59e0b;
        background: #fffbeb;
        color: #92400e;
        font-weight: 800;
        font-size: 13px;
        cursor: pointer;
        transition: none !important;
        animation: none !important;
        transform: none !important;
        opacity: 1 !important;
      }
    `;
    document.head.appendChild(css);
  }

  function getSelectRotas() {
    return Array.from(document.querySelectorAll("select")).find((s) =>
      Array.from(s.options || []).some((o) =>
        /->|→|bandim|caracol|safim|quelelê|militar|xof/i.test(o.textContent || "")
      )
    );
  }

  function getVeiculoId() {
    const btnPedir = Array.from(document.querySelectorAll("button")).find((b) =>
      /^pedir\s+/i.test((b.textContent || "").trim())
    );
    const t = btnPedir?.textContent || "";
    if (/carro privado/i.test(t)) return "PRIVADO";
    if (/moto-táxi|moto táxi/i.test(t)) return "MOTO";
    return "TAXI";
  }

  function atualizarValores(baseXOF) {
    const vTaxi = Math.round(baseXOF * MULTS.TAXI);
    const vPriv = Math.round(baseXOF * MULTS.PRIVADO);
    const vMoto = Math.round(baseXOF * MULTS.MOTO);
    const veic = getVeiculoId();
    const valor = veic === "PRIVADO" ? vPriv : veic === "MOTO" ? vMoto : vTaxi;

    document.querySelectorAll("button, div").forEach((el) => {
      const txt = (el.textContent || "").trim();
      if (txt.length > 65) return;
      if (/táxi oficial/i.test(txt) && /\d+\s*xof/i.test(txt)) {
        el.innerHTML = el.innerHTML.replace(/\d+\s*XOF/i, `${vTaxi} XOF`);
      } else if (/carro privado/i.test(txt) && /\d+\s*xof/i.test(txt)) {
        el.innerHTML = el.innerHTML.replace(/\d+\s*XOF/i, `${vPriv} XOF`);
      } else if (/moto-táxi|moto táxi/i.test(txt) && /\d+\s*xof/i.test(txt)) {
        el.innerHTML = el.innerHTML.replace(/\d+\s*XOF/i, `${vMoto} XOF`);
      }
    });

    const btnPedir = Array.from(document.querySelectorAll("button")).find((b) =>
      /^pedir\s+/i.test((b.textContent || "").trim())
    );
    if (btnPedir && !btnPedir.disabled) {
      btnPedir.textContent = `Pedir ${NOMES_VEIC[veic]} · ${valor} XOF`;
    }

    return { rota: rotaSel.nome, baseXOF, veiculoId: veic, valorXOF: valor };
  }

  function carregarRotasSelect() {
    const sel = getSelectRotas();
    if (!sel || sel.options.length >= TODAS_ROTAS.length) return;

    const atual = rotaSel?.nome;
    sel.innerHTML = GRUPOS_ROTAS_DGVTT.map(
      (g) => `
        <optgroup label="${g.grupo.replace(/"/g, "&quot;")}">
          ${g.rotas
            .map((r) => {
              const esc = r.nome.replace(/"/g, "&quot;");
              const isSel = r.nome === atual ? " selected" : "";
              return `<option value="${r.baseXOF}" data-nome="${esc}"${isSel}>${r.nome} (${r.baseXOF} XOF)</option>`;
            })
            .join("")}
        </optgroup>
      `
    ).join("");

    if (!sel.dataset.dgvttLigado) {
      sel.dataset.dgvttLigado = "1";
      sel.addEventListener("change", () => {
        const opt = sel.options[sel.selectedIndex];
        if (!opt) return;
        const nome =
          opt.getAttribute("data-nome") ||
          (opt.textContent || "").replace(/\s*\(\d+\s*XOF\)\s*$/i, "").trim();
        const achada = TODAS_ROTAS.find((r) => r.nome === nome);
        const base = Number(opt.value) || achada?.baseXOF || 225;
        rotaSel = { nome, baseXOF: base };
        atualizarValores(base);
      });
    }
  }

  function sincronizarCartao(info) {
    if (!info || !info.rota) return;
    const btnCancelar = Array.from(document.querySelectorAll("button")).find((b) =>
      /cancelar viagem/i.test((b.textContent || "").trim())
    );
    const cartao = btnCancelar?.closest("div");
    if (!cartao) return;

    const walker = document.createTreeWalker(cartao, NodeFilter.SHOW_TEXT);
    let node;
    while ((node = walker.nextNode())) {
      let t = node.nodeValue || "";
      if (!t.trim()) continue;
      if (/cidade\s*->\s*mercado de bandim/i.test(t)) {
        t = t.replace(/Cidade\s*->\s*Mercado de Bandim/gi, info.rota);
      }
      if (/valor:\s*\d+\s*xof/i.test(t)) {
        t = t.replace(/Valor:\s*\d+\s*XOF/i, `Valor: ${info.valorXOF} XOF`);
      }
      if (t !== node.nodeValue) node.nodeValue = t;
    }
  }

  async function gravarRotaSupabase(info) {
    if (!info || !info.rota) return;
    try {
      const rGet = await fetch(
        `${SUPABASE_URL}/rest/v1/viagens_rotagb?status=eq.pendente&order=id.desc&limit=1`,
        {
          headers: {
            apikey: SUPABASE_KEY,
            Authorization: `Bearer ${SUPABASE_KEY}`,
            "Content-Type": "application/json"
          }
        }
      );
      const rows = await rGet.json();
      const ult = Array.isArray(rows) && rows[0] ? rows[0] : null;
      if (!ult || !ult.id) return;

      if (ult.rota !== info.rota || Number(ult.valor_xof) !== Number(info.valorXOF)) {
        await fetch(
          `${SUPABASE_URL}/rest/v1/viagens_rotagb?id=eq.${encodeURIComponent(ult.id)}`,
          {
            method: "PATCH",
            headers: {
              apikey: SUPABASE_KEY,
              Authorization: `Bearer ${SUPABASE_KEY}`,
              "Content-Type": "application/json",
              Prefer: "return=representation"
            },
            body: JSON.stringify({
              rota: info.rota,
              valor_xof: info.valorXOF,
              atualizado_em: new Date().toISOString()
            })
          }
        );
      }
    } catch (_) {}
  }

  async function trocarMotorista(btn, aviso) {
    if (ocupadaTroca) return;
    ocupadaTroca = true;
    btn.disabled = true;
    try {
      const rGet = await fetch(
        `${SUPABASE_URL}/rest/v1/viagens_rotagb?status=in.(pendente,a_caminho)&order=id.desc&limit=1`,
        {
          headers: {
            apikey: SUPABASE_KEY,
            Authorization: `Bearer ${SUPABASE_KEY}`,
            "Content-Type": "application/json"
          }
        }
      );
      const rows = await rGet.json();
      const v = Array.isArray(rows) && rows[0] ? rows[0] : null;
      if (!v || !v.id) {
        if (aviso) {
          aviso.style.color = "#92400e";
          aviso.textContent = "Nenhuma corrida ativa encontrada para trocar.";
        }
      } else {
        const ant = v.motorista_nome || "motorista anterior";
        await fetch(
          `${SUPABASE_URL}/rest/v1/viagens_rotagb?id=eq.${encodeURIComponent(v.id)}`,
          {
            method: "PATCH",
            headers: {
              apikey: SUPABASE_KEY,
              Authorization: `Bearer ${SUPABASE_KEY}`,
              "Content-Type": "application/json",
              Prefer: "return=representation"
            },
            body: JSON.stringify({
              status: "pendente",
              motorista_id: null,
              motorista_nome: null,
              motorista_telefone: null,
              motorista_veiculo: null,
              motorista_matricula: null,
              atualizado_em: new Date().toISOString()
            })
          }
        );
        if (aviso) {
          aviso.style.color = "#065f46";
          aviso.textContent = `✅ Corrida ${v.codigo_viagem || ""} libertada (${ant} removido).`;
        }
      }
    } catch (e) {
      if (aviso) {
        aviso.style.color = "#dc2626";
        aviso.textContent = `Erro: ${e?.message || "tente novamente."}`;
      }
    } finally {
      ocupadaTroca = false;
      btn.disabled = false;
    }
  }

  function montarBotaoTrocaSeFaltar() {
    if (document.getElementById("rotagb-btn-trocar-unico")) return;

    const btnCancelar = Array.from(document.querySelectorAll("button")).find((b) =>
      /cancelar viagem/i.test((b.textContent || "").trim())
    );
    if (!btnCancelar || !btnCancelar.parentElement) return;

    const wrap = document.createElement("div");
    wrap.id = "rotagb-wrap-trocar-unico";
    wrap.style.marginBottom = "10px";
    wrap.innerHTML = `
      <button type="button" id="rotagb-btn-trocar-unico">
        🔄 Motorista demorou ou não atende? Tentar outro disponível
      </button>
      <div id="rotagb-aviso-trocar" style="font-size:12px;font-weight:700;margin-top:6px;"></div>
    `;
    btnCancelar.parentElement.insertBefore(wrap, btnCancelar);

    const btn = wrap.querySelector("#rotagb-btn-trocar-unico");
    const aviso = wrap.querySelector("#rotagb-aviso-trocar");
    btn?.addEventListener("click", (e) => {
      e.preventDefault();
      e.stopPropagation();
      trocarMotorista(btn, aviso);
    });
  }

  document.addEventListener(
    "click",
    (ev) => {
      const btn = ev.target.closest("button");
      if (!btn) return;
      if (/^pedir\s+/i.test((btn.textContent || "").trim())) {
        const sel = getSelectRotas();
        const opt = sel?.options?.[sel.selectedIndex];
        const nome =
          opt?.getAttribute("data-nome") ||
          (opt?.textContent || "").replace(/\s*\(\d+\s*XOF\)\s*$/i, "").trim() ||
          rotaSel.nome;
        const base = Number(opt?.value) || rotaSel.baseXOF || 225;
        rotaSel = { nome, baseXOF: base };
        ultimoPedido = atualizarValores(base);

        [200, 600].forEach((ms) => setTimeout(() => sincronizarCartao(ultimoPedido), ms));
        setTimeout(() => gravarRotaSupabase(ultimoPedido), 750);
      }
    },
    true
  );

  setTimeout(() => {
    carregarRotasSelect();
    montarBotaoTrocaSeFaltar();
  }, 300);

  setInterval(() => {
    carregarRotasSelect();
    montarBotaoTrocaSeFaltar();
    if (ultimoPedido) sincronizarCartao(ultimoPedido);
  }, 3000);
})();
(function () {
  if (window.__rotaGbFinalEstavelV21) return;
  window.__rotaGbFinalEstavelV21 = true;

  const SUPABASE_URL = "https://ymuldaviwfbcvocfknaw.supabase.co";
  const SUPABASE_KEY = "sb_publishable_1UyOPoQPhgdMWZ4lN6fxgQ_eKNQCop3";

  const GRUPOS_ROTAS_V21 = [
    {
      grupo: "📍 Partidas: Centro da Cidade (Praça / Centro)",
      rotas: [
        { nome: "Cidade → Mercado de Bandim", baseXOF: 225 },
        { nome: "Cidade → Cristo Redentor", baseXOF: 250 },
        { nome: "Cidade → Belém / Missira", baseXOF: 325 },
        { nome: "Cidade → Bairro d'Ajuda 1º e 2º fase", baseXOF: 350 },
        { nome: "Cidade → Hospital 3 de Agosto", baseXOF: 375 },
        { nome: "Cidade → Bairro Internacional", baseXOF: 425 },
        { nome: "Cidade → Hotel Emb. América", baseXOF: 200 },
        { nome: "Cidade → Bairro Militar / Prédio Nino", baseXOF: 450 },
        { nome: "Cidade → Bairro Militar Feira", baseXOF: 450 },
        { nome: "Cidade → Bairro Militar Somec", baseXOF: 475 },
        { nome: "Cidade → B. Militar / Terminal TUB", baseXOF: 525 },
        { nome: "Cidade → Brá / Seminário", baseXOF: 550 },
        { nome: "Cidade → Paragem Central", baseXOF: 475 },
        { nome: "Cidade → Guimetal", baseXOF: 525 },
        { nome: "Cidade → São Paulo", baseXOF: 550 },
        { nome: "Cidade → Háfia / Cruzamento", baseXOF: 575 },
        { nome: "Cidade → Paragem Manjaco", baseXOF: 650 },
        { nome: "Cidade → Rotunda do Aeroporto", baseXOF: 675 },
        { nome: "Cidade → Aeroporto", baseXOF: 700 },
        { nome: "Cidade → Base Aérea / PRAKLAS", baseXOF: 750 },
        { nome: "Cidade → Bissalanca Poilão", baseXOF: 800 },
        { nome: "Cidade → Enterramento", baseXOF: 200 },
        { nome: "Cidade → STENACKS / Safim", baseXOF: 950 },
        { nome: "Cidade → ENA (CENFA)", baseXOF: 650 },
        { nome: "Cidade → Bairro Cupul", baseXOF: 575 },
        { nome: "Cidade → Av. Brasil", baseXOF: 700 },
        { nome: "Cidade → Paulo Barros", baseXOF: 775 },
        { nome: "Cidade → Caracol", baseXOF: 175 },
        { nome: "Cidade → Padaria Nhonho", baseXOF: 250 },
        { nome: "Cidade → Zona 7", baseXOF: 275 },
        { nome: "Cidade → Bairro Plano", baseXOF: 325 },
        { nome: "Cidade → Bairro Ministro", baseXOF: 375 },
        { nome: "Cidade → Cuntum Madina", baseXOF: 375 },
        { nome: "Cidade → SHEL Quelelê", baseXOF: 425 },
        { nome: "Cidade → Sobrade", baseXOF: 475 },
        { nome: "Cidade → Quelelê (Entroncamento)", baseXOF: 500 },
        { nome: "Cidade → Ponta Neto", baseXOF: 525 },
        { nome: "Cidade → Bôr / Terminal TUB", baseXOF: 550 },
        { nome: "Cidade → Aldeia SOS", baseXOF: 575 },
        { nome: "Cidade → Cemitério de N'hala", baseXOF: 600 },
        { nome: "Cidade → Bairro Bissack (Ponte Cibe)", baseXOF: 275 },
        { nome: "Cidade → Bissack / Terminal TUB", baseXOF: 325 },
        { nome: "Cidade → Estado Major / QG", baseXOF: 275 },
        { nome: "Cidade → Igreja Católica de Antula", baseXOF: 450 },
        { nome: "Cidade → Pluba / Abílio Santos", baseXOF: 475 },
        { nome: "Cidade → Pefine", baseXOF: 650 },
        { nome: "Cidade → Estádio 24 de Setembro", baseXOF: 800 }
      ]
    },
    {
      grupo: "📍 Partidas: Mercado de Bandim",
      rotas: [
        { nome: "Mercado Bandim → SHEL / Palmeiras", baseXOF: 225 },
        { nome: "Mercado Bandim → Chapa de Bissau", baseXOF: 275 },
        { nome: "Mercado Bandim → Belém / Missira", baseXOF: 275 },
        { nome: "Mercado Bandim → Bairro d'Ajuda", baseXOF: 325 },
        { nome: "Mercado Bandim → Hospital 3 de Agosto", baseXOF: 350 },
        { nome: "Mercado Bandim → Bairro Internacional", baseXOF: 375 },
        { nome: "Mercado Bandim → Embaixada América", baseXOF: 425 },
        { nome: "Mercado Bandim → Bairro Militar Prédio Nino", baseXOF: 450 },
        { nome: "Mercado Bandim → Bairro Militar Mercado", baseXOF: 475 },
        { nome: "Mercado Bandim → Bairro Militar Somec", baseXOF: 525 },
        { nome: "Mercado Bandim → Bº Militar / Terminal TUB", baseXOF: 525 },
        { nome: "Mercado Bandim → Paragem Central", baseXOF: 550 },
        { nome: "Mercado Bandim → Enterramento", baseXOF: 450 },
        { nome: "Mercado Bandim → Seminário Brá", baseXOF: 400 },
        { nome: "Mercado Bandim → Aeroporto", baseXOF: 325 },
        { nome: "Mercado Bandim → Safim", baseXOF: 550 }
      ]
    },
    {
      grupo: "📍 Partidas: Santa Luzia",
      rotas: [
        { nome: "Santa Luzia → Sobrade", baseXOF: 375 },
        { nome: "Santa Luzia → C. Quelelê", baseXOF: 450 }
      ]
    },
    {
      grupo: "📍 Partidas: Caracol & C. Quelelê",
      rotas: [
        { nome: "Caracol → Belém / Missira", baseXOF: 250 },
        { nome: "Caracol → Bº d'Ajuda 1º e 2º Fase", baseXOF: 225 },
        { nome: "Caracol → Bº Internacional", baseXOF: 250 },
        { nome: "Caracol → Hoti Hotel / Embaixada", baseXOF: 350 },
        { nome: "Caracol → Bº Militar / SOMEC", baseXOF: 375 },
        { nome: "Caracol → Paragem Central", baseXOF: 375 },
        { nome: "Caracol → Cruzamento Háfia", baseXOF: 450 },
        { nome: "Caracol → Aeroporto", baseXOF: 525 },
        { nome: "Caracol → Zona 7", baseXOF: 200 },
        { nome: "Caracol → Bº Plano", baseXOF: 200 },
        { nome: "Caracol → Bº Ministros", baseXOF: 250 },
        { nome: "Caracol → C. Madina / Terminal TUB", baseXOF: 375 },
        { nome: "Caracol → Guiné Visão", baseXOF: 200 },
        { nome: "Caracol → Sobrade", baseXOF: 225 },
        { nome: "Caracol → C. Quelelê", baseXOF: 250 },
        { nome: "Caracol → Rotunda 2ª Esquadra", baseXOF: 325 },
        { nome: "Caracol → Pefine Veterinária", baseXOF: 400 },
        { nome: "C. Quelelê → Guiné Visão", baseXOF: 200 },
        { nome: "C. Quelelê → Bº d'Ajuda 1º e 2º Fase", baseXOF: 250 },
        { nome: "C. Quelelê → Belém / Missira", baseXOF: 275 },
        { nome: "C. Quelelê → QG / Mercado", baseXOF: 550 },
        { nome: "C. Quelelê → B. Militar / SOMEC", baseXOF: 250 },
        { nome: "C. Quelelê → Paragem Central", baseXOF: 250 },
        { nome: "C. Quelelê → Cruzamento Háfia", baseXOF: 375 },
        { nome: "C. Quelelê → Háfia", baseXOF: 375 },
        { nome: "C. Quelelê → Av. Brasil", baseXOF: 250 },
        { nome: "C. Quelelê → Pefine", baseXOF: 525 }
      ]
    },
    {
      grupo: "📍 Partidas: Bairro Militar",
      rotas: [
        { nome: "Bairro Militar → Bairro Ajuda", baseXOF: 275 }
      ]
    },
    {
      grupo: "📍 Partidas: Safim, Pluba, ENA & Outros",
      rotas: [
        { nome: "Safim → Centro da Cidade", baseXOF: 950 },
        { nome: "Safim → Mercado Bandim", baseXOF: 550 },
        { nome: "Safim → Bairro Militar", baseXOF: 675 },
        { nome: "Safim → Antula", baseXOF: 775 },
        { nome: "Safim → Pluba", baseXOF: 850 },
        { nome: "Safim → Belém / Missira", baseXOF: 700 },
        { nome: "Safim → Penha", baseXOF: 600 },
        { nome: "Safim → Háfia", baseXOF: 500 },
        { nome: "Pluba → Quelelê", baseXOF: 450 },
        { nome: "Pluba → Enterramento", baseXOF: 550 },
        { nome: "Pluba → Centro Saúde de Luanda", baseXOF: 250 },
        { nome: "ENA → Pluba", baseXOF: 500 },
        { nome: "ENA → Belém / Missira", baseXOF: 350 },
        { nome: "ENA → QG", baseXOF: 550 },
        { nome: "ENA → Pefine", baseXOF: 375 },
        { nome: "ENA → Bôr", baseXOF: 300 },
        { nome: "ENA → Háfia", baseXOF: 250 }
      ]
    }
  ];

  const TODAS_V21 = GRUPOS_ROTAS_V21.flatMap((g) => g.rotas);
  const MULTS_V21 = { TAXI: 2.0, PRIVADO: 2.6, MOTO: 1.4 };
  const NOMES_V21 = { TAXI: "Táxi Oficial", PRIVADO: "Carro Privado", MOTO: "Moto-Táxi" };

  let rotaAtual = TODAS_V21[0];
  let pedidoConfirmado = null;
  let aLibertar = false;

  function acharSelectRotas() {
    return Array.from(document.querySelectorAll("select")).find((s) => {
      const t = Array.from(s.options || []).map((o) => o.textContent || "").join(" ");
      return /->|→|bandim|caracol|safim|quelelê|militar|xof/i.test(t);
    });
  }

  function veiculoSelecionadoId() {
    const btnPedir = Array.from(document.querySelectorAll("button")).find((b) =>
      /^pedir\s+/i.test((b.textContent || "").trim())
    );
    const txt = btnPedir?.textContent || "";
    if (/carro privado/i.test(txt)) return "PRIVADO";
    if (/moto-táxi|moto táxi/i.test(txt)) return "MOTO";
    return "TAXI";
  }

  function atualizarPrecosNaTela(baseXOF) {
    const vTaxi = Math.round(baseXOF * MULTS_V21.TAXI);
    const vPriv = Math.round(baseXOF * MULTS_V21.PRIVADO);
    const vMoto = Math.round(baseXOF * MULTS_V21.MOTO);
    const veic = veiculoSelecionadoId();
    const valorAtivo = veic === "PRIVADO" ? vPriv : veic === "MOTO" ? vMoto : vTaxi;

    document.querySelectorAll("button, div").forEach((el) => {
      const txt = (el.textContent || "").trim();
      if (txt.length > 65) return;
      if (/táxi oficial/i.test(txt) && /\d+\s*xof/i.test(txt)) {
        el.innerHTML = el.innerHTML.replace(/\d+\s*XOF/i, `${vTaxi} XOF`);
      } else if (/carro privado/i.test(txt) && /\d+\s*xof/i.test(txt)) {
        el.innerHTML = el.innerHTML.replace(/\d+\s*XOF/i, `${vPriv} XOF`);
      } else if (/moto-táxi|moto táxi/i.test(txt) && /\d+\s*xof/i.test(txt)) {
        el.innerHTML = el.innerHTML.replace(/\d+\s*XOF/i, `${vMoto} XOF`);
      }
    });

    const btnPedir = Array.from(document.querySelectorAll("button")).find((b) =>
      /^pedir\s+/i.test((b.textContent || "").trim())
    );
    if (btnPedir && !btnPedir.disabled) {
      btnPedir.textContent = `Pedir ${NOMES_V21[veic]} · ${valorAtivo} XOF`;
    }

    return { rota: rotaAtual.nome, baseXOF, veiculoId: veic, valorXOF: valorAtivo };
  }

  function popularSelectCompleto() {
    const sel = acharSelectRotas();
    if (!sel) return;

    if (sel.options.length < TODAS_V21.length) {
      const atualNome = rotaAtual?.nome;
      sel.innerHTML = GRUPOS_ROTAS_V21.map(
        (g) => `
          <optgroup label="${g.grupo.replace(/"/g, "&quot;")}">
            ${g.rotas
              .map((r) => {
                const esc = r.nome.replace(/"/g, "&quot;");
                const selAttr = r.nome === atualNome ? " selected" : "";
                return `<option value="${r.baseXOF}" data-nome="${esc}"${selAttr}>${r.nome} (${r.baseXOF} XOF)</option>`;
              })
              .join("")}
          </optgroup>
        `
      ).join("");
    }

    if (!sel.dataset.v21Change) {
      sel.dataset.v21Change = "1";
      sel.addEventListener("change", () => {
        const opt = sel.options[sel.selectedIndex];
        if (!opt) return;
        const nome =
          opt.getAttribute("data-nome") ||
          (opt.textContent || "").replace(/\s*\(\d+\s*XOF\)\s*$/i, "").trim();
        const encontrada = TODAS_V21.find((r) => r.nome === nome);
        const base = Number(opt.value) || encontrada?.baseXOF || 225;
        rotaAtual = { nome, baseXOF: base };
        atualizarPrecosNaTela(base);
      });
    }
  }

  function aplicarPedidoNoCartao(info) {
    if (!info || !info.rota) return;
    const btnCancelar = Array.from(document.querySelectorAll("button")).find((b) =>
      /cancelar viagem/i.test((b.textContent || "").trim())
    );
    const cartao = btnCancelar?.closest("div");
    if (!cartao) return;

    const walker = document.createTreeWalker(cartao, NodeFilter.SHOW_TEXT);
    let node;
    while ((node = walker.nextNode())) {
      let t = node.nodeValue || "";
      if (!t.trim()) continue;
      if (/cidade\s*->\s*mercado de bandim/i.test(t)) {
        t = t.replace(/Cidade\s*->\s*Mercado de Bandim/gi, info.rota);
      }
      if (/valor:\s*\d+\s*xof/i.test(t)) {
        t = t.replace(/Valor:\s*\d+\s*XOF/i, `Valor: ${info.valorXOF} XOF`);
      }
      if (t !== node.nodeValue) node.nodeValue = t;
    }
  }

  async function sincronizarSupabase(info) {
    if (!info || !info.rota) return;
    try {
      const rGet = await fetch(
        `${SUPABASE_URL}/rest/v1/viagens_rotagb?status=eq.pendente&order=id.desc&limit=1`,
        {
          headers: {
            apikey: SUPABASE_KEY,
            Authorization: `Bearer ${SUPABASE_KEY}`,
            "Content-Type": "application/json"
          }
        }
      );
      const rows = await rGet.json();
      const ult = Array.isArray(rows) && rows[0] ? rows[0] : null;
      if (!ult || !ult.id) return;

      if (ult.rota !== info.rota || Number(ult.valor_xof) !== Number(info.valorXOF)) {
        await fetch(
          `${SUPABASE_URL}/rest/v1/viagens_rotagb?id=eq.${encodeURIComponent(ult.id)}`,
          {
            method: "PATCH",
            headers: {
              apikey: SUPABASE_KEY,
              Authorization: `Bearer ${SUPABASE_KEY}`,
              "Content-Type": "application/json",
              Prefer: "return=representation"
            },
            body: JSON.stringify({
              rota: info.rota,
              valor_xof: info.valorXOF,
              atualizado_em: new Date().toISOString()
            })
          }
        );
      }
    } catch (_) {}
  }

  async function trocarMotoristaSupabase(avisoEl, btn) {
    if (aLibertar) return;
    aLibertar = true;
    btn.disabled = true;
    try {
      const rGet = await fetch(
        `${SUPABASE_URL}/rest/v1/viagens_rotagb?status=in.(pendente,a_caminho)&order=id.desc&limit=1`,
        {
          headers: {
            apikey: SUPABASE_KEY,
            Authorization: `Bearer ${SUPABASE_KEY}`,
            "Content-Type": "application/json"
          }
        }
      );
      const rows = await rGet.json();
      const v = Array.isArray(rows) && rows[0] ? rows[0] : null;
      if (!v || !v.id) {
        if (avisoEl) {
          avisoEl.style.color = "#92400e";
          avisoEl.textContent = "Nenhuma corrida ativa encontrada para trocar.";
        }
      } else {
        const ant = v.motorista_nome || "motorista anterior";
        await fetch(
          `${SUPABASE_URL}/rest/v1/viagens_rotagb?id=eq.${encodeURIComponent(v.id)}`,
          {
            method: "PATCH",
            headers: {
              apikey: SUPABASE_KEY,
              Authorization: `Bearer ${SUPABASE_KEY}`,
              "Content-Type": "application/json",
              Prefer: "return=representation"
            },
            body: JSON.stringify({
              status: "pendente",
              motorista_id: null,
              motorista_nome: null,
              motorista_telefone: null,
              motorista_veiculo: null,
              motorista_matricula: null,
              atualizado_em: new Date().toISOString()
            })
          }
        );
        if (avisoEl) {
          avisoEl.style.color = "#065f46";
          avisoEl.textContent = `✅ Corrida ${v.codigo_viagem || ""} libertada (${ant} removido).`;
        }
      }
    } catch (e) {
      if (avisoEl) {
        avisoEl.style.color = "#dc2626";
        avisoEl.textContent = `Erro: ${e?.message || "tente novamente."}`;
      }
    } finally {
      aLibertar = false;
      btn.disabled = false;
    }
  }

  function estabilizarBotaoTroca() {
    const btnCancelar = Array.from(document.querySelectorAll("button")).find((b) =>
      /cancelar viagem/i.test((b.textContent || "").trim())
    );
    if (!btnCancelar || !btnCancelar.parentElement) return;

    // Esconde duplicados extras deixando apenas 1 visível sem mexer nos estilos a cada segundo
    const todosTroca = Array.from(document.querySelectorAll("button")).filter((b) => {
      const t = (b.textContent || "").replace(/\s+/g, " ").toLowerCase();
      return t.includes("motorista demorou") || t.includes("tentar outro disponível") || t.includes("tentar outro disponivel");
    });

    if (todosTroca.length > 1) {
      todosTroca.slice(1).forEach((extra) => {
        extra.style.setProperty("display", "none", "important");
      });
    }

    if (todosTroca.length === 0 && !document.getElementById("v21-btn-troca")) {
      const box = document.createElement("div");
      box.id = "v21-box-troca";
      box.style.marginBottom = "10px";
      box.innerHTML = `
        <button
          type="button"
          id="v21-btn-troca"
          style="width:100%;padding:11px 10px;border-radius:10px;border:1px solid #f59e0b;background:#fffbeb;color:#92400e;font-weight:800;font-size:13px;cursor:pointer;"
        >
          🔄 Motorista demorou ou não atende? Tentar outro disponível
        </button>
        <div id="v21-aviso-troca" style="font-size:12px;font-weight:700;margin-top:6px;"></div>
      `;
      btnCancelar.parentElement.insertBefore(box, btnCancelar);
      const btn = box.querySelector("#v21-btn-troca");
      const aviso = box.querySelector("#v21-aviso-troca");
      btn?.addEventListener("click", (e) => {
        e.preventDefault();
        e.stopPropagation();
        trocarMotoristaSupabase(aviso, btn);
      });
    } else {
      const alvoBtn = todosTroca[0] || document.getElementById("v21-btn-troca");
      if (alvoBtn && !alvoBtn.dataset.v21Ligado) {
        alvoBtn.dataset.v21Ligado = "1";
        let aviso = alvoBtn.parentElement?.querySelector("#v21-aviso-troca");
        if (!aviso && alvoBtn.parentElement) {
          aviso = document.createElement("div");
          aviso.id = "v21-aviso-troca";
          aviso.style.fontSize = "12px";
          aviso.style.fontWeight = "700";
          aviso.style.marginTop = "6px";
          alvoBtn.parentElement.insertBefore(aviso, alvoBtn.nextSibling);
        }
        alvoBtn.addEventListener(
          "click",
          (e) => {
            e.preventDefault();
            e.stopPropagation();
            trocarMotoristaSupabase(aviso, alvoBtn);
          },
          true
        );
      }
    }
  }

  document.addEventListener(
    "click",
    (ev) => {
      const btn = ev.target.closest("button");
      if (!btn) return;
      if (/^pedir\s+/i.test((btn.textContent || "").trim())) {
        const sel = acharSelectRotas();
        const opt = sel?.options?.[sel.selectedIndex];
        const nome =
          opt?.getAttribute("data-nome") ||
          (opt?.textContent || "").replace(/\s*\(\d+\s*XOF\)\s*$/i, "").trim() ||
          rotaAtual.nome;
        const base = Number(opt?.value) || rotaAtual.baseXOF || 225;
        rotaAtual = { nome, baseXOF: base };
        pedidoConfirmado = atualizarPrecosNaTela(base);

        [150, 500, 1200].forEach((ms) =>
          setTimeout(() => aplicarPedidoNoCartao(pedidoConfirmado), ms)
        );
        setTimeout(() => sincronizarSupabase(pedidoConfirmado), 700);
      }
    },
    true
  );

  setTimeout(() => {
    popularSelectCompleto();
    estabilizarBotaoTroca();
  }, 300);

  setInterval(() => {
    popularSelectCompleto();
    estabilizarBotaoTroca();
    if (pedidoConfirmado) aplicarPedidoNoCartao(pedidoConfirmado);
  }, 2500);
})();
(function () {
  if (window.__rotaGbTabelaOficialCompletaV15) return;
  window.__rotaGbTabelaOficialCompletaV15 = true;

  const GRUPOS_DGVTT_OFICIAIS = [
    {
      grupo: "📍 Partidas: Centro da Cidade (Praça / Centro)",
      rotas: [
        { nome: "Cidade → Mercado de Bandim", baseXOF: 225 },
        { nome: "Cidade → Cristo Redentor", baseXOF: 250 },
        { nome: "Cidade → Belém / Missira", baseXOF: 325 },
        { nome: "Cidade → Bairro d'Ajuda 1º e 2º fase", baseXOF: 350 },
        { nome: "Cidade → Hospital 3 de Agosto", baseXOF: 375 },
        { nome: "Cidade → Bairro Internacional", baseXOF: 425 },
        { nome: "Cidade → Hotel Emb. América", baseXOF: 200 },
        { nome: "Cidade → Bairro Militar / Prédio Nino", baseXOF: 450 },
        { nome: "Cidade → Bairro Militar Feira", baseXOF: 450 },
        { nome: "Cidade → Bairro Militar Somec", baseXOF: 475 },
        { nome: "Cidade → B. Militar / Terminal TUB", baseXOF: 525 },
        { nome: "Cidade → Brá / Seminário", baseXOF: 550 },
        { nome: "Cidade → Paragem Central", baseXOF: 475 },
        { nome: "Cidade → Guimetal", baseXOF: 525 },
        { nome: "Cidade → São Paulo", baseXOF: 550 },
        { nome: "Cidade → Háfia / Cruzamento", baseXOF: 575 },
        { nome: "Cidade → Paragem Manjaco", baseXOF: 650 },
        { nome: "Cidade → Rotunda do Aeroporto", baseXOF: 675 },
        { nome: "Cidade → Aeroporto", baseXOF: 700 },
        { nome: "Cidade → Base Aérea / PRAKLAS", baseXOF: 750 },
        { nome: "Cidade → Bissalanca Poilão", baseXOF: 800 },
        { nome: "Cidade → Enterramento", baseXOF: 200 },
        { nome: "Cidade → STENACKS / Safim", baseXOF: 950 },
        { nome: "Cidade → ENA (CENFA)", baseXOF: 650 },
        { nome: "Cidade → Bairro Cupul", baseXOF: 575 },
        { nome: "Cidade → Av. Brasil", baseXOF: 700 },
        { nome: "Cidade → Paulo Barros", baseXOF: 775 },
        { nome: "Cidade → Caracol", baseXOF: 175 },
        { nome: "Cidade → Padaria Nhonho", baseXOF: 250 },
        { nome: "Cidade → Zona 7", baseXOF: 275 },
        { nome: "Cidade → Bairro Plano", baseXOF: 325 },
        { nome: "Cidade → Bairro Ministro", baseXOF: 375 },
        { nome: "Cidade → Cuntum Madina", baseXOF: 375 },
        { nome: "Cidade → SHEL Quelelê", baseXOF: 425 },
        { nome: "Cidade → Sobrade", baseXOF: 475 },
        { nome: "Cidade → Quelelê (Entroncamento)", baseXOF: 500 },
        { nome: "Cidade → Ponta Neto", baseXOF: 525 },
        { nome: "Cidade → Bôr / Terminal TUB", baseXOF: 550 },
        { nome: "Cidade → Aldeia SOS", baseXOF: 575 },
        { nome: "Cidade → Cemitério de N'hala", baseXOF: 600 },
        { nome: "Cidade → Bairro Bissack (Ponte Cibe)", baseXOF: 275 },
        { nome: "Cidade → Bissack / Terminal TUB", baseXOF: 325 },
        { nome: "Cidade → Estado Major / QG", baseXOF: 275 },
        { nome: "Cidade → Igreja Católica de Antula", baseXOF: 450 },
        { nome: "Cidade → Pluba / Abílio Santos", baseXOF: 475 },
        { nome: "Cidade → Pefine", baseXOF: 650 },
        { nome: "Cidade → Estádio 24 de Setembro", baseXOF: 800 }
      ]
    },
    {
      grupo: "📍 Partidas: Mercado de Bandim",
      rotas: [
        { nome: "Mercado Bandim → SHEL / Palmeiras", baseXOF: 225 },
        { nome: "Mercado Bandim → Chapa de Bissau", baseXOF: 275 },
        { nome: "Mercado Bandim → Belém / Missira", baseXOF: 275 },
        { nome: "Mercado Bandim → Bairro d'Ajuda", baseXOF: 325 },
        { nome: "Mercado Bandim → Hospital 3 de Agosto", baseXOF: 350 },
        { nome: "Mercado Bandim → Bairro Internacional", baseXOF: 375 },
        { nome: "Mercado Bandim → Embaixada América", baseXOF: 425 },
        { nome: "Mercado Bandim → Bairro Militar Prédio Nino", baseXOF: 450 },
        { nome: "Mercado Bandim → Bairro Militar Mercado", baseXOF: 475 },
        { nome: "Mercado Bandim → Bairro Militar Somec", baseXOF: 525 },
        { nome: "Mercado Bandim → Bº Militar / Terminal TUB", baseXOF: 525 },
        { nome: "Mercado Bandim → Paragem Central", baseXOF: 550 },
        { nome: "Mercado Bandim → Enterramento", baseXOF: 450 },
        { nome: "Mercado Bandim → Seminário Brá", baseXOF: 400 },
        { nome: "Mercado Bandim → Aeroporto", baseXOF: 325 },
        { nome: "Mercado Bandim → Safim", baseXOF: 550 }
      ]
    },
    {
      grupo: "📍 Partidas: Santa Luzia",
      rotas: [
        { nome: "Santa Luzia → Sobrade", baseXOF: 375 },
        { nome: "Santa Luzia → C. Quelelê", baseXOF: 450 }
      ]
    },
    {
      grupo: "📍 Partidas: Caracol & C. Quelelê",
      rotas: [
        { nome: "Caracol → Belém / Missira", baseXOF: 250 },
        { nome: "Caracol → Bº d'Ajuda 1º e 2º Fase", baseXOF: 225 },
        { nome: "Caracol → Bº Internacional", baseXOF: 250 },
        { nome: "Caracol → Hoti Hotel / Embaixada", baseXOF: 350 },
        { nome: "Caracol → Bº Militar / SOMEC", baseXOF: 375 },
        { nome: "Caracol → Paragem Central", baseXOF: 375 },
        { nome: "Caracol → Cruzamento Háfia", baseXOF: 450 },
        { nome: "Caracol → Aeroporto", baseXOF: 525 },
        { nome: "Caracol → Zona 7", baseXOF: 200 },
        { nome: "Caracol → Bº Plano", baseXOF: 200 },
        { nome: "Caracol → Bº Ministros", baseXOF: 250 },
        { nome: "Caracol → C. Madina / Terminal TUB", baseXOF: 375 },
        { nome: "Caracol → Guiné Visão", baseXOF: 200 },
        { nome: "Caracol → Sobrade", baseXOF: 225 },
        { nome: "Caracol → C. Quelelê", baseXOF: 250 },
        { nome: "Caracol → Rotunda 2ª Esquadra", baseXOF: 325 },
        { nome: "Caracol → Pefine Veterinária", baseXOF: 400 },
        { nome: "C. Quelelê → Guiné Visão", baseXOF: 200 },
        { nome: "C. Quelelê → Bº d'Ajuda 1º e 2º Fase", baseXOF: 250 },
        { nome: "C. Quelelê → Belém / Missira", baseXOF: 275 },
        { nome: "C. Quelelê → QG / Mercado", baseXOF: 550 },
        { nome: "C. Quelelê → B. Militar / SOMEC", baseXOF: 250 },
        { nome: "C. Quelelê → Paragem Central", baseXOF: 250 },
        { nome: "C. Quelelê → Cruzamento Háfia", baseXOF: 375 },
        { nome: "C. Quelelê → Háfia", baseXOF: 375 },
        { nome: "C. Quelelê → Av. Brasil", baseXOF: 250 },
        { nome: "C. Quelelê → Pefine", baseXOF: 525 }
      ]
    },
    {
      grupo: "📍 Partidas: Bairro Militar",
      rotas: [
        { nome: "Bairro Militar → Bairro Ajuda", baseXOF: 275 }
      ]
    },
    {
      grupo: "📍 Partidas: Safim, Pluba, ENA & Outros",
      rotas: [
        { nome: "Safim → Centro da Cidade", baseXOF: 950 },
        { nome: "Safim → Mercado Bandim", baseXOF: 550 },
        { nome: "Safim → Bairro Militar", baseXOF: 675 },
        { nome: "Safim → Antula", baseXOF: 775 },
        { nome: "Safim → Pluba", baseXOF: 850 },
        { nome: "Safim → Belém / Missira", baseXOF: 700 },
        { nome: "Safim → Penha", baseXOF: 600 },
        { nome: "Safim → Háfia", baseXOF: 500 },
        { nome: "Pluba → Quelelê", baseXOF: 450 },
        { nome: "Pluba → Enterramento", baseXOF: 550 },
        { nome: "Pluba → Centro Saúde de Luanda", baseXOF: 250 },
        { nome: "ENA → Pluba", baseXOF: 500 },
        { nome: "ENA → Belém / Missira", baseXOF: 350 },
        { nome: "ENA → QG", baseXOF: 550 },
        { nome: "ENA → Pefine", baseXOF: 375 },
        { nome: "ENA → Bôr", baseXOF: 300 },
        { nome: "ENA → Háfia", baseXOF: 250 }
      ]
    }
  ];

  const TODAS_ROTAS_V15 = GRUPOS_DGVTT_OFICIAIS.flatMap((g) => g.rotas);
  const MULTS_V15 = { TAXI: 2.0, PRIVADO: 2.6, MOTO: 1.4 };
  const NOMES_V15 = { TAXI: "Táxi Oficial", PRIVADO: "Carro Privado", MOTO: "Moto-Táxi" };

  window.GRUPOS_ROTAS_DGVTT = GRUPOS_DGVTT_OFICIAIS;
  window.TODAS_ROTAS = TODAS_ROTAS_V15;

  let rotaAtualNome = "";
  let rotaAtualBase = 0;

  function encontrarSelectRotas() {
    return Array.from(document.querySelectorAll("select")).find((s) => {
      const opts = Array.from(s.options || []);
      return opts.some((o) => /->|→|bandim|caracol|safim|quelelê|xof/i.test(o.textContent || ""));
    });
  }

  function calcularPrecos(baseXOF) {
    let veicId = "TAXI";
    const btnPedir = Array.from(document.querySelectorAll("button")).find((b) =>
      /^pedir\s+/i.test((b.textContent || "").trim())
    );
    if (btnPedir) {
      const t = btnPedir.textContent || "";
      if (/carro privado/i.test(t)) veicId = "PRIVADO";
      else if (/moto-táxi|moto táxi/i.test(t)) veicId = "MOTO";
    }

    const vTaxi = Math.round(baseXOF * MULTS_V15.TAXI);
    const vPriv = Math.round(baseXOF * MULTS_V15.PRIVADO);
    const vMoto = Math.round(baseXOF * MULTS_V15.MOTO);
    const precoAtivo = veicId === "PRIVADO" ? vPriv : veicId === "MOTO" ? vMoto : vTaxi;

    document.querySelectorAll("button, div").forEach((el) => {
      const txt = (el.textContent || "").trim();
      if (txt.length > 65) return;
      if (/táxi oficial/i.test(txt) && /\d+\s*xof/i.test(txt)) {
        el.innerHTML = el.innerHTML.replace(/\d+\s*XOF/i, `${vTaxi} XOF`);
      } else if (/carro privado/i.test(txt) && /\d+\s*xof/i.test(txt)) {
        el.innerHTML = el.innerHTML.replace(/\d+\s*XOF/i, `${vPriv} XOF`);
      } else if (/moto-táxi|moto táxi/i.test(txt) && /\d+\s*xof/i.test(txt)) {
        el.innerHTML = el.innerHTML.replace(/\d+\s*XOF/i, `${vMoto} XOF`);
      }
    });

    if (btnPedir && !btnPedir.disabled) {
      btnPedir.textContent = `Pedir ${NOMES_V15[veicId]} · ${precoAtivo} XOF`;
    }

    window.__rotaGbEscolhaOficial = {
      rota: rotaAtualNome,
      baseXOF,
      veiculoId: veicId,
      valorXOF: precoAtivo
    };
  }

  function montarTabelaNoSelect() {
    const sel = encontrarSelectRotas();
    if (!sel) return;

    const totalEsperado = TODAS_ROTAS_V15.length;
    if (sel.options.length !== totalEsperado) {
      const htmlGrupos = GRUPOS_DGVTT_OFICIAIS.map(
        (g) => `
          <optgroup label="${g.grupo.replace(/"/g, "&quot;")}">
            ${g.rotas
              .map((r) => {
                const esc = r.nome.replace(/"/g, "&quot;");
                const selAttr = r.nome === rotaAtualNome ? " selected" : "";
                return `<option value="${r.baseXOF}" data-nome="${esc}"${selAttr}>${r.nome} (${r.baseXOF} XOF)</option>`;
              })
              .join("")}
          </optgroup>
        `
      ).join("");

      sel.innerHTML = htmlGrupos;
    }

    if (!rotaAtualNome && sel.options.length > 0) {
      const opt = sel.options[Math.max(0, sel.selectedIndex)];
      rotaAtualNome = opt?.getAttribute("data-nome") || TODAS_ROTAS_V15[0].nome;
      rotaAtualBase = Number(opt?.value) || TODAS_ROTAS_V15[0].baseXOF;
    }

    if (!sel.dataset.v15TabelaLigada) {
      sel.dataset.v15TabelaLigada = "1";
      sel.addEventListener("change", () => {
        const opt = sel.options[sel.selectedIndex];
        if (!opt) return;
        const nome =
          opt.getAttribute("data-nome") ||
          (opt.textContent || "").replace(/\s*\(\d+\s*XOF\)\s*$/i, "").trim();
        const base = Number(opt.value) || TODAS_ROTAS_V15.find((r) => r.nome === nome)?.baseXOF || 225;
        rotaAtualNome = nome;
        rotaAtualBase = base;
        calcularPrecos(base);
      });
    }

    if (rotaAtualBase > 0) {
      calcularPrecos(rotaAtualBase);
    }
  }

  setTimeout(montarTabelaNoSelect, 300);
  setInterval(montarTabelaNoSelect, 1500);
})();
(function () {
  if (window.__rotaGbTesteRealFinal) return;
  window.__rotaGbTesteRealFinal = true;

  const SUPABASE_URL = "https://ymuldaviwfbcvocfknaw.supabase.co";
  const SUPABASE_KEY = "sb_publishable_1UyOPoQPhgdMWZ4lN6fxgQ_eKNQCop3";

  const GRUPOS_ROTAS_DGVTT = [
    {
      grupo: "📍 Partidas: Centro da Cidade (Praça / Centro)",
      rotas: [
        { nome: "Cidade → Mercado de Bandim", baseXOF: 225 },
        { nome: "Cidade → Cristo Redentor", baseXOF: 250 },
        { nome: "Cidade → Belém / Missira", baseXOF: 325 },
        { nome: "Cidade → Bairro d'Ajuda 1º e 2º fase", baseXOF: 350 },
        { nome: "Cidade → Hospital 3 de Agosto", baseXOF: 375 },
        { nome: "Cidade → Bairro Internacional", baseXOF: 425 },
        { nome: "Cidade → Hotel Emb. América", baseXOF: 200 },
        { nome: "Cidade → Bairro Militar / Prédio Nino", baseXOF: 450 },
        { nome: "Cidade → Bairro Militar Feira", baseXOF: 450 },
        { nome: "Cidade → Bairro Militar Somec", baseXOF: 475 },
        { nome: "Cidade → B. Militar / Terminal TUB", baseXOF: 525 },
        { nome: "Cidade → Brá / Seminário", baseXOF: 550 },
        { nome: "Cidade → Paragem Central", baseXOF: 475 },
        { nome: "Cidade → Guimetal", baseXOF: 525 },
        { nome: "Cidade → São Paulo", baseXOF: 550 },
        { nome: "Cidade → Háfia / Cruzamento", baseXOF: 575 },
        { nome: "Cidade → Paragem Manjaco", baseXOF: 650 },
        { nome: "Cidade → Rotunda do Aeroporto", baseXOF: 675 },
        { nome: "Cidade → Aeroporto", baseXOF: 700 },
        { nome: "Cidade → Base Aérea / PRAKLAS", baseXOF: 750 },
        { nome: "Cidade → Bissalanca Poilão", baseXOF: 800 },
        { nome: "Cidade → Enterramento", baseXOF: 200 },
        { nome: "Cidade → STENACKS / Safim", baseXOF: 950 },
        { nome: "Cidade → ENA (CENFA)", baseXOF: 650 },
        { nome: "Cidade → Bairro Cupul", baseXOF: 575 },
        { nome: "Cidade → Av. Brasil", baseXOF: 700 },
        { nome: "Cidade → Paulo Barros", baseXOF: 775 },
        { nome: "Cidade → Caracol", baseXOF: 175 },
        { nome: "Cidade → Padaria Nhonho", baseXOF: 250 },
        { nome: "Cidade → Zona 7", baseXOF: 275 },
        { nome: "Cidade → Bairro Plano", baseXOF: 325 },
        { nome: "Cidade → Bairro Ministro", baseXOF: 375 },
        { nome: "Cidade → Cuntum Madina", baseXOF: 375 },
        { nome: "Cidade → SHEL Quelelê", baseXOF: 425 },
        { nome: "Cidade → Sobrade", baseXOF: 475 },
        { nome: "Cidade → Quelelê (Entroncamento)", baseXOF: 500 },
        { nome: "Cidade → Ponta Neto", baseXOF: 525 },
        { nome: "Cidade → Bôr / Terminal TUB", baseXOF: 550 },
        { nome: "Cidade → Aldeia SOS", baseXOF: 575 },
        { nome: "Cidade → Cemitério de N'hala", baseXOF: 600 },
        { nome: "Cidade → Bairro Bissack (Ponte Cibe)", baseXOF: 275 },
        { nome: "Cidade → Bissack / Terminal TUB", baseXOF: 325 },
        { nome: "Cidade → Estado Major / QG", baseXOF: 275 },
        { nome: "Cidade → Igreja Católica de Antula", baseXOF: 450 },
        { nome: "Cidade → Pluba / Abílio Santos", baseXOF: 475 },
        { nome: "Cidade → Pefine", baseXOF: 650 },
        { nome: "Cidade → Estádio 24 de Setembro", baseXOF: 800 }
      ]
    },
    {
      grupo: "📍 Partidas: Mercado de Bandim",
      rotas: [
        { nome: "Mercado Bandim → SHEL / Palmeiras", baseXOF: 225 },
        { nome: "Mercado Bandim → Chapa de Bissau", baseXOF: 275 },
        { nome: "Mercado Bandim → Belém / Missira", baseXOF: 275 },
        { nome: "Mercado Bandim → Bairro d'Ajuda", baseXOF: 325 },
        { nome: "Mercado Bandim → Hospital 3 de Agosto", baseXOF: 350 },
        { nome: "Mercado Bandim → Bairro Internacional", baseXOF: 375 },
        { nome: "Mercado Bandim → Embaixada América", baseXOF: 425 },
        { nome: "Mercado Bandim → Bairro Militar Prédio Nino", baseXOF: 450 },
        { nome: "Mercado Bandim → Bairro Militar Mercado", baseXOF: 475 },
        { nome: "Mercado Bandim → Bairro Militar Somec", baseXOF: 525 },
        { nome: "Mercado Bandim → Bº Militar / Terminal TUB", baseXOF: 525 },
        { nome: "Mercado Bandim → Paragem Central", baseXOF: 550 },
        { nome: "Mercado Bandim → Enterramento", baseXOF: 450 },
        { nome: "Mercado Bandim → Seminário Brá", baseXOF: 400 },
        { nome: "Mercado Bandim → Aeroporto", baseXOF: 325 },
        { nome: "Mercado Bandim → Safim", baseXOF: 550 }
      ]
    },
    {
      grupo: "📍 Partidas: Santa Luzia",
      rotas: [
        { nome: "Santa Luzia → Sobrade", baseXOF: 375 },
        { nome: "Santa Luzia → C. Quelelê", baseXOF: 450 }
      ]
    },
    {
      grupo: "📍 Partidas: Caracol & C. Quelelê",
      rotas: [
        { nome: "Caracol → Belém / Missira", baseXOF: 250 },
        { nome: "Caracol → Bº d'Ajuda 1º e 2º Fase", baseXOF: 225 },
        { nome: "Caracol → Bº Internacional", baseXOF: 250 },
        { nome: "Caracol → Hoti Hotel / Embaixada", baseXOF: 350 },
        { nome: "Caracol → Bº Militar / SOMEC", baseXOF: 375 },
        { nome: "Caracol → Paragem Central", baseXOF: 375 },
        { nome: "Caracol → Cruzamento Háfia", baseXOF: 450 },
        { nome: "Caracol → Aeroporto", baseXOF: 525 },
        { nome: "Caracol → Zona 7", baseXOF: 200 },
        { nome: "Caracol → Bº Plano", baseXOF: 200 },
        { nome: "Caracol → Bº Ministros", baseXOF: 250 },
        { nome: "Caracol → C. Madina / Terminal TUB", baseXOF: 375 },
        { nome: "Caracol → Guiné Visão", baseXOF: 200 },
        { nome: "Caracol → Sobrade", baseXOF: 225 },
        { nome: "Caracol → C. Quelelê", baseXOF: 250 },
        { nome: "Caracol → Rotunda 2ª Esquadra", baseXOF: 325 },
        { nome: "Caracol → Pefine Veterinária", baseXOF: 400 },
        { nome: "C. Quelelê → Guiné Visão", baseXOF: 200 },
        { nome: "C. Quelelê → Bº d'Ajuda 1º e 2º Fase", baseXOF: 250 },
        { nome: "C. Quelelê → Belém / Missira", baseXOF: 275 },
        { nome: "C. Quelelê → QG / Mercado", baseXOF: 550 },
        { nome: "C. Quelelê → B. Militar / SOMEC", baseXOF: 250 },
        { nome: "C. Quelelê → Paragem Central", baseXOF: 250 },
        { nome: "C. Quelelê → Cruzamento Háfia", baseXOF: 375 },
        { nome: "C. Quelelê → Háfia", baseXOF: 375 },
        { nome: "C. Quelelê → Av. Brasil", baseXOF: 250 },
        { nome: "C. Quelelê → Pefine", baseXOF: 525 }
      ]
    },
    {
      grupo: "📍 Partidas: Bairro Militar",
      rotas: [
        { nome: "Bairro Militar → Bairro Ajuda", baseXOF: 275 }
      ]
    },
    {
      grupo: "📍 Partidas: Safim, Pluba, ENA & Outros",
      rotas: [
        { nome: "Safim → Centro da Cidade", baseXOF: 950 },
        { nome: "Safim → Mercado Bandim", baseXOF: 550 },
        { nome: "Safim → Bairro Militar", baseXOF: 675 },
        { nome: "Safim → Antula", baseXOF: 775 },
        { nome: "Safim → Pluba", baseXOF: 850 },
        { nome: "Safim → Belém / Missira", baseXOF: 700 },
        { nome: "Safim → Penha", baseXOF: 600 },
        { nome: "Safim → Háfia", baseXOF: 500 },
        { nome: "Pluba → Quelelê", baseXOF: 450 },
        { nome: "Pluba → Enterramento", baseXOF: 550 },
        { nome: "Pluba → Centro Saúde de Luanda", baseXOF: 250 },
        { nome: "ENA → Pluba", baseXOF: 500 },
        { nome: "ENA → Belém / Missira", baseXOF: 350 },
        { nome: "ENA → QG", baseXOF: 550 },
        { nome: "ENA → Pefine", baseXOF: 375 },
        { nome: "ENA → Bôr", baseXOF: 300 },
        { nome: "ENA → Háfia", baseXOF: 250 }
      ]
    }
  ];

  const TODAS_ROTAS = GRUPOS_ROTAS_DGVTT.flatMap((g) => g.rotas);
  let rotaEscolhida = TODAS_ROTAS[0];
  let pedidoFeito = null;
  let trocando = false;

  function ehSelectDeRotas(sel) {
    if (!sel || !sel.options) return false;
    const texto = Array.from(sel.options).map((o) => o.textContent || "").join(" ");
    return /->|→|bandim|caracol|quelelê|safim|militar|xof/i.test(texto);
  }

  function atualizarPrecosNaTela(baseXOF) {
    // Deteta automaticamente se a tela usa multiplicadores 2.0/2.6/1.4 ou 1.0/1.3/0.7
    const usaDobro = Array.from(document.querySelectorAll("button")).some((b) =>
      /^pedir\s+(táxi|carro|moto)/i.test((b.textContent || "").trim())
    );
    const vTaxi = Math.round(baseXOF * (usaDobro ? 2.0 : 1.0));
    const vPriv = Math.round(baseXOF * (usaDobro ? 2.6 : 1.3));
    const vMoto = Math.round(baseXOF * (usaDobro ? 1.4 : 0.7));

    document.querySelectorAll("button, div").forEach((el) => {
      const txt = (el.textContent || "").trim();
      if (txt.length > 65) return;
      if (/táxi oficial/i.test(txt) && /\d+\s*xof/i.test(txt)) {
        el.innerHTML = el.innerHTML.replace(/\d+\s*XOF/i, `${vTaxi} XOF`);
      } else if (/carro privado/i.test(txt) && /\d+\s*xof/i.test(txt)) {
        el.innerHTML = el.innerHTML.replace(/\d+\s*XOF/i, `${vPriv} XOF`);
      } else if (/moto-táxi|moto táxi/i.test(txt) && /\d+\s*xof/i.test(txt)) {
        el.innerHTML = el.innerHTML.replace(/\d+\s*XOF/i, `${vMoto} XOF`);
      }
    });

    const btnPedir = Array.from(document.querySelectorAll("button")).find((b) =>
      /^pedir\s+/i.test((b.textContent || "").trim())
    );
    if (btnPedir && !btnPedir.disabled) {
      const t = btnPedir.textContent || "";
      const val = /carro privado/i.test(t) ? vPriv : /moto/i.test(t) ? vMoto : vTaxi;
      btnPedir.textContent = t.replace(/\d+\s*XOF/i, `${val} XOF`);
    }

    return { rota: rotaEscolhida.nome, baseXOF, valorXOF: vTaxi };
  }

  function preencherSelectsRotas() {
    document.querySelectorAll("select").forEach((sel) => {
      if (!ehSelectDeRotas(sel)) return;

      if (sel.options.length < TODAS_ROTAS.length) {
        const atual = rotaEscolhida?.nome;
        sel.innerHTML = GRUPOS_ROTAS_DGVTT.map(
          (g) => `
            <optgroup label="${g.grupo.replace(/"/g, "&quot;")}">
              ${g.rotas
                .map((r) => {
                  const esc = r.nome.replace(/"/g, "&quot;");
                  const isSel = r.nome === atual ? " selected" : "";
                  return `<option value="${r.baseXOF}" data-nome="${esc}"${isSel}>${r.nome} (${r.baseXOF} XOF)</option>`;
                })
                .join("")}
            </optgroup>
          `
        ).join("");
      }

      if (!sel.dataset.rotagbLigado) {
        sel.dataset.rotagbLigado = "1";
        sel.addEventListener("change", () => {
          const opt = sel.options[sel.selectedIndex];
          if (!opt) return;
          const nome =
            opt.getAttribute("data-nome") ||
            (opt.textContent || "").replace(/\s*\(\d+\s*XOF\)\s*$/i, "").trim();
          const base = Number(opt.value) || TODAS_ROTAS.find((r) => r.nome === nome)?.baseXOF || 225;
          rotaEscolhida = { nome, baseXOF: base };
          atualizarPrecosNaTela(base);
        });
      }
    });
  }

  function atualizarCartaoAtivo(info) {
    if (!info || !info.rota) return;
    const btnCancelar = Array.from(document.querySelectorAll("button")).find((b) =>
      /cancelar viagem/i.test((b.textContent || "").trim())
    );
    const cartao = btnCancelar?.closest("div");
    if (!cartao) return;

    const walker = document.createTreeWalker(cartao, NodeFilter.SHOW_TEXT);
    let node;
    while ((node = walker.nextNode())) {
      let t = node.nodeValue || "";
      if (!t.trim()) continue;
      if (/cidade\s*->\s*mercado de bandim/i.test(t)) {
        t = t.replace(/Cidade\s*->\s*Mercado de Bandim/gi, info.rota);
      }
      if (t !== node.nodeValue) node.nodeValue = t;
    }
  }

  async function corrigirNoSupabase(info) {
    if (!info || !info.rota) return;
    try {
      const rGet = await fetch(
        `${SUPABASE_URL}/rest/v1/viagens_rotagb?status=eq.pendente&order=id.desc&limit=1`,
        {
          headers: {
            apikey: SUPABASE_KEY,
            Authorization: `Bearer ${SUPABASE_KEY}`,
            "Content-Type": "application/json"
          }
        }
      );
      const rows = await rGet.json();
      const ult = Array.isArray(rows) && rows[0] ? rows[0] : null;
      if (!ult || !ult.id || ult.rota === info.rota) return;

      await fetch(
        `${SUPABASE_URL}/rest/v1/viagens_rotagb?id=eq.${encodeURIComponent(ult.id)}`,
        {
          method: "PATCH",
          headers: {
            apikey: SUPABASE_KEY,
            Authorization: `Bearer ${SUPABASE_KEY}`,
            "Content-Type": "application/json",
            Prefer: "return=representation"
          },
          body: JSON.stringify({
            rota: info.rota,
            atualizado_em: new Date().toISOString()
          })
        }
      );
    } catch (_) {}
  }

  async function trocarMotorista(btn, aviso) {
    if (trocando) return;
    trocando = true;
    btn.disabled = true;
    try {
      const rGet = await fetch(
        `${SUPABASE_URL}/rest/v1/viagens_rotagb?status=in.(pendente,a_caminho)&order=id.desc&limit=1`,
        {
          headers: {
            apikey: SUPABASE_KEY,
            Authorization: `Bearer ${SUPABASE_KEY}`,
            "Content-Type": "application/json"
          }
        }
      );
      const rows = await rGet.json();
      const v = Array.isArray(rows) && rows[0] ? rows[0] : null;
      if (!v || !v.id) {
        if (aviso) {
          aviso.style.color = "#92400e";
          aviso.textContent = "Nenhuma corrida ativa encontrada.";
        }
      } else {
        const ant = v.motorista_nome || "motorista anterior";
        await fetch(
          `${SUPABASE_URL}/rest/v1/viagens_rotagb?id=eq.${encodeURIComponent(v.id)}`,
          {
            method: "PATCH",
            headers: {
              apikey: SUPABASE_KEY,
              Authorization: `Bearer ${SUPABASE_KEY}`,
              "Content-Type": "application/json",
              Prefer: "return=representation"
            },
            body: JSON.stringify({
              status: "pendente",
              motorista_id: null,
              motorista_nome: null,
              motorista_telefone: null,
              motorista_veiculo: null,
              motorista_matricula: null,
              atualizado_em: new Date().toISOString()
            })
          }
        );
        if (aviso) {
          aviso.style.color = "#065f46";
          aviso.textContent = `✅ Corrida ${v.codigo_viagem || ""} libertada (${ant} removido).`;
        }
      }
    } catch (e) {
      if (aviso) {
        aviso.style.color = "#dc2626";
        aviso.textContent = `Erro: ${e?.message || "tente novamente."}`;
      }
    } finally {
      trocando = false;
      btn.disabled = false;
    }
  }

  function garantirBotaoTroca() {
    if (document.getElementById("rotagb-btn-trocar-final")) return;
    const btnCancelar = Array.from(document.querySelectorAll("button")).find((b) =>
      /cancelar viagem/i.test((b.textContent || "").trim())
    );
    if (!btnCancelar || !btnCancelar.parentElement) return;

    const wrap = document.createElement("div");
    wrap.style.marginBottom = "10px";
    wrap.innerHTML = `
      <button
        type="button"
        id="rotagb-btn-trocar-final"
        style="width:100%;padding:11px 10px;border-radius:10px;border:1px solid #f59e0b;background:#fffbeb;color:#92400e;font-weight:800;font-size:13px;cursor:pointer;"
      >
        🔄 Motorista demorou ou não atende? Tentar outro disponível
      </button>
      <div id="rotagb-aviso-trocar-final" style="font-size:12px;font-weight:700;margin-top:6px;"></div>
    `;
    btnCancelar.parentElement.insertBefore(wrap, btnCancelar);

    const btn = wrap.querySelector("#rotagb-btn-trocar-final");
    const aviso = wrap.querySelector("#rotagb-aviso-trocar-final");
    btn?.addEventListener("click", (e) => {
      e.preventDefault();
      e.stopPropagation();
      trocarMotorista(btn, aviso);
    });
  }

  document.addEventListener(
    "click",
    (ev) => {
      const btn = ev.target.closest("button");
      if (!btn) return;
      const txt = (btn.textContent || "").replace(/\s+/g, " ").trim();
      if (/pagar\s*&\s*pedir\s*viagem|^pedir\s+/i.test(txt)) {
        const sel = Array.from(document.querySelectorAll("select")).find(ehSelectDeRotas);
        const opt = sel?.options?.[sel.selectedIndex];
        const nome =
          opt?.getAttribute("data-nome") ||
          (opt?.textContent || "").replace(/\s*\(\d+\s*XOF\)\s*$/i, "").trim() ||
          rotaEscolhida.nome;
        const base = Number(opt?.value) || rotaEscolhida.baseXOF || 225;
        rotaEscolhida = { nome, baseXOF: base };
        pedidoFeito = atualizarPrecosNaTela(base);

        [250, 750].forEach((ms) => setTimeout(() => atualizarCartaoAtivo(pedidoFeito), ms));
        setTimeout(() => corrigirNoSupabase(pedidoFeito), 850);
      }
    },
    true
  );

  preencherSelectsRotas();
  setTimeout(() => {
    preencherSelectsRotas();
    garantirBotaoTroca();
  }, 300);
  setInterval(() => {
    preencherSelectsRotas();
    garantirBotaoTroca();
    if (pedidoFeito) atualizarCartaoAtivo(pedidoFeito);
  }, 1500);
})();
(function () {
  if (window.__rotaGbForcarTodasZonasDOM) return;
  window.__rotaGbForcarTodasZonasDOM = true;

  const GRUPOS = [
    {
      grupo: "📍 Partidas: Centro da Cidade (Praça / Centro)",
      rotas: [
        { nome: "Cidade → Mercado de Bandim", baseXOF: 225 },
        { nome: "Cidade → Cristo Redentor", baseXOF: 250 },
        { nome: "Cidade → Belém / Missira", baseXOF: 325 },
        { nome: "Cidade → Bairro d'Ajuda 1º e 2º fase", baseXOF: 350 },
        { nome: "Cidade → Hospital 3 de Agosto", baseXOF: 375 },
        { nome: "Cidade → Bairro Internacional", baseXOF: 425 },
        { nome: "Cidade → Hotel Emb. América", baseXOF: 200 },
        { nome: "Cidade → Bairro Militar / Prédio Nino", baseXOF: 450 },
        { nome: "Cidade → Bairro Militar Feira", baseXOF: 450 },
        { nome: "Cidade → Bairro Militar Somec", baseXOF: 475 },
        { nome: "Cidade → B. Militar / Terminal TUB", baseXOF: 525 },
        { nome: "Cidade → Brá / Seminário", baseXOF: 550 },
        { nome: "Cidade → Paragem Central", baseXOF: 475 },
        { nome: "Cidade → Guimetal", baseXOF: 525 },
        { nome: "Cidade → São Paulo", baseXOF: 550 },
        { nome: "Cidade → Háfia / Cruzamento", baseXOF: 575 },
        { nome: "Cidade → Paragem Manjaco", baseXOF: 650 },
        { nome: "Cidade → Rotunda do Aeroporto", baseXOF: 675 },
        { nome: "Cidade → Aeroporto", baseXOF: 700 },
        { nome: "Cidade → Base Aérea / PRAKLAS", baseXOF: 750 },
        { nome: "Cidade → Bissalanca Poilão", baseXOF: 800 },
        { nome: "Cidade → Enterramento", baseXOF: 200 },
        { nome: "Cidade → STENACKS / Safim", baseXOF: 950 },
        { nome: "Cidade → ENA (CENFA)", baseXOF: 650 },
        { nome: "Cidade → Bairro Cupul", baseXOF: 575 },
        { nome: "Cidade → Av. Brasil", baseXOF: 700 },
        { nome: "Cidade → Paulo Barros", baseXOF: 775 },
        { nome: "Cidade → Caracol", baseXOF: 175 },
        { nome: "Cidade → Padaria Nhonho", baseXOF: 250 },
        { nome: "Cidade → Zona 7", baseXOF: 275 },
        { nome: "Cidade → Bairro Plano", baseXOF: 325 },
        { nome: "Cidade → Bairro Ministro", baseXOF: 375 },
        { nome: "Cidade → Cuntum Madina", baseXOF: 375 },
        { nome: "Cidade → SHEL Quelelê", baseXOF: 425 },
        { nome: "Cidade → Sobrade", baseXOF: 475 },
        { nome: "Cidade → Quelelê (Entroncamento)", baseXOF: 500 },
        { nome: "Cidade → Ponta Neto", baseXOF: 525 },
        { nome: "Cidade → Bôr / Terminal TUB", baseXOF: 550 },
        { nome: "Cidade → Aldeia SOS", baseXOF: 575 },
        { nome: "Cidade → Cemitério de N'hala", baseXOF: 600 },
        { nome: "Cidade → Bairro Bissack (Ponte Cibe)", baseXOF: 275 },
        { nome: "Cidade → Bissack / Terminal TUB", baseXOF: 325 },
        { nome: "Cidade → Estado Major / QG", baseXOF: 275 },
        { nome: "Cidade → Igreja Católica de Antula", baseXOF: 450 },
        { nome: "Cidade → Pluba / Abílio Santos", baseXOF: 475 },
        { nome: "Cidade → Pefine", baseXOF: 650 },
        { nome: "Cidade → Estádio 24 de Setembro", baseXOF: 800 }
      ]
    },
    {
      grupo: "📍 Partidas: Mercado de Bandim",
      rotas: [
        { nome: "Mercado Bandim → SHEL / Palmeiras", baseXOF: 225 },
        { nome: "Mercado Bandim → Chapa de Bissau", baseXOF: 275 },
        { nome: "Mercado Bandim → Belém / Missira", baseXOF: 275 },
        { nome: "Mercado Bandim → Bairro d'Ajuda", baseXOF: 325 },
        { nome: "Mercado Bandim → Hospital 3 de Agosto", baseXOF: 350 },
        { nome: "Mercado Bandim → Bairro Internacional", baseXOF: 375 },
        { nome: "Mercado Bandim → Embaixada América", baseXOF: 425 },
        { nome: "Mercado Bandim → Bairro Militar Prédio Nino", baseXOF: 450 },
        { nome: "Mercado Bandim → Bairro Militar Mercado", baseXOF: 475 },
        { nome: "Mercado Bandim → Bairro Militar Somec", baseXOF: 525 },
        { nome: "Mercado Bandim → Bº Militar / Terminal TUB", baseXOF: 525 },
        { nome: "Mercado Bandim → Paragem Central", baseXOF: 550 },
        { nome: "Mercado Bandim → Enterramento", baseXOF: 450 },
        { nome: "Mercado Bandim → Seminário Brá", baseXOF: 400 },
        { nome: "Mercado Bandim → Aeroporto", baseXOF: 325 },
        { nome: "Mercado Bandim → Safim", baseXOF: 550 }
      ]
    },
    {
      grupo: "📍 Partidas: Santa Luzia",
      rotas: [
        { nome: "Santa Luzia → Sobrade", baseXOF: 375 },
        { nome: "Santa Luzia → C. Quelelê", baseXOF: 450 }
      ]
    },
    {
      grupo: "📍 Partidas: Caracol & C. Quelelê",
      rotas: [
        { nome: "Caracol → Belém / Missira", baseXOF: 250 },
        { nome: "Caracol → Bº d'Ajuda 1º e 2º Fase", baseXOF: 225 },
        { nome: "Caracol → Bº Internacional", baseXOF: 250 },
        { nome: "Caracol → Hoti Hotel / Embaixada", baseXOF: 350 },
        { nome: "Caracol → Bº Militar / SOMEC", baseXOF: 375 },
        { nome: "Caracol → Paragem Central", baseXOF: 375 },
        { nome: "Caracol → Cruzamento Háfia", baseXOF: 450 },
        { nome: "Caracol → Aeroporto", baseXOF: 525 },
        { nome: "Caracol → Zona 7", baseXOF: 200 },
        { nome: "Caracol → Bº Plano", baseXOF: 200 },
        { nome: "Caracol → Bº Ministros", baseXOF: 250 },
        { nome: "Caracol → C. Madina / Terminal TUB", baseXOF: 375 },
        { nome: "Caracol → Guiné Visão", baseXOF: 200 },
        { nome: "Caracol → Sobrade", baseXOF: 225 },
        { nome: "Caracol → C. Quelelê", baseXOF: 250 },
        { nome: "Caracol → Rotunda 2ª Esquadra", baseXOF: 325 },
        { nome: "Caracol → Pefine Veterinária", baseXOF: 400 },
        { nome: "C. Quelelê → Guiné Visão", baseXOF: 200 },
        { nome: "C. Quelelê → Bº d'Ajuda 1º e 2º Fase", baseXOF: 250 },
        { nome: "C. Quelelê → Belém / Missira", baseXOF: 275 },
        { nome: "C. Quelelê → QG / Mercado", baseXOF: 550 },
        { nome: "C. Quelelê → B. Militar / SOMEC", baseXOF: 250 },
        { nome: "C. Quelelê → Paragem Central", baseXOF: 250 },
        { nome: "C. Quelelê → Cruzamento Háfia", baseXOF: 375 },
        { nome: "C. Quelelê → Háfia", baseXOF: 375 },
        { nome: "C. Quelelê → Av. Brasil", baseXOF: 250 },
        { nome: "C. Quelelê → Pefine", baseXOF: 525 }
      ]
    },
    {
      grupo: "📍 Partidas: Bairro Militar",
      rotas: [
        { nome: "Bairro Militar → Bairro Ajuda", baseXOF: 275 }
      ]
    },
    {
      grupo: "📍 Partidas: Safim, Pluba, ENA & Outros",
      rotas: [
        { nome: "Safim → Centro da Cidade", baseXOF: 950 },
        { nome: "Safim → Mercado Bandim", baseXOF: 550 },
        { nome: "Safim → Bairro Militar", baseXOF: 675 },
        { nome: "Safim → Antula", baseXOF: 775 },
        { nome: "Safim → Pluba", baseXOF: 850 },
        { nome: "Safim → Belém / Missira", baseXOF: 700 },
        { nome: "Safim → Penha", baseXOF: 600 },
        { nome: "Safim → Háfia", baseXOF: 500 },
        { nome: "Pluba → Quelelê", baseXOF: 450 },
        { nome: "Pluba → Enterramento", baseXOF: 550 },
        { nome: "Pluba → Centro Saúde de Luanda", baseXOF: 250 },
        { nome: "ENA → Pluba", baseXOF: 500 },
        { nome: "ENA → Belém / Missira", baseXOF: 350 },
        { nome: "ENA → QG", baseXOF: 550 },
        { nome: "ENA → Pefine", baseXOF: 375 },
        { nome: "ENA → Bôr", baseXOF: 300 },
        { nome: "ENA → Háfia", baseXOF: 250 }
      ]
    }
  ];

  const TOTAL = GRUPOS.reduce((acc, g) => acc + g.rotas.length, 0);

  function injetarComNodosDOM() {
    document.querySelectorAll("select").forEach((sel) => {
      const optsAtuais = Array.from(sel.options || []);
      const ehRota = optsAtuais.some((o) =>
        /->|→|bandim|caracol|quelelê|safim|militar|xof/i.test(o.textContent || "")
      );
      if (!ehRota || sel.options.length >= TOTAL) return;

      const valorAnterior = sel.value;
      sel.length = 0;
      sel.innerHTML = "";

      GRUPOS.forEach((g) => {
        const grp = document.createElement("optgroup");
        grp.label = g.grupo;

        g.rotas.forEach((r) => {
          const opt = document.createElement("option");
          opt.value = String(r.baseXOF);
          opt.textContent = `${r.nome} (${r.baseXOF} XOF)`;
          opt.setAttribute("data-nome", r.nome);
          grp.appendChild(opt);
        });

        sel.appendChild(grp);
      });

      if (valorAnterior) {
        const match = Array.from(sel.options).find((o) => o.value === valorAnterior);
        if (match) sel.value = match.value;
      }

      sel.dispatchEvent(new Event("change", { bubbles: true }));
    });
  }

  injetarComNodosDOM();
  setTimeout(injetarComNodosDOM, 400);
  setInterval(injetarComNodosDOM, 2000);
})();
