class AIAgent {
    constructor(maze) {
        this.maze = maze;
        this.x = maze.start.x;
        this.y = maze.start.y;
        this.path = [];
        this.visited = new Set();
        this.steps = 0;
        this.solved = false;
        this.currentPath = [];
    }

    reset() {
        this.x = this.maze.start.x;
        this.y = this.maze.start.y;
        this.path = [];
        this.visited.clear();
        this.steps = 0;
        this.solved = false;
        this.currentPath = [];
    }

    getPosition() {
        return { x: this.x, y: this.y };
    }

    isAtExit() {
        return this.x === this.maze.exit.x && this.y === this.maze.exit.y;
    }

    // Sensor system: detect walls in all four directions
    sense() {
        const sensors = {
            up: this.getDistanceToWall(0, -1),
            down: this.getDistanceToWall(0, 1),
            left: this.getDistanceToWall(-1, 0),
            right: this.getDistanceToWall(1, 0),
            canMoveUp: this.canMove(0, -1),
            canMoveDown: this.canMove(0, 1),
            canMoveLeft: this.canMove(-1, 0),
            canMoveRight: this.canMove(1, 0)
        };

        // Optional: detect relative direction to exit
        sensors.exitDirection = this.getExitDirection();
        sensors.distanceToExit = this.getDistanceToExit();

        return sensors;
    }

    getDistanceToWall(dx, dy) {
        let distance = 0;
        let checkX = this.x;
        let checkY = this.y;

        while (true) {
            checkX += dx;
            checkY += dy;

            if (this.maze.isWall(checkX, checkY)) {
                return distance;
            }

            if (!this.maze.isValidPosition(checkX, checkY)) {
                return distance;
            }

            distance++;
        }
    }

    canMove(dx, dy) {
        const newX = this.x + dx;
        const newY = this.y + dy;
        return this.maze.isValidPosition(newX, newY) && 
               this.maze.isPath(newX, newY);
    }

    getExitDirection() {
        const dx = this.maze.exit.x - this.x;
        const dy = this.maze.exit.y - this.y;
        
        if (Math.abs(dx) > Math.abs(dy)) {
            return dx > 0 ? 'right' : 'left';
        } else {
            return dy > 0 ? 'down' : 'up';
        }
    }

    getDistanceToExit() {
        const dx = this.maze.exit.x - this.x;
        const dy = this.maze.exit.y - this.y;
        return Math.sqrt(dx * dx + dy * dy);
    }

    move(dx, dy) {
        const newX = this.x + dx;
        const newY = this.y + dy;

        if (this.canMove(dx, dy)) {
            this.x = newX;
            this.y = newY;
            this.steps++;
            this.path.push({ x: this.x, y: this.y });
            this.visited.add(`${this.x},${this.y}`);
            
            if (this.isAtExit()) {
                this.solved = true;
            }
            
            return true;
        }
        
        return false;
    }

    moveTo(x, y) {
        if (this.maze.isValidPosition(x, y) && this.maze.isPath(x, y)) {
            this.x = x;
            this.y = y;
            this.steps++;
            this.path.push({ x: this.x, y: this.y });
            this.visited.add(`${this.x},${this.y}`);
            
            if (this.isAtExit()) {
                this.solved = true;
            }
            
            return true;
        }
        return false;
    }

    // Rule-based decision making using sensors
    makeSensorBasedDecision() {
        const sensors = this.sense();
        const decisions = [];

        // Priority: move towards exit if possible
        const exitDir = sensors.exitDirection;
        
        if (exitDir === 'up' && sensors.canMoveUp) {
            return { dx: 0, dy: -1, reason: 'Moving towards exit (up)' };
        }
        if (exitDir === 'down' && sensors.canMoveDown) {
            return { dx: 0, dy: 1, reason: 'Moving towards exit (down)' };
        }
        if (exitDir === 'left' && sensors.canMoveLeft) {
            return { dx: -1, dy: 0, reason: 'Moving towards exit (left)' };
        }
        if (exitDir === 'right' && sensors.canMoveRight) {
            return { dx: 1, dy: 0, reason: 'Moving towards exit (right)' };
        }

        // If can't move towards exit, try to avoid walls
        // Prefer directions with more space
        const options = [];
        if (sensors.canMoveUp) options.push({ dx: 0, dy: -1, space: sensors.up, dir: 'up' });
        if (sensors.canMoveDown) options.push({ dx: 0, dy: 1, space: sensors.down, dir: 'down' });
        if (sensors.canMoveLeft) options.push({ dx: -1, dy: 0, space: sensors.left, dir: 'left' });
        if (sensors.canMoveRight) options.push({ dx: 1, dy: 0, space: sensors.right, dir: 'right' });

        if (options.length > 0) {
            // Prefer direction with most space
            options.sort((a, b) => b.space - a.space);
            const choice = options[0];
            return { dx: choice.dx, dy: choice.dy, reason: `Exploring (${choice.dir})` };
        }

        return null; // Stuck
    }

    // Right-hand rule: always keep right hand on wall
    makeRightHandDecision() {
        const sensors = this.sense();
        
        // Try to turn right, then forward, then left, then back
        const directions = [
            { dx: 1, dy: 0, name: 'right' },   // Right
            { dx: 0, dy: -1, name: 'up' },     // Forward (relative to last move)
            { dx: -1, dy: 0, name: 'left' },   // Left
            { dx: 0, dy: 1, name: 'down' }     // Back
        ];

        // Determine current facing direction from last move
        let facingIndex = 0;
        if (this.path.length > 1) {
            const last = this.path[this.path.length - 1];
            const prev = this.path[this.path.length - 2];
            const lastDx = last.x - prev.x;
            const lastDy = last.y - prev.y;
            
            for (let i = 0; i < directions.length; i++) {
                if (directions[i].dx === lastDx && directions[i].dy === lastDy) {
                    facingIndex = i;
                    break;
                }
            }
        }

        // Try directions starting from right
        for (let i = 0; i < 4; i++) {
            const dirIndex = (facingIndex + i) % 4;
            const dir = directions[dirIndex];
            
            if (this.canMove(dir.dx, dir.dy)) {
                return { dx: dir.dx, dy: dir.dy, reason: `Right-hand rule (${dir.name})` };
            }
        }

        return null; // Stuck
    }
}
