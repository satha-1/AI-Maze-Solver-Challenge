// Simple Q-Learning implementation for maze solving
class QLearningAgent {
    constructor(maze, learningRate = 0.1, discountFactor = 0.9, explorationRate = 0.3) {
        this.maze = maze;
        this.learningRate = learningRate;
        this.discountFactor = discountFactor;
        this.explorationRate = explorationRate;
        this.qTable = new Map(); // State-action value table
        this.episode = 0;
        this.totalReward = 0;
    }

    getStateKey(x, y) {
        // Create a state representation based on position and nearby walls
        const sensors = this.getSensors(x, y);
        return `${x},${y},${sensors.up},${sensors.down},${sensors.left},${sensors.right}`;
    }

    getSensors(x, y) {
        return {
            up: this.getDistanceToWall(x, y, 0, -1),
            down: this.getDistanceToWall(x, y, 0, 1),
            left: this.getDistanceToWall(x, y, -1, 0),
            right: this.getDistanceToWall(x, y, 1, 0)
        };
    }

    getDistanceToWall(x, y, dx, dy) {
        let distance = 0;
        let checkX = x;
        let checkY = y;

        while (true) {
            checkX += dx;
            checkY += dy;
            if (this.maze.isWall(checkX, checkY) || !this.maze.isValidPosition(checkX, checkY)) {
                return Math.min(distance, 5); // Cap at 5 for state space
            }
            distance++;
        }
    }

    getActions(x, y) {
        const actions = [];
        if (this.maze.isPath(x, y - 1)) actions.push({ dx: 0, dy: -1, name: 'up' });
        if (this.maze.isPath(x, y + 1)) actions.push({ dx: 0, dy: 1, name: 'down' });
        if (this.maze.isPath(x - 1, y)) actions.push({ dx: -1, dy: 0, name: 'left' });
        if (this.maze.isPath(x + 1, y)) actions.push({ dx: 1, dy: 0, name: 'right' });
        return actions;
    }

    getQValue(state, action) {
        const key = `${state}|${action.dx},${action.dy}`;
        return this.qTable.get(key) || 0;
    }

    setQValue(state, action, value) {
        const key = `${state}|${action.dx},${action.dy}`;
        this.qTable.set(key, value);
    }

    chooseAction(x, y, explore = true) {
        const state = this.getStateKey(x, y);
        const actions = this.getActions(x, y);

        if (actions.length === 0) return null;

        // Epsilon-greedy exploration
        if (explore && Math.random() < this.explorationRate) {
            return actions[Math.floor(Math.random() * actions.length)];
        }

        // Choose best action based on Q-values
        let bestAction = actions[0];
        let bestValue = this.getQValue(state, bestAction);

        for (const action of actions) {
            const value = this.getQValue(state, action);
            if (value > bestValue) {
                bestValue = value;
                bestAction = action;
            }
        }

        return bestAction;
    }

    getReward(x, y, prevX, prevY) {
        // Reward for reaching exit
        if (x === this.maze.exit.x && y === this.maze.exit.y) {
            return 100;
        }

        // Penalty for hitting wall (shouldn't happen with valid actions)
        if (this.maze.isWall(x, y)) {
            return -10;
        }

        // Reward for moving closer to exit
        const prevDist = Math.abs(prevX - this.maze.exit.x) + Math.abs(prevY - this.maze.exit.y);
        const currDist = Math.abs(x - this.maze.exit.x) + Math.abs(y - this.maze.exit.y);
        
        if (currDist < prevDist) {
            return 1; // Moving closer
        } else if (currDist > prevDist) {
            return -1; // Moving away
        }

        return -0.1; // Small penalty for each step (encourage efficiency)
    }

    updateQValue(state, action, reward, nextState, nextActions) {
        const currentQ = this.getQValue(state, action);
        
        // Calculate max Q-value for next state
        let maxNextQ = 0;
        if (nextActions && nextActions.length > 0) {
            for (const nextAction of nextActions) {
                const nextQ = this.getQValue(nextState, nextAction);
                maxNextQ = Math.max(maxNextQ, nextQ);
            }
        }

        // Q-learning update: Q(s,a) = Q(s,a) + α[r + γ*max(Q(s',a')) - Q(s,a)]
        const newQ = currentQ + this.learningRate * (reward + this.discountFactor * maxNextQ - currentQ);
        this.setQValue(state, action, newQ);
    }

    trainEpisode(maxSteps = 1000) {
        let x = this.maze.start.x;
        let y = this.maze.start.y;
        let steps = 0;
        this.totalReward = 0;
        const visited = new Set();

        while (steps < maxSteps) {
            if (x === this.maze.exit.x && y === this.maze.exit.y) {
                // Reached exit!
                break;
            }

            const state = this.getStateKey(x, y);
            const action = this.chooseAction(x, y, true);

            if (!action) break; // Stuck

            const prevX = x;
            const prevY = y;
            x += action.dx;
            y += action.dy;

            const reward = this.getReward(x, y, prevX, prevY);
            this.totalReward += reward;

            const nextState = this.getStateKey(x, y);
            const nextActions = this.getActions(x, y);

            this.updateQValue(state, action, reward, nextState, nextActions);

            steps++;
            
            // Prevent infinite loops
            const posKey = `${x},${y}`;
            if (visited.has(posKey) && steps > 50) {
                break;
            }
            visited.add(posKey);
        }

        this.episode++;
        // Decay exploration rate
        this.explorationRate = Math.max(0.1, this.explorationRate * 0.995);

        return {
            steps: steps,
            reachedExit: x === this.maze.exit.x && y === this.maze.exit.y,
            reward: this.totalReward
        };
    }

    getBestPath() {
        const path = [];
        let x = this.maze.start.x;
        let y = this.maze.start.y;
        const visited = new Set();
        const maxSteps = this.maze.width * this.maze.height;

        for (let i = 0; i < maxSteps; i++) {
            path.push({ x, y });
            
            if (x === this.maze.exit.x && y === this.maze.exit.y) {
                return path;
            }

            const posKey = `${x},${y}`;
            if (visited.has(posKey)) {
                break; // Loop detected
            }
            visited.add(posKey);

            const action = this.chooseAction(x, y, false); // No exploration
            if (!action) break;

            x += action.dx;
            y += action.dy;
        }

        return path;
    }
}
