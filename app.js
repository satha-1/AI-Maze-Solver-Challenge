// Main application controller
class MazeApp {
    constructor() {
        this.canvas = document.getElementById('mazeCanvas');
        this.ctx = this.canvas.getContext('2d');
        this.cellSize = 20;
        this.mazeWidth = 30;
        this.mazeHeight = 30;
        
        this.maze = new Maze(this.mazeWidth, this.mazeHeight, this.cellSize);
        this.agent = new AIAgent(this.maze);
        this.qLearningAgent = null;
        this.currentAlgorithm = 'bfs';
        this.solutionPath = null;
        this.isSolving = false;
        this.solveStepIndex = 0;
        this.isDrawing = false;
        this.animationSpeed = 50; // ms per step
        this.trainingEpisodes = 0;
        
        this.setupCanvas();
        this.setupEventListeners();
        this.draw();
    }

    setupCanvas() {
        const container = this.canvas.parentElement;
        const maxWidth = Math.min(800, window.innerWidth - 100);
        const maxHeight = Math.min(600, window.innerHeight - 200);
        
        // Adjust cell size to fit
        this.cellSize = Math.min(
            Math.floor(maxWidth / this.mazeWidth),
            Math.floor(maxHeight / this.mazeHeight)
        );
        
        // Set canvas dimensions based on adjusted cell size
        const canvasWidth = this.mazeWidth * this.cellSize;
        const canvasHeight = this.mazeHeight * this.cellSize;
        
        this.canvas.width = canvasWidth;
        this.canvas.height = canvasHeight;
    }

    setupEventListeners() {
        // Button listeners
        document.getElementById('clearBtn').addEventListener('click', () => {
            this.maze.clear();
            this.agent.reset();
            this.qLearningAgent = null;
            this.solutionPath = null;
            this.trainingEpisodes = 0;
            this.updateStatus('Ready');
            this.draw();
        });

        document.getElementById('randomBtn').addEventListener('click', () => {
            this.maze.generateRandomMaze();
            this.agent.reset();
            this.solutionPath = null;
            this.updateStatus('Random maze generated');
            this.draw();
        });

        document.getElementById('loadPresetBtn').addEventListener('click', () => {
            const preset = prompt('Enter preset name (simple, spiral, complex):', 'spiral');
            if (preset) {
                this.maze.loadPreset(preset);
                this.agent.reset();
                this.solutionPath = null;
                this.updateStatus(`Loaded preset: ${preset}`);
                this.draw();
            }
        });

        document.getElementById('solveBtn').addEventListener('click', () => {
            this.solveMaze();
        });

        document.getElementById('stepBtn').addEventListener('click', () => {
            this.stepForward();
        });

        document.getElementById('resetBtn').addEventListener('click', () => {
            this.agent.reset();
            this.qLearningAgent = null;
            this.solveStepIndex = 0;
            this.trainingEpisodes = 0;
            this.updateStatus('Agent reset');
            this.draw();
        });

        document.getElementById('algorithmSelect').addEventListener('change', (e) => {
            this.currentAlgorithm = e.target.value;
            this.agent.reset();
            this.qLearningAgent = null;
            this.solutionPath = null;
            this.trainingEpisodes = 0;
            this.updateStatus(`Algorithm changed to ${e.target.value}`);
        });

        // Canvas listeners for maze editing
        this.canvas.addEventListener('mousedown', (e) => {
            this.isDrawing = true;
            this.handleCanvasClick(e);
        });

        this.canvas.addEventListener('mousemove', (e) => {
            if (this.isDrawing) {
                this.handleCanvasClick(e);
            }
        });

        this.canvas.addEventListener('mouseup', () => {
            this.isDrawing = false;
        });

        this.canvas.addEventListener('contextmenu', (e) => {
            e.preventDefault();
            this.handleRightClick(e);
        });

        // Update sensor display
        setInterval(() => {
            this.updateSensorDisplay();
        }, 100);
    }

