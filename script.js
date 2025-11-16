// Configuration - Increased resolution
const COLS = 320;  // Increased from 192
const ROWS = 180;  // Increased from 108 (maintains 16:9 aspect ratio)
const RESOLUTION = 6; // Smaller cells for higher detail
const SURGE_INTERVAL = 60;

// Global variables
let grid;
let nextGrid;
let ageGrid;
let surgeCounter = 0;
let animationId;

// Updated colors - dark colors turned to white
const COLORS = [
    [255, 255, 255], // 0: White - dead (was black)
    [255, 255, 255], // 1: White - newborn (was black)  
    [255, 200, 200], // 2: Light pink
    [200, 255, 200], // 3: Light green
    [200, 200, 255], // 4: Light blue
    [255, 255, 200], // 5: Light yellow
    [255, 200, 255]  // 6: Light purple
];

// Canvas setup
const canvas = document.getElementById('canvas');
const ctx = canvas.getContext('2d');
canvas.width = COLS * RESOLUTION;
canvas.height = ROWS * RESOLUTION;

// Initialize the simulation
function init() {
    grid = create2DArray(COLS, ROWS);
    nextGrid = create2DArray(COLS, ROWS);
    ageGrid = create2DArray(COLS, ROWS);
    
    // Initialize with all white cells
    for (let i = 0; i < COLS; i++) {
        for (let j = 0; j < ROWS; j++) {
            grid[i][j] = 0;
            ageGrid[i][j] = 0;
        }
    }
    
    // Initialize the edges with dense automata
    initializeEdges();
    
    surgeCounter = 0;
    
    // Start animation loop
    if (animationId) {
        cancelAnimationFrame(animationId);
    }
    animate();
}

function initializeEdges() {
    const edgeThickness = 8; // Slightly thicker edges for higher resolution
    
    for (let i = 0; i < COLS; i++) {
        for (let j = 0; j < ROWS; j++) {
            // Check if cell is near any edge
            const isNearEdge = i < edgeThickness || 
                              i >= COLS - edgeThickness || 
                              j < edgeThickness || 
                              j >= ROWS - edgeThickness;
            
            if (isNearEdge) {
                // Use your exact initialization probability for dense edges
                if (Math.random() > 0.85) {
                    grid[i][j] = Math.floor(Math.random() * 55 + 200); // 200-255
                    ageGrid[i][j] = 0;
                }
            }
        }
    }
}

// Main animation loop
function animate() {
    // White background
    ctx.fillStyle = 'white';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    checkEnergySurge();

    // Apply Game of Life rules
    for (let i = 0; i < COLS; i++) {
        for (let j = 0; j < ROWS; j++) {
            const neighbors = countNeighbors(grid, i, j);
            const state = grid[i][j];
            
            // Your exact rules
            if (state > 128) {
                if (neighbors < 2 || neighbors > 3) {
                    nextGrid[i][j] = Math.max(0, state - 100);
                } else {
                    nextGrid[i][j] = Math.min(255, state + 127);
                }
            } else {
                nextGrid[i][j] = neighbors === 3 ? 200 : 0;
            }

            // Age tracking
            if (nextGrid[i][j] > 128) {
                ageGrid[i][j]++;
            } else {
                ageGrid[i][j] = 0;
            }

            // Coloring logic - now dead cells show as white
            const colorIdx = getColorFromAge(ageGrid[i][j], nextGrid[i][j]);
            const color = COLORS[colorIdx];
            
            // Only draw if it's not white (optimization)
            if (colorIdx > 1) { // Skip white colors (0 and 1)
                ctx.fillStyle = `rgb(${color[0]}, ${color[1]}, ${color[2]})`;
                ctx.fillRect(i * RESOLUTION, j * RESOLUTION, RESOLUTION, RESOLUTION);
            }
        }
    }

    // Swap grids
    [grid, nextGrid] = [nextGrid, grid];
    
    // Continue animation indefinitely (approximately 10fps)
    setTimeout(() => {
        animationId = requestAnimationFrame(animate);
    }, 100);
}

function getColorFromAge(age, energy) {
    if (energy <= 128) return 0; // White for dead cells
    
    // Restored your original age progression logic
    const ageRanges = [
        [0, 5, 1],    // White for newborn (was black)
        [5, 10, 2],   // Light pink
        [10, 20, 3],  // Light green
        [20, 30, 4],  // Light blue
        [30, 40, 5]   // Light yellow
    ];
    
    for (let range of ageRanges) {
        if (age >= range[0] && age < range[1]) {
            return range[2];
        }
    }
    
    // Restored your original cycling behavior for older cells
    return 1 + (Math.floor(age / 10) % 6);
}

function countNeighbors(grid, x, y) {
    let sum = 0;
    for (let i = -1; i < 2; i++) {
        for (let j = -1; j < 2; j++) {
            const col = (x + i + COLS) % COLS;
            const row = (y + j + ROWS) % ROWS;
            if (grid[col][row] > 128) {
                sum++;
            }
        }
    }
    sum -= (grid[x][y] > 128) ? 1 : 0;
    return sum;
}

function create2DArray(cols, rows) {
    const arr = new Array(cols);
    for (let i = 0; i < arr.length; i++) {
        arr[i] = new Array(rows).fill(0);
    }
    return arr;
}

function checkEnergySurge() {
    surgeCounter++;
    if (surgeCounter >= SURGE_INTERVAL) {
        addEnergySurge();
        surgeCounter = 0;
    }
}

function addEnergySurge() {
    for (let n = 0; n < 50; n++) {
        const i = Math.floor(Math.random() * COLS);
        const j = Math.floor(Math.random() * ROWS);
        grid[i][j] = 255;
        ageGrid[i][j] = 0;
        
        for (let x = -2; x <= 2; x++) {
            for (let y = -2; y <= 2; y++) {
                const col = (i + x + COLS) % COLS;
                const row = (j + y + ROWS) % ROWS;
                const distance = Math.sqrt(x*x + y*y);
                const drainStrength = 230 * (1 - distance/2);
                grid[col][row] = Math.max(0, grid[col][row] - drainStrength);
            }
        }
    }
}

// Start the simulation when the page loads
window.addEventListener('load', init);

// Optional: Add restart functionality
window.addEventListener('keydown', (e) => {
    if (e.key === 'r' || e.key === 'R') {
        init();
    }
});