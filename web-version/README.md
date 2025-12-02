# Muffin Clicker - Web Version

A web-based incremental clicker game with coffee shop simulation. This is a complete recreation of the Unity-based Muffin Clicker game, playable directly in your browser.

## Features

### Core Muffin Clicker
- Click the muffin to earn muffins
- Visual feedback with animations and floating muffins
- "+1" notification popups on each click
- Muffin counter with formatted numbers (K, M suffixes)

### Unlockable Upgrades
- **Auto Clicker** (10 muffins) - +1 muffin per second
- **Double Auto Clicker** (50 muffins) - +2 muffins per second
- **Golden Touch** (100 muffins) - Double click value
- **Coffee Shop** (250 muffins) - Unlock the coffee shop system
- **Super Clicker** (500 muffins) - +10 muffins per second
- **Diamond Touch** (1000 muffins) - 5x click value

### Coffee Shop Simulation
Once unlocked (250 muffins), you get access to:

#### Orders
- Random customer orders appear every 3 seconds
- Each order has a time limit (15-40 seconds)
- Orders show visual urgency as time runs out
- Deliver the correct item to earn muffins + time bonus

#### Kitchen Equipment
- **Stove** - Cook pancakes, eggs, bacon
- **Pan** - Alternative cooking surface
- **Microwave** - Heat croissants and sandwiches
- **Espresso Machine** - Make coffee
- **Tea Pot** - Brew tea

#### Ingredients
Drag cookable items to the appropriate equipment:
- **Cookable**: Pancakes, Eggs, Bacon (use Stove/Pan)
- **Heatable**: Croissant, Sandwich (use Microwave)
- **Drinkable**: Click machines to make Coffee or Tea
- **Ready-to-Serve**: Muffin, Cookie, Donut, Cake (click to add to inventory)

#### Inventory
- 3 inventory slots for prepared items
- Right-click to remove items
- Click on orders to deliver matching items

## How to Play

1. **Start clicking!** Click the muffin to earn your first muffins
2. **Buy upgrades** when they become available (right panel)
3. **Unlock the Coffee Shop** at 250 muffins
4. **Fulfill orders** by preparing items in the kitchen
5. **Earn bonuses** for fast deliveries

### Keyboard Shortcuts
- **Space/Enter** - Click the muffin
- **1/2/3** - Use inventory slot on first order
- **Ctrl+S** - Manual save

## Running Locally

### Option 1: Node.js Server
```bash
cd web-version
node server.js
```
Then open http://127.0.0.1:3000 in your browser.

### Option 2: Python Server
```bash
cd web-version
python server.py
```
Then open http://127.0.0.1:3000 in your browser.

### Option 3: Python One-Liner
```bash
cd web-version
python -m http.server 3000
```
Then open http://127.0.0.1:3000 in your browser.

### Option 4: Direct File Opening
Simply open `index.html` directly in your browser. Note: Some features may not work correctly due to browser security restrictions.

## Save System

The game automatically saves every 30 seconds and when you close the browser. Your progress is stored in your browser's localStorage.

**Saved data includes:**
- Total muffins
- Purchased upgrades
- Muffins per second
- Click multiplier
- Coffee shop unlock status

**Offline earnings:** When you return after being away, you'll receive 50% of your normal muffins-per-second earnings (up to 1 hour).

## Technical Details

- **Pure HTML/CSS/JavaScript** - No dependencies required
- **Responsive design** - Works on desktop and mobile
- **LocalStorage** - Saves progress automatically
- **Animations** - Smooth CSS animations and transitions

## Files

```
web-version/
├── index.html    # Main game HTML structure
├── styles.css    # All styling and animations
├── game.js       # Complete game logic
├── server.js     # Node.js local server
├── server.py     # Python local server
└── README.md     # This file
```

## Browser Compatibility

Tested and works on:
- Chrome 80+
- Firefox 75+
- Safari 13+
- Edge 80+

## Credits

Based on the original Unity Muffin Clicker game with Coffee Shop Starter Pack integration.