    handleCanvasClick(e) {
        const rect = this.canvas.getBoundingClientRect();
        const x = Math.floor((e.clientX - rect.left) / this.cellSize);
        const y = Math.floor((e.clientY - rect.top) / this.cellSize);
        
        if (this.maze.isValidPosition(x, y)) {
            this.maze.toggleCell(x, y);
            this.draw();
        }
    }

    handleRightClick(e) {
        const rect = this.canvas.getBoundingClientRect();
        const x = Math.floor((e.clientX - rect.left) / this.cellSize);
        const y = Math.floor((e.clientY - rect.top) / this.cellSize);
        
        if (this.maze.isValidPosition(x, y) && this.maze.isPath(x, y)) {
            // Toggle between start and exit
            if (e.shiftKey) {
                this.maze.setExit(x, y);
            } else {
                this.maze.setStart(x, y);
                this.agent.reset();
            }
            this.draw();
        }
    }

    solveMaze() {
        this.agent.reset();
        this.solveStepIndex = 0;
        this.isSolving = true;
        this.updateStatus('Solving...');

        // Calculate solution path based on algorithm
        switch (this.currentAlgorithm) {
            case 'bfs':
                this.solutionPath = PathfindingAlgorithms.bfs(
                    this.maze,
                    this.maze.start,
                    this.maze.exit
                );
                break;
            case 'dfs':
                this.solutionPath = PathfindingAlgorithms.dfs(
                    this.maze,
                    this.maze.start,
                    this.maze.exit
                );
                break;
            case 'astar':
                this.solutionPath = PathfindingAlgorithms.astar(
                    this.maze,
                    this.maze.start,
                    this.maze.exit
                );
                break;
            case 'right-hand':
                this.solutionPath = PathfindingAlgorithms.rightHandRule(
                    this.maze,
                    this.agent
                );
                break;
            case 'sensor-based':
                this.solveSensorBased();
                return;
            case 'q-learning':
                this.solveQLearning();
                return;
        }

        if (this.solutionPath && this.solutionPath.length > 0) {
            this.animateSolution();
        } else {
            this.updateStatus('No path found!');
            this.isSolving = false;
        }
    }

    solveSensorBased() {
        // Real-time sensor-based solving
        const maxSteps = this.mazeWidth * this.mazeHeight * 2;
        let steps = 0;
        
        const solveStep = () => {
            if (this.agent.isAtExit()) {
                this.updateStatus('Solved!');
                this.isSolving = false;
                this.draw();
                return;
            }

            if (steps >= maxSteps) {
                this.updateStatus('Max steps reached');
                this.isSolving = false;
                this.draw();
                return;
            }

            const decision = this.agent.makeSensorBasedDecision();
            if (decision) {
                this.agent.move(decision.dx, decision.dy);
                steps++;
                this.updateStatus(`Step ${steps}: ${decision.reason}`);
                this.draw();
                setTimeout(solveStep, this.animationSpeed);
            } else {
                this.updateStatus('Stuck! No valid move');
                this.isSolving = false;
                this.draw();
            }
        };

        solveStep();
    }

    solveQLearning() {
        if (!this.qLearningAgent) {
            this.qLearningAgent = new QLearningAgent(this.maze);
        }

        this.updateStatus('Training Q-Learning agent...');
        
        // Train for a few episodes first
        const trainEpisodes = 50;
        let episodeCount = 0;
        
        const trainStep = () => {
            if (episodeCount < trainEpisodes) {
                const result = this.qLearningAgent.trainEpisode();
                episodeCount++;
                this.trainingEpisodes = episodeCount;
                this.updateStatus(`Training episode ${episodeCount}/${trainEpisodes} (Reward: ${result.reward.toFixed(1)})`);
                
                setTimeout(trainStep, 10); // Fast training
            } else {
                // Now get the best path and animate it
                this.updateStatus('Getting best path from learned policy...');
                this.solutionPath = this.qLearningAgent.getBestPath();
                
                if (this.solutionPath && this.solutionPath.length > 0) {
                    this.solveStepIndex = 0;
                    this.animateSolution();
                } else {
                    this.updateStatus('Q-Learning failed to find path');
                    this.isSolving = false;
                }
            }
        };

        trainStep();
    }

