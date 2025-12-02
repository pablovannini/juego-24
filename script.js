class Juego24 {
    constructor() {
        this.mazo = [];
        this.cartasActuales = [];
        this.cartasUsadas = [];
        this.combinacionesResueltas = 0;
        this.inicializarMazo();
    }

    inicializarMazo() {
        this.mazo = [];
        const palos = ['🍃', '🍷', '⚔️', '🪙'];
        const nombresPalos = ['Basto', 'Copa', 'Espada', 'Oro'];
        
        for (let i = 0; i < palos.length; i++) {
            for (let valor = 1; valor <= 12; valor++) {
                this.mazo.push({
                    valor: valor,
                    palo: palos[i],
                    nombrePalo: nombresPalos[i]
                });
            }
        }
        this.barajarMazo();
    }

    barajarMazo() {
        for (let i = this.mazo.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [this.mazo[i], this.mazo[j]] = [this.mazo[j], this.mazo[i]];
        }
    }

    repartirCartas() {
        if (this.mazo.length < 4) {
            return false;
        }

        this.cartasActuales = this.mazo.splice(0, 4);
        this.cartasUsadas.push(...this.cartasActuales);
        return true;
    }

    obtenerValoresCartas() {
        return this.cartasActuales.map(carta => carta.valor);
    }

    // Validar la solución del usuario
    validarSolucionUsuario(expresion) {
        try {
            // Extraer números de la expresión
            const numerosIngresados = expresion.match(/\d+/g).map(Number);
            const numerosCartas = this.obtenerValoresCartas();
            
            // Verificar que se usen exactamente los números de las cartas
            if (!numerosIngresados || numerosIngresados.length !== 4) {
                return { valido: false, error: 'Debes usar exactamente 4 números' };
            }

            // Crear copias para verificar
            const numerosCartasCopy = [...numerosCartas].sort((a, b) => a - b);
            const numerosIngresadosCopy = [...numerosIngresados].sort((a, b) => a - b);

            // Verificar que los números coincidan
            for (let i = 0; i < 4; i++) {
                if (numerosCartasCopy[i] !== numerosIngresadosCopy[i]) {
                    return { valido: false, error: 'No estás usando los números correctos de las cartas' };
                }
            }

            // Reemplazar × y x por * para evaluación, y ÷ por /
            const expresionEval = expresion
                .replace(/×/g, '*')
                .replace(/x/gi, '*')
                .replace(/÷/g, '/');
            
            // Verificar que solo contenga caracteres permitidos (incluyendo paréntesis)
            if (!/^[0-9+\-*/().\s]+$/.test(expresionEval)) {
                return { valido: false, error: 'Solo se permiten números, operadores +, -, ×, ÷ y paréntesis' };
            }

            // Evaluar la expresión
            const resultado = eval(expresionEval);
            
            if (Math.abs(resultado - 24) < 0.0001) {
                return { valido: true, resultado: resultado };
            } else {
                return { valido: false, error: `El resultado es ${resultado}, no 24` };
            }

        } catch (error) {
            return { valido: false, error: 'Expresión matemática inválida: ' + error.message };
        }
    }

    // Algoritmo para verificar si se puede llegar a 24
    puedeLlegarA24(numeros) {
        function resolver(nums) {
            if (nums.length === 1) {
                if (Math.abs(nums[0] - 24) < 0.0001) {
                    return nums[0].toString();
                }
                return null;
            }

            for (let i = 0; i < nums.length; i++) {
                for (let j = 0; j < nums.length; j++) {
                    if (i === j) continue;
                    
                    const restantes = [];
                    for (let k = 0; k < nums.length; k++) {
                        if (k !== i && k !== j) restantes.push(nums[k]);
                    }
                    
                    // Probar todas las operaciones
                    const operaciones = [
                        { op: '+', val: nums[i] + nums[j] },
                        { op: '-', val: nums[i] - nums[j] },
                        { op: '×', val: nums[i] * nums[j] },
                        { op: '÷', val: nums[j] !== 0 ? nums[i] / nums[j] : null }
                    ];

                    for (let operacion of operaciones) {
                        if (operacion.val === null) continue;
                        
                        const resultado = resolver([operacion.val, ...restantes]);
                        if (resultado) {
                            if (restantes.length === 0) {
                                return `(${nums[i]} ${operacion.op} ${nums[j]})`;
                            } else {
                                return `(${nums[i]} ${operacion.op} ${nums[j]}) = ${operacion.val} → ${resultado}`;
                            }
                        }
                    }
                }
            }
            return null;
        }

        return resolver(numeros);
    }

    obtenerSolucion() {
        const numeros = this.obtenerValoresCartas();
        return this.puedeLlegarA24(numeros);
    }

    reiniciar() {
        this.inicializarMazo();
        this.cartasActuales = [];
        this.cartasUsadas = [];
        this.combinacionesResueltas = 0;
    }
}

// Variables globales
const juego = new Juego24();
let juegoActivo = false;

