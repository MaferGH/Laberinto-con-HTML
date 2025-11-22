// Parámetros del laberinto
const rows = 20;
const cols = 20;
let cellSize = 30; // Se recalculará dinámicamente

const canvas = document.getElementById("mazeCanvas");
const ctx = canvas.getContext("2d");

let maze = [];
let player = { row: 0, col: 0 };
let exit = { row: rows - 1, col: cols - 1 };
let timer = 0;
let interval;
let solutionPath = [];

// Función para ajustar el canvas al tamaño de la pantalla (responsividad)
function setCanvasSize() {
    const containerWidth = canvas.clientWidth; 
    cellSize = Math.floor(containerWidth / cols); 

    canvas.width = cols * cellSize;
    canvas.height = rows * cellSize;
}

// Crear celda independiente
function newCell() {
    return { top: true, right: true, bottom: true, left: true };
}

// Generación del laberinto (DFS real)
function generateMaze() {
    maze = Array(rows)
        .fill(null)
        .map(() => Array(cols).fill(null).map(() => newCell()));

    const visited = Array(rows).fill(null).map(() => Array(cols).fill(false));

    function carve(r, c) {
        visited[r][c] = true;

        const dirs = ["N", "S", "E", "W"].sort(() => Math.random() - 0.5);

        for (let d of dirs) {
            let nr = r;
            let nc = c;

            if (d === "N") nr--;
            if (d === "S") nr++;
            if (d === "E") nc++;
            if (d === "W") nc--;

            if (nr < 0 || nr >= rows || nc < 0 || nc >= cols) continue;
            if (visited[nr][nc]) continue;

            if (d === "N") {
                maze[r][c].top = false;
                maze[nr][nc].bottom = false;
            }
            if (d === "S") {
                maze[r][c].bottom = false;
                maze[nr][nc].top = false;
            }
            if (d === "E") {
                maze[r][c].right = false;
                maze[nr][nc].left = false;
            }
            if (d === "W") {
                maze[r][c].left = false;
                maze[nr][nc].right = false;
            }

            carve(nr, nc);
        }
    }

    carve(0, 0);
}

// Dibujar laberinto
function drawMaze() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
            const x = c * cellSize;
            const y = r * cellSize;
            const cell = maze[r][c];

            ctx.strokeStyle = "black";
            ctx.lineWidth = 3;

            if (cell.top) drawLine(x, y, x + cellSize, y);
            if (cell.right) drawLine(x + cellSize, y, x + cellSize, y + cellSize);
            if (cell.bottom) drawLine(x, y + cellSize, x + cellSize, y + cellSize);
            if (cell.left) drawLine(x, y, x, y + cellSize);
        }
    }

    // Jugador (Ajuste para que sea más grande)
    ctx.fillStyle = "blue";
    ctx.fillRect(
        player.col * cellSize + 4,  // Posición X (margen de 4)
        player.row * cellSize + 4,  // Posición Y (margen de 4)
        cellSize - 8,               // Ancho (quita 8 del total)
        cellSize - 8                // Alto (quita 8 del total)
    );

    // Salida
    ctx.fillStyle = "green";
    ctx.fillRect(
        exit.col * cellSize + 10,
        exit.row * cellSize + 10,
        cellSize - 20,
        cellSize - 20
    );

    // Camino solución (rojo)
    if (solutionPath.length > 0) {
        ctx.strokeStyle = "red";
        ctx.lineWidth = 4;
        ctx.beginPath();

        const start = solutionPath[0];
        ctx.moveTo(start.col * cellSize + cellSize / 2, start.row * cellSize + cellSize / 2);

        for (let p of solutionPath) {
            ctx.lineTo(p.col * cellSize + cellSize / 2, p.row * cellSize + cellSize / 2);
        }

        ctx.stroke();
    }
}

function drawLine(x1, y1, x2, y2) {
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();
}

