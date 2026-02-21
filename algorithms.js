// Pathfinding algorithms for the AI agent

class PathfindingAlgorithms {
    static bfs(maze, start, exit) {
        const queue = [{ x: start.x, y: start.y, path: [] }];
        const visited = new Set();
        visited.add(`${start.x},${start.y}`);

        while (queue.length > 0) {
            const current = queue.shift();
            const currentKey = `${current.x},${current.y}`;

            if (current.x === exit.x && current.y === exit.y) {
                // Include the exit position in the path
                return [...current.path, { x: exit.x, y: exit.y }];
            }

            const neighbors = maze.getNeighbors(current.x, current.y);
            for (const neighbor of neighbors) {
                const neighborKey = `${neighbor.x},${neighbor.y}`;
                if (!visited.has(neighborKey)) {
                    visited.add(neighborKey);
                    queue.push({
                        x: neighbor.x,
                        y: neighbor.y,
                        path: [...current.path, { x: neighbor.x, y: neighbor.y }]
                    });
                }
            }
        }

        return null; // No path found
    }

    static dfs(maze, start, exit) {
        const stack = [{ x: start.x, y: start.y, path: [] }];
        const visited = new Set();
        visited.add(`${start.x},${start.y}`);

        while (stack.length > 0) {
            const current = stack.pop();
            const currentKey = `${current.x},${current.y}`;

            if (current.x === exit.x && current.y === exit.y) {
                // Include the exit position in the path
                return [...current.path, { x: exit.x, y: exit.y }];
            }

            const neighbors = maze.getNeighbors(current.x, current.y);
            // Reverse to maintain consistent exploration order
            neighbors.reverse();
            for (const neighbor of neighbors) {
                const neighborKey = `${neighbor.x},${neighbor.y}`;
                if (!visited.has(neighborKey)) {
                    visited.add(neighborKey);
                    stack.push({
                        x: neighbor.x,
                        y: neighbor.y,
                        path: [...current.path, { x: neighbor.x, y: neighbor.y }]
                    });
                }
            }
        }

        return null; // No path found
    }

    static astar(maze, start, exit) {
        const openSet = [{ x: start.x, y: start.y, g: 0, h: 0, f: 0, path: [] }];
        const closedSet = new Set();
        const gScore = new Map();
        gScore.set(`${start.x},${start.y}`, 0);

        const heuristic = (x1, y1, x2, y2) => {
            return Math.abs(x1 - x2) + Math.abs(y1 - y2); // Manhattan distance
        };

        while (openSet.length > 0) {
            // Find node with lowest f score
            openSet.sort((a, b) => a.f - b.f);
            const current = openSet.shift();
            const currentKey = `${current.x},${current.y}`;

            if (current.x === exit.x && current.y === exit.y) {
                // Include the exit position in the path
                return [...current.path, { x: exit.x, y: exit.y }];
            }

            closedSet.add(currentKey);

            const neighbors = maze.getNeighbors(current.x, current.y);
            for (const neighbor of neighbors) {
                const neighborKey = `${neighbor.x},${neighbor.y}`;
                
                if (closedSet.has(neighborKey)) {
                    continue;
                }

                const tentativeG = current.g + 1;
                const currentG = gScore.get(neighborKey) || Infinity;

                if (tentativeG < currentG) {
                    const h = heuristic(neighbor.x, neighbor.y, exit.x, exit.y);
                    const f = tentativeG + h;

                    // Remove old entry if exists
                    const oldIndex = openSet.findIndex(n => 
                        n.x === neighbor.x && n.y === neighbor.y
                    );
                    if (oldIndex !== -1) {
                        openSet.splice(oldIndex, 1);
                    }

                    openSet.push({
                        x: neighbor.x,
                        y: neighbor.y,
                        g: tentativeG,
                        h: h,
                        f: f,
                        path: [...current.path, { x: neighbor.x, y: neighbor.y }]
                    });

                    gScore.set(neighborKey, tentativeG);
                }
            }
        }

        return null; // No path found
    }

    static rightHandRule(maze, agent) {
        const path = [];
        const visited = new Set();
        let currentX = agent.x;
        let currentY = agent.y;
        let lastDx = 0;
        let lastDy = -1; // Start facing up

        const maxSteps = maze.width * maze.height * 2; // Prevent infinite loops
        let steps = 0;

        while (steps < maxSteps) {
            const currentKey = `${currentX},${currentY}`;
            if (visited.has(currentKey) && path.length > 10) {
                // Avoid infinite loops
                break;
            }
            visited.add(currentKey);
            path.push({ x: currentX, y: currentY });
            
            if (currentX === maze.exit.x && currentY === maze.exit.y) {
                // Exit reached, return path (exit is already in path)
                return path;
            }

            // Determine facing direction
            let facingIndex = 0;
            const directions = [
                { dx: 0, dy: -1, name: 'up' },
                { dx: 1, dy: 0, name: 'right' },
                { dx: 0, dy: 1, name: 'down' },
                { dx: -1, dy: 0, name: 'left' }
            ];

            for (let i = 0; i < directions.length; i++) {
                if (directions[i].dx === lastDx && directions[i].dy === lastDy) {
                    facingIndex = i;
                    break;
                }
            }

            // Try right, forward, left, back
            let moved = false;
            for (let i = 0; i < 4; i++) {
                const dirIndex = (facingIndex + i) % 4;
                const dir = directions[dirIndex];
                const newX = currentX + dir.dx;
                const newY = currentY + dir.dy;

                if (maze.isValidPosition(newX, newY) && maze.isPath(newX, newY)) {
                    currentX = newX;
                    currentY = newY;
                    lastDx = dir.dx;
                    lastDy = dir.dy;
                    moved = true;
                    break;
                }
            }

            if (!moved) break;
            steps++;
        }

        return path;
    }
}