// Funciones de UI
function actualizarUI() {
    const cardsContainer = document.getElementById('cardsContainer');
    const remainingCards = document.getElementById('remainingCards');
    const solvedCombinations = document.getElementById('solvedCombinations');
    const message = document.getElementById('message');
    const solution = document.getElementById('solution');
    const drawBtn = document.getElementById('drawBtn');
    const helpBtn = document.getElementById('helpBtn');
    const reshuffleBtn = document.getElementById('reshuffleBtn');
    const userInput = document.getElementById('userInput');
    const validateBtn = document.getElementById('validateBtn');

    // Actualizar cartas
    cardsContainer.innerHTML = '';
    juego.cartasActuales.forEach(carta => {
        const cardElement = document.createElement('div');
        cardElement.className = 'card';
        cardElement.innerHTML = `
            <div>${carta.valor}</div>
            <div class="card-suit">${carta.palo}</div>
            <div style="transform: rotate(180deg);">${carta.valor}</div>
        `;
        cardsContainer.appendChild(cardElement);
    });

    // Actualizar estadísticas
    remainingCards.textContent = juego.mazo.length;
    solvedCombinations.textContent = juego.combinacionesResueltas;

    // Actualizar estado de botones y input
    drawBtn.disabled = !juegoActivo || juego.mazo.length < 4;
    helpBtn.disabled = !juegoActivo || juego.cartasActuales.length === 0;
    reshuffleBtn.disabled = !juegoActivo;
    userInput.disabled = !juegoActivo || juego.cartasActuales.length === 0;
    validateBtn.disabled = !juegoActivo || juego.cartasActuales.length === 0;

    // Limpiar input
    if (!juegoActivo) {
        userInput.value = '';
    }

    // Ocultar solución
    solution.style.display = 'none';
}

function startGame() {
    juegoActivo = true;
    juego.reiniciar();
    
    if (!juego.repartirCartas()) {
        showMessage('No hay suficientes cartas para empezar', 'error');
        return;
    }

    const solucion = juego.obtenerSolucion();
    if (!solucion) {
        showMessage('Estas cartas no tienen solución. Dando nuevas cartas...', 'error');
        setTimeout(drawCards, 2000);
        return;
    }

    showMessage('¡Encuentra la combinación para llegar a 24! Ingresa tu solución arriba.', 'success');
    actualizarUI();
}

function drawCards() {
    if (!juego.repartirCartas()) {
        showMessage('¡No quedan más cartas en el mazo!', 'error');
        juegoActivo = false;
        actualizarUI();
        return;
    }

    const solucion = juego.obtenerSolucion();
    if (!solucion) {
        showMessage('Estas cartas no tienen solución. Dando nuevas cartas...', 'error');
        setTimeout(drawCards, 2000);
        return;
    }

    showMessage('¡Nuevas cartas! Encuentra cómo llegar a 24', 'success');
    actualizarUI();
}

function validateSolution() {
    const userInput = document.getElementById('userInput');
    const expresion = userInput.value.trim();

    if (!expresion) {
        showMessage('Por favor ingresa una solución', 'error');
        return;
    }

    const validacion = juego.validarSolucionUsuario(expresion);
    
    if (validacion.valido) {
        showMessage(`¡Correcto! ${expresion} = 24`, 'success');
        juego.combinacionesResueltas++;
        userInput.value = '';
        actualizarUI();
        
        // Dar nuevas cartas automáticamente después de 2 segundos
        setTimeout(() => {
            if (juegoActivo) {
                drawCards();
            }
        }, 2000);
        
    } else {
        showMessage(validacion.error, 'error');
    }
}

function showHelp() {
    const solucion = juego.obtenerSolucion();
    const solutionElement = document.getElementById('solution');
    
    if (solucion) {
        solutionElement.innerHTML = `<strong>Solución posible:</strong> ${solucion}`;
        solutionElement.style.display = 'block';
        juego.combinacionesResueltas++;
        showMessage('¡Buena suerte con la próxima combinación!', 'info');
        actualizarUI();
    } else {
        showMessage('No hay solución para estas cartas', 'error');
    }
}

function reshuffleDeck() {
    juego.reiniciar();
    startGame();
}

function showMessage(text, type) {
    const message = document.getElementById('message');
    message.textContent = text;
    message.className = `message ${type}`;
}

// Conectar eventos a los botones cuando se carga la página
document.addEventListener('DOMContentLoaded', () => {
    // Asignar eventos a los botones
    document.getElementById('startBtn').addEventListener('click', startGame);
    document.getElementById('drawBtn').addEventListener('click', drawCards);
    document.getElementById('helpBtn').addEventListener('click', showHelp);
    document.getElementById('reshuffleBtn').addEventListener('click', reshuffleDeck);
    document.getElementById('validateBtn').addEventListener('click', validateSolution);
    
    // Permitir Enter en el textarea para validar
    document.getElementById('userInput').addEventListener('keypress', (e) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            validateSolution();
        }
    });
    
    // Inicializar UI
    actualizarUI();
});