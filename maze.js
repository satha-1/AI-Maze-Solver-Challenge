class Maze {
    constructor(width, height, cellSize = 20) {
        this.width = width;
        this.height = height;
        this.cellSize = cellSize;
        this.grid = [];
        this.start = { x: 1, y: 1 };
        this.exit = { x: width - 2, y: height - 2 };
        this.visited = new Set();
        this.path = [];
        
        this.initializeGrid();
    }

    initializeGrid() {
        // 0 = path, 1 = wall
        for (let y = 0; y < this.height; y++) {
            this.grid[y] = [];
            for (let x = 0; x < this.width; x++) {
                // Create border walls
                if (x === 0 || x === this.width - 1 || y === 0 || y === this.height - 1) {
                    this.grid[y][x] = 1;
                } else {
                    this.grid[y][x] = 0;
                }
            }
        }
        
        // Ensure start and exit are paths
        this.grid[this.start.y][this.start.x] = 0;
        this.grid[this.exit.y][this.exit.x] = 0;
    }

    toggleCell(x, y) {
        if (x < 0 || x >= this.width || y < 0 || y >= this.height) return;
        
        // Don't toggle start or exit
        if ((x === this.start.x && y === this.start.y) || 
            (x === this.exit.x && y === this.exit.y)) {
            return;
        }
        
        this.grid[y][x] = this.grid[y][x] === 0 ? 1 : 0;
    }

    setStart(x, y) {
        if (this.isValidPosition(x, y) && !this.isWall(x, y)) {
            this.start = { x, y };
        }
    }

    setExit(x, y) {
        if (this.isValidPosition(x, y) && !this.isWall(x, y)) {
            this.exit = { x, y };
        }
    }

    isValidPosition(x, y) {
        return x >= 0 && x < this.width && y >= 0 && y < this.height;
    }

    isWall(x, y) {
        if (!this.isValidPosition(x, y)) return true;
        return this.grid[y][x] === 1;
    }

    isPath(x, y) {
        return !this.isWall(x, y);
    }

    getNeighbors(x, y) {
        const neighbors = [];
        const directions = [
            { dx: 0, dy: -1, name: 'up' },
            { dx: 0, dy: 1, name: 'down' },
            { dx: -1, dy: 0, name: 'left' },
            { dx: 1, dy: 0, name: 'right' }
        ];

        for (const dir of directions) {
            const nx = x + dir.dx;
            const ny = y + dir.dy;
            if (this.isValidPosition(nx, ny) && this.isPath(nx, ny)) {
                neighbors.push({ x: nx, y: ny, direction: dir.name });
            }
        }

        return neighbors;
    }

    generateRandomMaze() {
        // Clear the maze
        this.initializeGrid();
        
        // Add random walls (30% wall density)
        for (let y = 1; y < this.height - 1; y++) {
            for (let x = 1; x < this.width - 1; x++) {
                if (Math.random() < 0.3) {
                    this.grid[y][x] = 1;
                }
            }
        }
        
        // Ensure start and exit are paths
        this.grid[this.start.y][this.start.x] = 0;
        this.grid[this.exit.y][this.exit.x] = 0;
        
        // Ensure there's a path from start to exit (simple connectivity check)
        this.ensureConnectivity();
    }

    ensureConnectivity() {
        // Use BFS to check if start can reach exit
        const visited = new Set();
        const queue = [{ x: this.start.x, y: this.start.y }];
        visited.add(`${this.start.x},${this.start.y}`);

        while (queue.length > 0) {
            const current = queue.shift();
            
            if (current.x === this.exit.x && current.y === this.exit.y) {
                return; // Path exists
            }

            const neighbors = this.getNeighbors(current.x, current.y);
            for (const neighbor of neighbors) {
                const key = `${neighbor.x},${neighbor.y}`;
                if (!visited.has(key)) {
                    visited.add(key);
                    queue.push(neighbor);
                }
            }
        }

        // If no path exists, clear a simple path
        this.clearPath(this.start.x, this.start.y, this.exit.x, this.exit.y);
    }

    clearPath(x1, y1, x2, y2) {
        // Clear a simple L-shaped path
        let x = x1;
        let y = y1;
        
        // Move horizontally first
        while (x !== x2) {
            this.grid[y][x] = 0;
            x += x < x2 ? 1 : -1;
        }
        
        // Then move vertically
        while (y !== y2) {
            this.grid[y][x] = 0;
            y += y < y2 ? 1 : -1;
        }
        
        this.grid[y2][x2] = 0;
    }

    clear() {
        this.initializeGrid();
        this.visited.clear();
        this.path = [];
    }

    loadPreset(presetName) {
        this.clear();
        
        switch (presetName) {
            case 'simple':
                // Simple 2x2 path
                break;
            case 'spiral':
                this.createSpiralMaze();
                break;
            case 'complex':
                this.createComplexMaze();
                break;
        }
    }

    createSpiralMaze() {
        // Create a spiral pattern
        const centerX = Math.floor(this.width / 2);
        const centerY = Math.floor(this.height / 2);
        
        for (let y = 1; y < this.height - 1; y++) {
            for (let x = 1; x < this.width - 1; x++) {
                const dx = x - centerX;
                const dy = y - centerY;
                const dist = Math.sqrt(dx * dx + dy * dy);
                const angle = Math.atan2(dy, dx);
                
                // Create spiral walls
                if (Math.abs(Math.sin(dist * 0.5 + angle * 2)) < 0.3) {
                    this.grid[y][x] = 1;
                }
            }
        }
        
        this.ensureConnectivity();
    }

    createComplexMaze() {
        // Create a more complex maze with rooms and corridors
        for (let y = 2; y < this.height - 2; y += 3) {
            for (let x = 2; x < this.width - 2; x += 3) {
                // Create room
                for (let dy = -1; dy <= 1; dy++) {
                    for (let dx = -1; dx <= 1; dx++) {
                        if (Math.random() < 0.4) {
                            this.grid[y + dy][x + dx] = 1;
                        }
                    }
                }
            }
        }
        
        this.ensureConnectivity();
    }
}