    animateSolution() {
        // First check if agent is already at exit
        if (this.agent.isAtExit()) {
            this.updateStatus(`Solved in ${this.agent.steps} steps!`);
            this.isSolving = false;
            this.draw();
            return;
        }

        // Check if we've exhausted the path without reaching exit
        if (!this.solutionPath || this.solveStepIndex >= this.solutionPath.length) {
            if (this.agent.isAtExit()) {
                this.updateStatus(`Solved in ${this.agent.steps} steps!`);
            } else {
                this.updateStatus('Path exhausted but exit not reached!');
            }
            this.isSolving = false;
            this.draw();
            return;
        }

        const nextStep = this.solutionPath[this.solveStepIndex];
        this.agent.moveTo(nextStep.x, nextStep.y);
        this.solveStepIndex++;
        
        this.updateStatus(`Step ${this.solveStepIndex}/${this.solutionPath.length}`);
        this.draw();

        // Check if we've reached the exit after moving
        if (this.agent.isAtExit()) {
            this.updateStatus(`Solved in ${this.agent.steps} steps!`);
            this.isSolving = false;
        } else if (this.isSolving) {
            setTimeout(() => this.animateSolution(), this.animationSpeed);
        }
    }

    stepForward() {
        if (this.solutionPath && this.solveStepIndex < this.solutionPath.length) {
            const nextStep = this.solutionPath[this.solveStepIndex];
            this.agent.moveTo(nextStep.x, nextStep.y);
            this.solveStepIndex++;
            this.updateStatus(`Step ${this.solveStepIndex}/${this.solutionPath.length}`);
            this.draw();
        } else if (this.currentAlgorithm === 'sensor-based') {
            const decision = this.agent.makeSensorBasedDecision();
            if (decision) {
                this.agent.move(decision.dx, decision.dy);
                this.updateStatus(`Step ${this.agent.steps}: ${decision.reason}`);
                this.draw();
            } else {
                this.updateStatus('Stuck! No valid move');
            }
        } else if (this.currentAlgorithm === 'q-learning') {
            // For Q-learning, need to train first
            if (!this.qLearningAgent) {
                this.qLearningAgent = new QLearningAgent(this.maze);
            }
            const result = this.qLearningAgent.trainEpisode();
            this.trainingEpisodes++;
            this.updateStatus(`Training episode ${this.trainingEpisodes} (Reward: ${result.reward.toFixed(1)})`);
            this.draw();
        } else {
            // Calculate path first
            this.solveMaze();
        }
    }

    updateSensorDisplay() {
        const sensors = this.agent.sense();
        
        // Update sensor grid
        const upCell = document.getElementById('sensor-up');
        const downCell = document.getElementById('sensor-down');
        const leftCell = document.getElementById('sensor-left');
        const rightCell = document.getElementById('sensor-right');
        
        [upCell, downCell, leftCell, rightCell].forEach(cell => {
            cell.classList.remove('wall', 'path');
        });

        // Check what's in each direction
        const checkCell = (dx, dy) => {
            const checkX = this.agent.x + dx;
            const checkY = this.agent.y + dy;
            if (!this.maze.isValidPosition(checkX, checkY)) return 'wall';
            return this.maze.isWall(checkX, checkY) ? 'wall' : 'path';
        };

        upCell.classList.add(checkCell(0, -1));
        downCell.classList.add(checkCell(0, 1));
        leftCell.classList.add(checkCell(-1, 0));
        rightCell.classList.add(checkCell(1, 0));

        // Update distance info
        document.getElementById('dist-up').textContent = sensors.up;
        document.getElementById('dist-down').textContent = sensors.down;
        document.getElementById('dist-left').textContent = sensors.left;
        document.getElementById('dist-right').textContent = sensors.right;
    }

