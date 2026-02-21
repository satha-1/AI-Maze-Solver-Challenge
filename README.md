# AI Maze Solver Challenge 🧩🤖

A self-driving AI agent that can autonomously solve mazes using various algorithms including pathfinding, sensor-based navigation, and reinforcement learning.

## Features

### 🎨 Maze Editor
- **Click** to toggle walls on/off
- **Drag** to draw walls continuously
- **Right-click** to set the start position (green circle with 'S')
- **Shift + Right-click** to set the exit position (red circle with 'E')
- **Random Maze** button to generate a random maze
- **Load Preset** button for pre-designed mazes (spiral, complex)

### 🤖 AI Algorithms

1. **Breadth-First Search (BFS)**
   - Guarantees shortest path
   - Explores all neighbors before moving deeper

2. **Depth-First Search (DFS)**
   - Explores as far as possible before backtracking
   - May not find shortest path

3. **A* (A-Star)**
   - Optimal pathfinding algorithm
   - Uses heuristics to find shortest path efficiently

4. **Right-Hand Rule**
   - Simple rule-based algorithm
   - Always keeps right hand on the wall
   - Guaranteed to solve any connected maze

5. **Sensor-Based AI**
   - Uses virtual sensors to detect walls
   - Makes decisions based on sensor data
   - Moves towards exit when possible

6. **Q-Learning (Reinforcement Learning)**
   - Learns optimal policy through trial and error
   - Uses rewards: +100 for reaching exit, +1 for moving closer, -1 for moving away
   - Trains over multiple episodes to improve performance

### 📡 Sensor System

The AI agent has virtual sensors that detect:
- **Distance to walls** in all four directions (up, down, left, right)
- **Obstacle detection** immediately adjacent to the agent
- **Exit direction** (relative direction to the exit)
- **Distance to exit** (Euclidean distance)

The sensor display shows:
- Visual representation of walls/paths around the agent
- Numerical distances to walls in each direction

## How to Use

1. **Open `index.html`** in a modern web browser (Chrome, Firefox, Edge, etc.)

2. **Create or Edit a Maze:**
   - Click on cells to toggle walls
   - Drag to draw multiple walls
   - Right-click to set start/exit positions

3. **Choose an Algorithm:**
   - Select from the dropdown menu
   - Each algorithm has different characteristics

4. **Solve the Maze:**
   - Click **"Solve Maze"** to automatically solve
   - Click **"Step Forward"** to move one step at a time
   - Click **"Reset Agent"** to return to start

5. **Watch the AI:**
   - The orange circle represents the AI agent
   - Blue cells show visited areas
   - Green line shows the solution path (for pathfinding algorithms)

## Technical Details

### File Structure
- `index.html` - Main HTML structure
- `styles.css` - Styling and layout
- `maze.js` - Maze grid system and editor
- `ai-agent.js` - AI agent with sensor system
- `algorithms.js` - Pathfinding algorithms (BFS, DFS, A*)
- `reinforcement-learning.js` - Q-Learning implementation
- `app.js` - Main application controller

### Sensor-Based Decision Making

The sensor-based AI uses the following logic:
1. **Priority 1:** Move towards exit if possible
2. **Priority 2:** Choose direction with most open space
3. **Priority 3:** Avoid walls and obstacles

### Q-Learning Details

- **State Space:** Position + sensor readings (wall distances)
- **Action Space:** Move up, down, left, or right
- **Rewards:**
  - +100: Reaching the exit
  - +1: Moving closer to exit
  - -1: Moving away from exit
  - -0.1: Each step (encourages efficiency)
- **Learning Rate:** 0.1
- **Discount Factor:** 0.9
- **Exploration Rate:** Starts at 0.3, decays over time

## Educational Value

This project demonstrates:
- **Pathfinding algorithms** (BFS, DFS, A*)
- **Sensor-based navigation** (like real robots)
- **Reinforcement learning** (Q-Learning)
- **Decision-making systems** (rule-based vs. learned)
- **State space representation**
- **Reward-based learning**

## Tips for Success

1. **Start Simple:** Create small mazes to test your AI logic
2. **Test Different Algorithms:** Compare how each algorithm performs
3. **Watch the Sensors:** Understand how the AI "sees" the environment
4. **Experiment with Q-Learning:** Train the agent multiple times to see improvement
5. **Create Complex Mazes:** Challenge your AI with intricate layouts

## Browser Compatibility

Works best in modern browsers:
- Chrome/Edge (recommended)
- Firefox
- Safari

## Future Enhancements

Potential additions:
- Save/load mazes
- More complex RL algorithms (Deep Q-Network)
- Multiple agents competing
- Different reward structures
- Maze generation algorithms (recursive backtracking, etc.)

---

**Enjoy exploring AI maze solving!** 🚀