// FUNCIÓN CENTRALIZADA DE MOVIMIENTO (Usada por teclas y botones)
function movePlayer(direction) {
    const { row, col } = player;
    const cell = maze[row][col];

    // Lógica de movimiento: comprueba si la pared NO existe
    if (direction === "up" && !cell.top) player.row--;
    if (direction === "down" && !cell.bottom) player.row++;
    if (direction === "left" && !cell.left) player.col--;
    if (direction === "right" && !cell.right) player.col++;

    drawMaze(); // Redibuja al jugador

    // main.js - Modificación en la función movePlayer

// ... (código anterior en movePlayer)

    drawMaze(); // Redibuja al jugador

    // Comprobar si ganó
    if (player.row === exit.row && player.col === exit.col) {
        clearInterval(interval);
        
        // MODIFICACIÓN: Llamada a la función de confeti en lugar de alert()
        
        // Lanzar confeti (la función confetti es global tras cargar el script)
        confetti({
            particleCount: 150, // Más confeti
            spread: 90,         // Un amplio ángulo de dispersión
            origin: { y: 0.6 } // El confeti cae desde el centro (un poco más arriba)
        });
        
        // Alerta simple opcional, puedes quitarla si solo quieres el confeti
        console.log("¡Ganaste!"); 
    }
}

// ... (resto del código sin cambios)

// Movimiento con teclas
window.addEventListener("keydown", (e) => {
    if (e.key === "ArrowUp") movePlayer("up");
    if (e.key === "ArrowDown") movePlayer("down");
    if (e.key === "ArrowLeft") movePlayer("left");
    if (e.key === "ArrowRight") movePlayer("right");
});

// Event Listeners para los botones táctiles
document.getElementById("upBtn").addEventListener("click", () => movePlayer("up"));
document.getElementById("downBtn").addEventListener("click", () => movePlayer("down"));
document.getElementById("leftBtn").addEventListener("click", () => movePlayer("left"));
document.getElementById("rightBtn").addEventListener("click", () => movePlayer("right"));


// SOLUCIÓN PARA BLOQUEAR EL ZOOM DE DOBLE TOQUE RÁPIDO
let lastTouchEnd = 0;
document.addEventListener('touchend', function(event) {
    const now = (new Date()).getTime();
    
    // Si la diferencia entre el toque actual y el anterior es menor a 300ms (doble toque)
    if (now - lastTouchEnd <= 300) {
        event.preventDefault(); // Bloquea el zoom
    }
    lastTouchEnd = now;
}, false); // El 'false' es clave para que preventDefault funcione


// BFS para solución
function findSolution() {
    solutionPath = [];

    const queue = [{ row: 0, col: 0, path: [] }];
    const visited = Array(rows).fill(null).map(() => Array(cols).fill(false));

    while (queue.length > 0) {
        const { row, col, path } = queue.shift();

        if (row === exit.row && col === exit.col) {
            solutionPath = [...path, { row, col }];
            drawMaze();
            return;
        }

        if (visited[row][col]) continue;
        visited[row][col] = true;

        const cell = maze[row][col];

        if (!cell.top) queue.push({ row: row - 1, col, path: [...path, { row, col }] });
        if (!cell.bottom) queue.push({ row: row + 1, col, path: [...path, { row, col }] });
        if (!cell.left) queue.push({ row, col: col - 1, path: [...path, { row, col }] });
        if (!cell.right) queue.push({ row, col: col + 1, path: [...path, { row, col }] });
    }
}

// Timer
function startTimer() {
    timer = 0;
    document.getElementById("time").textContent = timer;
    interval = setInterval(() => {
        timer++;
        document.getElementById("time").textContent = timer;
    }, 1000);
}

// Reiniciar
function resetGame() {
    player = { row: 0, col: 0 };
    solutionPath = [];
    // Volver a generar el laberinto
    generateMaze(); 
    drawMaze();
    clearInterval(interval);
    startTimer();
}

// Inicializar
setCanvasSize(); 
generateMaze();
drawMaze();
startTimer();

// Redibujar al cambiar tamaño (rotación de móvil)
window.addEventListener('resize', () => {
    setCanvasSize();
    drawMaze(); 
});

document.getElementById("resetBtn").addEventListener("click", resetGame);
document.getElementById("solveBtn").addEventListener("click", findSolution);