    updateStatus(message) {
        document.getElementById('status').textContent = message;
        document.getElementById('stepCount').textContent = this.agent.steps;
    }

    draw() {
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

        // Draw grid
        for (let y = 0; y < this.maze.height; y++) {
            for (let x = 0; x < this.maze.width; x++) {
                const pixelX = x * this.cellSize;
                const pixelY = y * this.cellSize;

                if (this.maze.isWall(x, y)) {
                    this.ctx.fillStyle = '#333';
                    this.ctx.fillRect(pixelX, pixelY, this.cellSize, this.cellSize);
                } else {
                    this.ctx.fillStyle = '#fff';
                    this.ctx.fillRect(pixelX, pixelY, this.cellSize, this.cellSize);
                }

                // Draw grid lines
                this.ctx.strokeStyle = '#ddd';
                this.ctx.lineWidth = 1;
                this.ctx.strokeRect(pixelX, pixelY, this.cellSize, this.cellSize);
            }
        }

        // Draw visited cells
        this.ctx.fillStyle = 'rgba(33, 150, 243, 0.3)';
        for (const pos of this.agent.visited) {
            const [x, y] = pos.split(',').map(Number);
            const pixelX = x * this.cellSize;
            const pixelY = y * this.cellSize;
            this.ctx.fillRect(pixelX, pixelY, this.cellSize, this.cellSize);
        }

        // Draw solution path
        if (this.solutionPath) {
            this.ctx.strokeStyle = '#4CAF50';
            this.ctx.lineWidth = 2;
            this.ctx.beginPath();
            for (let i = 0; i < this.solveStepIndex && i < this.solutionPath.length; i++) {
                const pos = this.solutionPath[i];
                const pixelX = pos.x * this.cellSize + this.cellSize / 2;
                const pixelY = pos.y * this.cellSize + this.cellSize / 2;
                if (i === 0) {
                    this.ctx.moveTo(pixelX, pixelY);
                } else {
                    this.ctx.lineTo(pixelX, pixelY);
                }
            }
            this.ctx.stroke();
        }

        // Draw start point
        const startX = this.maze.start.x * this.cellSize;
        const startY = this.maze.start.y * this.cellSize;
        this.ctx.fillStyle = '#4CAF50';
        this.ctx.beginPath();
        this.ctx.arc(
            startX + this.cellSize / 2,
            startY + this.cellSize / 2,
            this.cellSize / 3,
            0,
            2 * Math.PI
        );
        this.ctx.fill();
        this.ctx.fillStyle = 'white';
        this.ctx.font = `${this.cellSize / 2}px Arial`;
        this.ctx.textAlign = 'center';
        this.ctx.textBaseline = 'middle';
        this.ctx.fillText('S', startX + this.cellSize / 2, startY + this.cellSize / 2);

        // Draw exit point
        const exitX = this.maze.exit.x * this.cellSize;
        const exitY = this.maze.exit.y * this.cellSize;
        this.ctx.fillStyle = '#F44336';
        this.ctx.beginPath();
        this.ctx.arc(
            exitX + this.cellSize / 2,
            exitY + this.cellSize / 2,
            this.cellSize / 3,
            0,
            2 * Math.PI
        );
        this.ctx.fill();
        this.ctx.fillStyle = 'white';
        this.ctx.fillText('E', exitX + this.cellSize / 2, exitY + this.cellSize / 2);

        // Draw agent
        const agentX = this.agent.x * this.cellSize;
        const agentY = this.agent.y * this.cellSize;
        this.ctx.fillStyle = '#FF9800';
        this.ctx.beginPath();
        this.ctx.arc(
            agentX + this.cellSize / 2,
            agentY + this.cellSize / 2,
            this.cellSize / 2.5,
            0,
            2 * Math.PI
        );
        this.ctx.fill();
        this.ctx.strokeStyle = '#FF6F00';
        this.ctx.lineWidth = 2;
        this.ctx.stroke();
    }
}

// Initialize app when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    window.mazeApp = new MazeApp();
});
