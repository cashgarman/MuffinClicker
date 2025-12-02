/**
 * Muffin Clicker - Coffee Shop Simulator
 * A web-based incremental clicker game with coffee shop management
 * Features: Auto-save on every state change, collapsible upgrades, mobile-friendly
 */

// ============================================
// GAME STATE
// ============================================
const GameState = {
    muffins: 0,
    totalMuffinsEarned: 0,
    muffinsPerClick: 1,
    muffinsPerSecond: 0,
    clickMultiplier: 1,
    coffeeShopUnlocked: false,
    purchasedUpgrades: new Set(),
    inventory: [null, null, null],
    activeOrders: [],
    maxOrders: 4,
    orderInterval: null,
    autoClickerInterval: null,
    gameLoopInterval: null,
    lastSaveTime: Date.now(),
    upgradesPanelOpen: false,
    saveTimeout: null
};

// ============================================
// PRODUCT DEFINITIONS
// ============================================
const Products = {
    // Cookable products (stove/pan)
    pancake: { icon: '🥞', name: 'Pancake', type: 'cookable', cookTime: 3000, reward: 15 },
    eggs: { icon: '🍳', name: 'Eggs', type: 'cookable', cookTime: 2500, reward: 12 },
    bacon: { icon: '🥓', name: 'Bacon', type: 'cookable', cookTime: 3500, reward: 18 },

    // Heatable products (microwave)
    croissant: { icon: '🥐', name: 'Croissant', type: 'heatable', cookTime: 2000, reward: 10 },
    sandwich: { icon: '🥪', name: 'Sandwich', type: 'heatable', cookTime: 2500, reward: 14 },

    // Drinkable products (espresso/tea)
    coffee: { icon: '☕', name: 'Coffee', type: 'drinkable', cookTime: 2000, reward: 8 },
    tea: { icon: '🍵', name: 'Tea', type: 'drinkable', cookTime: 1800, reward: 7 },

    // Ready to serve
    muffin: { icon: '🧁', name: 'Muffin', type: 'ready', reward: 5 },
    cookie: { icon: '🍪', name: 'Cookie', type: 'ready', reward: 4 },
    donut: { icon: '🍩', name: 'Donut', type: 'ready', reward: 6 },
    cake: { icon: '🍰', name: 'Cake Slice', type: 'ready', reward: 8 }
};

// Equipment state
const Equipment = {
    stove: { type: 'cookable', isCooking: false, currentItem: null, progress: 0, cookingTimeout: null },
    pan: { type: 'cookable', isCooking: false, currentItem: null, progress: 0, cookingTimeout: null },
    microwave: { type: 'heatable', isCooking: false, currentItem: null, progress: 0, cookingTimeout: null },
    'espresso-machine': { type: 'drinkable', isCooking: false, currentItem: 'coffee', progress: 0, cookingTimeout: null },
    'tea-pot': { type: 'drinkable', isCooking: false, currentItem: 'tea', progress: 0, cookingTimeout: null }
};

// ============================================
// DOM ELEMENTS
// ============================================
const DOM = {
    muffinCount: document.getElementById('muffin-count'),
    mpsValue: document.getElementById('mps-value'),
    mainMuffin: document.getElementById('main-muffin'),
    floatingMuffins: document.getElementById('floating-muffins'),
    notifications: document.getElementById('notifications'),
    ordersContainer: document.getElementById('orders-container'),
    ordersArea: document.getElementById('orders-area'),
    kitchenArea: document.getElementById('kitchen-area'),
    ingredientsPanel: document.getElementById('ingredients-panel'),
    inventorySlots: document.querySelectorAll('.inventory-slot'),
    unlockablesPanel: document.getElementById('unlockables-panel'),
    unlockables: document.querySelectorAll('.unlockable'),
    equipment: document.querySelectorAll('.equipment'),
    ingredients: document.querySelectorAll('.ingredient'),
    upgradesToggle: document.getElementById('upgrades-toggle'),
    collapseUpgrades: document.getElementById('collapse-upgrades'),
    saveIndicator: document.getElementById('save-indicator')
};

// ============================================
// UTILITY FUNCTIONS
// ============================================
function formatNumber(num) {
    if (num >= 1000000) {
        return (num / 1000000).toFixed(1) + 'M';
    } else if (num >= 1000) {
        return (num / 1000).toFixed(1) + 'K';
    }
    return Math.floor(num).toString();
}

function randomRange(min, max) {
    return Math.random() * (max - min) + min;
}

function getRandomProduct() {
    const productKeys = Object.keys(Products);
    return productKeys[Math.floor(Math.random() * productKeys.length)];
}

// ============================================
// PERSISTENCE - ENHANCED AUTO-SAVE
// ============================================
function saveGame(showIndicator = false) {
    const saveData = {
        muffins: GameState.muffins,
        totalMuffinsEarned: GameState.totalMuffinsEarned,
        muffinsPerClick: GameState.muffinsPerClick,
        muffinsPerSecond: GameState.muffinsPerSecond,
        clickMultiplier: GameState.clickMultiplier,
        coffeeShopUnlocked: GameState.coffeeShopUnlocked,
        purchasedUpgrades: Array.from(GameState.purchasedUpgrades),
        inventory: GameState.inventory,
        savedAt: Date.now()
    };

    try {
        localStorage.setItem('muffinClickerSave', JSON.stringify(saveData));
        GameState.lastSaveTime = Date.now();

        if (showIndicator && DOM.saveIndicator) {
            showSaveIndicator();
        }
    } catch (e) {
        console.error('Failed to save game:', e);
    }
}

// Debounced save - saves after 500ms of no changes
function debouncedSave() {
    if (GameState.saveTimeout) {
        clearTimeout(GameState.saveTimeout);
    }
    GameState.saveTimeout = setTimeout(() => {
        saveGame(false);
    }, 500);
}

// Immediate save for important actions
function immediateSave() {
    if (GameState.saveTimeout) {
        clearTimeout(GameState.saveTimeout);
    }
    saveGame(true);
}

function showSaveIndicator() {
    if (!DOM.saveIndicator) return;

    DOM.saveIndicator.classList.remove('hidden');
    setTimeout(() => {
        DOM.saveIndicator.classList.add('hidden');
    }, 1500);
}

function loadGame() {
    const saveData = localStorage.getItem('muffinClickerSave');

    if (saveData) {
        try {
            const data = JSON.parse(saveData);

            GameState.muffins = data.muffins || 0;
            GameState.totalMuffinsEarned = data.totalMuffinsEarned || 0;
            GameState.muffinsPerClick = data.muffinsPerClick || 1;
            GameState.muffinsPerSecond = data.muffinsPerSecond || 0;
            GameState.clickMultiplier = data.clickMultiplier || 1;
            GameState.coffeeShopUnlocked = data.coffeeShopUnlocked || false;
            GameState.purchasedUpgrades = new Set(data.purchasedUpgrades || []);
            GameState.inventory = data.inventory || [null, null, null];

            // Restore purchased upgrades visual state
            GameState.purchasedUpgrades.forEach(upgradeId => {
                const unlockable = document.querySelector(`[data-id="${upgradeId}"]`);
                if (unlockable) {
                    unlockable.classList.remove('locked');
                    unlockable.classList.add('purchased');
                }
            });

            // Restore coffee shop if unlocked
            if (GameState.coffeeShopUnlocked) {
                unlockCoffeeShop();
            }

            // Calculate offline earnings
            if (data.savedAt && GameState.muffinsPerSecond > 0) {
                const offlineTime = (Date.now() - data.savedAt) / 1000; // seconds
                const maxOfflineTime = 3600; // 1 hour max
                const effectiveTime = Math.min(offlineTime, maxOfflineTime);
                const offlineEarnings = Math.floor(effectiveTime * GameState.muffinsPerSecond * 0.5); // 50% efficiency

                if (offlineEarnings > 0) {
                    GameState.muffins += offlineEarnings;
                    GameState.totalMuffinsEarned += offlineEarnings;
                    console.log(`Welcome back! You earned ${offlineEarnings} muffins while away.`);
                }
            }

            updateMuffinDisplay();
            updateInventoryDisplay();
            checkUnlockables();

            console.log('Game loaded!');
        } catch (e) {
            console.error('Failed to load save:', e);
        }
    }
}

// ============================================
// MUFFIN CLICKER MECHANICS
// ============================================
function clickMuffin() {
    const muffinsEarned = GameState.muffinsPerClick * GameState.clickMultiplier;
    addMuffins(muffinsEarned);

    // Animate muffin
    DOM.mainMuffin.classList.add('clicked');
    setTimeout(() => DOM.mainMuffin.classList.remove('clicked'), 150);

    // Spawn floating muffin
    spawnFloatingMuffin();

    // Show notification
    showNotification(`+${muffinsEarned}`, DOM.mainMuffin);

    // Check unlockables
    checkUnlockables();

    // Debounced save (don't save on every click, but save soon after)
    debouncedSave();
}

function addMuffins(amount) {
    GameState.muffins += amount;
    GameState.totalMuffinsEarned += amount;
    updateMuffinDisplay();
}

function spendMuffins(amount) {
    if (GameState.muffins >= amount) {
        GameState.muffins -= amount;
        updateMuffinDisplay();
        immediateSave(); // Save immediately when spending
        return true;
    }
    return false;
}

function updateMuffinDisplay() {
    DOM.muffinCount.textContent = formatNumber(GameState.muffins);
    DOM.mpsValue.textContent = formatNumber(GameState.muffinsPerSecond);

    // Update unlockable affordability
    DOM.unlockables.forEach(unlockable => {
        const cost = parseInt(unlockable.dataset.unlockAt);
        if (!unlockable.classList.contains('purchased') && !unlockable.classList.contains('locked')) {
            if (GameState.muffins >= cost) {
                unlockable.style.opacity = '1';
            } else {
                unlockable.style.opacity = '0.7';
            }
        }
    });
}

function spawnFloatingMuffin() {
    const muffin = document.createElement('div');
    muffin.className = 'floating-muffin';
    muffin.textContent = '🧁';

    // Random starting position near the main muffin
    const container = DOM.floatingMuffins.getBoundingClientRect();
    const startX = container.width / 2 + randomRange(-30, 30);
    const startY = container.height / 2;

    muffin.style.left = `${startX}px`;
    muffin.style.top = `${startY}px`;

    DOM.floatingMuffins.appendChild(muffin);

    // Remove after animation
    setTimeout(() => muffin.remove(), 2000);
}

// ============================================
// NOTIFICATION SYSTEM
// ============================================
function showNotification(text, targetElement) {
    const notification = document.createElement('div');
    notification.className = 'notification';
    notification.textContent = text;

    // Position near the target element
    const targetRect = targetElement.getBoundingClientRect();
    const containerRect = DOM.notifications.getBoundingClientRect();

    const x = targetRect.left - containerRect.left + targetRect.width / 2 + randomRange(-20, 20);
    const y = targetRect.top - containerRect.top + randomRange(-10, 10);

    notification.style.left = `${x}px`;
    notification.style.top = `${y}px`;

    DOM.notifications.appendChild(notification);

    // Remove after animation
    setTimeout(() => notification.remove(), 1000);
}

// ============================================
// UPGRADES PANEL - COLLAPSIBLE
// ============================================
function toggleUpgradesPanel() {
    GameState.upgradesPanelOpen = !GameState.upgradesPanelOpen;

    if (GameState.upgradesPanelOpen) {
        DOM.unlockablesPanel.classList.remove('collapsed');
    } else {
        DOM.unlockablesPanel.classList.add('collapsed');
    }
}

function openUpgradesPanel() {
    GameState.upgradesPanelOpen = true;
    DOM.unlockablesPanel.classList.remove('hidden');
    DOM.unlockablesPanel.classList.remove('collapsed');
}

function closeUpgradesPanel() {
    GameState.upgradesPanelOpen = false;
    DOM.unlockablesPanel.classList.add('collapsed');
}

// ============================================
// UNLOCKABLES SYSTEM
// ============================================
function checkUnlockables() {
    let anyNewUnlock = false;

    DOM.unlockables.forEach(unlockable => {
        const unlockAt = parseInt(unlockable.dataset.unlockAt);

        if (unlockable.classList.contains('locked') && GameState.totalMuffinsEarned >= unlockAt) {
            unlockable.classList.remove('locked');
            unlockable.style.animation = 'unlockReveal 0.5s ease-out';
            anyNewUnlock = true;
        }
    });

    // Show upgrades toggle button if there are any visible unlocks
    if (anyNewUnlock || GameState.totalMuffinsEarned >= 10) {
        DOM.unlockablesPanel.classList.remove('hidden');
        DOM.upgradesToggle.classList.remove('hidden');

        // Auto-open panel on first unlock
        if (anyNewUnlock && !GameState.upgradesPanelOpen) {
            openUpgradesPanel();
        }
    }
}

function purchaseUpgrade(unlockable) {
    const id = unlockable.dataset.id;
    const cost = parseInt(unlockable.dataset.unlockAt);

    if (unlockable.classList.contains('locked') || unlockable.classList.contains('purchased')) {
        return;
    }

    if (!spendMuffins(cost)) {
        // Not enough muffins - shake animation
        unlockable.style.animation = 'shake 0.3s ease';
        setTimeout(() => unlockable.style.animation = '', 300);
        return;
    }

    // Mark as purchased
    unlockable.classList.add('purchased');
    GameState.purchasedUpgrades.add(id);

    // Apply upgrade effects
    applyUpgrade(id);

    // Check if coffee shop should be unlocked
    if (id === 'coffee-shop') {
        unlockCoffeeShop();
    }

    // Save immediately after purchase
    immediateSave();
}

function applyUpgrade(id) {
    switch (id) {
        case 'auto-clicker-1':
            GameState.muffinsPerSecond += 1;
            break;
        case 'auto-clicker-2':
            GameState.muffinsPerSecond += 2;
            break;
        case 'click-multiplier':
            GameState.clickMultiplier *= 2;
            break;
        case 'super-clicker':
            GameState.muffinsPerSecond += 10;
            break;
        case 'mega-multiplier':
            GameState.clickMultiplier *= 5;
            break;
    }

    updateMuffinDisplay();
}

// ============================================
// COFFEE SHOP SYSTEM
// ============================================
function unlockCoffeeShop() {
    GameState.coffeeShopUnlocked = true;

    DOM.ordersArea.classList.remove('locked');
    DOM.kitchenArea.classList.remove('locked');
    DOM.ingredientsPanel.classList.remove('locked');

    // Start generating orders
    startOrderGeneration();

    // Save state
    immediateSave();
}

function startOrderGeneration() {
    if (GameState.orderInterval) {
        clearInterval(GameState.orderInterval);
    }

    GameState.orderInterval = setInterval(() => {
        if (GameState.activeOrders.length < GameState.maxOrders) {
            generateOrder();
        }
    }, 3000);
}

function generateOrder() {
    const productKey = getRandomProduct();
    const product = Products[productKey];
    const timeLimit = randomRange(15, 40) * 1000; // 15-40 seconds

    const order = {
        id: Date.now(),
        productKey: productKey,
        product: product,
        timeLimit: timeLimit,
        timeRemaining: timeLimit,
        startTime: Date.now()
    };

    GameState.activeOrders.push(order);
    renderOrder(order);
}

function renderOrder(order) {
    const orderElement = document.createElement('div');
    orderElement.className = 'order';
    orderElement.dataset.orderId = order.id;

    orderElement.innerHTML = `
        <div class="order-icon">${order.product.icon}</div>
        <div class="order-info">
            <div class="order-name">${order.product.name}</div>
            <div class="order-timer">
                <div class="timer-bar">
                    <div class="timer-fill" style="width: 100%"></div>
                </div>
                <span class="timer-text">${Math.ceil(order.timeLimit / 1000)}s</span>
            </div>
            <div class="order-reward">+${order.product.reward} muffins</div>
        </div>
    `;

    // Click to deliver from inventory
    orderElement.addEventListener('click', () => deliverOrder(order));

    DOM.ordersContainer.appendChild(orderElement);
}

function updateOrders() {
    const now = Date.now();

    GameState.activeOrders.forEach((order, index) => {
        const elapsed = now - order.startTime;
        order.timeRemaining = order.timeLimit - elapsed;

        const orderElement = document.querySelector(`[data-order-id="${order.id}"]`);
        if (!orderElement) return;

        const percentage = (order.timeRemaining / order.timeLimit) * 100;
        const timerFill = orderElement.querySelector('.timer-fill');
        const timerText = orderElement.querySelector('.timer-text');

        timerFill.style.width = `${Math.max(0, percentage)}%`;
        timerText.textContent = `${Math.max(0, Math.ceil(order.timeRemaining / 1000))}s`;

        // Update urgency classes
        orderElement.classList.remove('urgent', 'critical');
        timerFill.classList.remove('warning', 'critical');

        if (percentage < 25) {
            orderElement.classList.add('critical');
            timerFill.classList.add('critical');
        } else if (percentage < 50) {
            orderElement.classList.add('urgent');
            timerFill.classList.add('warning');
        }

        // Order expired
        if (order.timeRemaining <= 0) {
            failOrder(order, index);
        }
    });
}

function deliverOrder(order) {
    // Check if we have the required product in inventory
    const inventoryIndex = GameState.inventory.findIndex(item => item === order.productKey);

    if (inventoryIndex === -1) {
        // Don't have the product - shake the order
        const orderElement = document.querySelector(`[data-order-id="${order.id}"]`);
        if (orderElement) {
            orderElement.style.animation = 'shake 0.3s ease';
            setTimeout(() => orderElement.style.animation = '', 300);
        }
        return;
    }

    // Remove from inventory
    GameState.inventory[inventoryIndex] = null;
    updateInventoryDisplay();

    // Calculate bonus based on time remaining
    const timeBonus = Math.floor((order.timeRemaining / order.timeLimit) * order.product.reward);
    const totalReward = order.product.reward + timeBonus;

    // Add reward
    addMuffins(totalReward);

    // Remove order
    const orderIndex = GameState.activeOrders.findIndex(o => o.id === order.id);
    if (orderIndex !== -1) {
        GameState.activeOrders.splice(orderIndex, 1);
    }

    // Animate completion
    const orderElement = document.querySelector(`[data-order-id="${order.id}"]`);
    if (orderElement) {
        orderElement.classList.add('completed');
        setTimeout(() => orderElement.remove(), 500);
    }

    // Show notification
    showNotification(`+${totalReward}`, DOM.ordersContainer);

    // Save after delivering order
    immediateSave();
}

function failOrder(order, index) {
    const orderElement = document.querySelector(`[data-order-id="${order.id}"]`);
    if (orderElement) {
        orderElement.classList.add('failed');
        setTimeout(() => orderElement.remove(), 500);
    }

    GameState.activeOrders.splice(index, 1);
}

// ============================================
// COOKING SYSTEM
// ============================================
function startCooking(equipmentId, itemKey) {
    const equipment = Equipment[equipmentId];
    const product = Products[itemKey];

    if (!product || equipment.isCooking) return false;

    // Check if equipment type matches product type
    if (equipment.type !== product.type) return false;

    equipment.isCooking = true;
    equipment.currentItem = itemKey;
    equipment.progress = 0;

    const equipmentElement = document.getElementById(equipmentId);
    equipmentElement.classList.add('cooking');

    const slot = equipmentElement.querySelector('.equipment-slot');
    slot.classList.remove('empty');
    slot.innerHTML = product.icon;

    const statusElement = equipmentElement.querySelector('.equipment-status');
    statusElement.textContent = 'Cooking...';

    // Start progress
    const startTime = Date.now();
    const updateProgress = () => {
        const elapsed = Date.now() - startTime;
        equipment.progress = Math.min(100, (elapsed / product.cookTime) * 100);

        const progressFill = equipmentElement.querySelector('.progress-fill');
        progressFill.style.width = `${equipment.progress}%`;

        if (equipment.progress >= 100) {
            finishCooking(equipmentId);
        } else {
            requestAnimationFrame(updateProgress);
        }
    };

    requestAnimationFrame(updateProgress);
    return true;
}

function finishCooking(equipmentId) {
    const equipment = Equipment[equipmentId];
    const equipmentElement = document.getElementById(equipmentId);

    equipmentElement.classList.remove('cooking');
    equipmentElement.classList.add('ready');

    const statusElement = equipmentElement.querySelector('.equipment-status');
    statusElement.textContent = 'Ready! Tap to collect';
}

function collectFromEquipment(equipmentId) {
    const equipment = Equipment[equipmentId];

    if (!equipment.isCooking || equipment.progress < 100) {
        // For drink machines, start making if not cooking
        if (equipment.type === 'drinkable' && !equipment.isCooking) {
            startCooking(equipmentId, equipment.currentItem);
        }
        return;
    }

    // Try to add to inventory
    const emptySlot = GameState.inventory.findIndex(slot => slot === null);
    if (emptySlot === -1) {
        // Inventory full - shake
        const equipmentElement = document.getElementById(equipmentId);
        equipmentElement.style.animation = 'shake 0.3s ease';
        setTimeout(() => equipmentElement.style.animation = '', 300);
        return;
    }

    // Add to inventory
    GameState.inventory[emptySlot] = equipment.currentItem;
    updateInventoryDisplay();

    // Reset equipment
    resetEquipment(equipmentId);

    // Save after collecting
    debouncedSave();
}

function resetEquipment(equipmentId) {
    const equipment = Equipment[equipmentId];
    const equipmentElement = document.getElementById(equipmentId);

    equipment.isCooking = false;
    equipment.progress = 0;

    // Don't reset currentItem for drink machines
    if (equipment.type !== 'drinkable') {
        equipment.currentItem = null;
    }

    equipmentElement.classList.remove('cooking', 'ready');

    const slot = equipmentElement.querySelector('.equipment-slot');
    slot.classList.add('empty');
    slot.innerHTML = `<span class="slot-placeholder">${equipment.type === 'drinkable' ? 'Tap to make' : 'Drop here'}</span>`;

    const progressFill = equipmentElement.querySelector('.progress-fill');
    progressFill.style.width = '0%';

    const statusElement = equipmentElement.querySelector('.equipment-status');
    statusElement.textContent = 'Ready';
}

// ============================================
// INVENTORY SYSTEM
// ============================================
function updateInventoryDisplay() {
    DOM.inventorySlots.forEach((slot, index) => {
        const item = GameState.inventory[index];

        if (item) {
            const product = Products[item];
            slot.classList.remove('empty');
            slot.innerHTML = product.icon;
            slot.title = `${product.name} (Tap to remove)`;
        } else {
            slot.classList.add('empty');
            slot.innerHTML = `<span class="slot-number">${index + 1}</span>`;
            slot.title = '';
        }
    });
}

function removeFromInventory(slotIndex) {
    if (GameState.inventory[slotIndex] !== null) {
        GameState.inventory[slotIndex] = null;
        updateInventoryDisplay();
        debouncedSave();
    }
}

function addToInventoryDirectly(itemKey) {
    const emptySlot = GameState.inventory.findIndex(slot => slot === null);
    if (emptySlot !== -1) {
        GameState.inventory[emptySlot] = itemKey;
        updateInventoryDisplay();
        debouncedSave();
        return true;
    }
    return false;
}

// ============================================
// DRAG AND DROP + TOUCH SUPPORT
// ============================================
let draggedItem = null;
let touchStartElement = null;

function handleDragStart(e) {
    draggedItem = {
        type: this.dataset.type,
        item: this.dataset.item,
        cookTime: parseInt(this.dataset.cookTime) || 2000
    };
    this.classList.add('dragging');
    e.dataTransfer.effectAllowed = 'move';
}

function handleDragEnd(e) {
    this.classList.remove('dragging');
    draggedItem = null;

    // Remove dragover class from all equipment
    DOM.equipment.forEach(eq => {
        eq.querySelector('.equipment-slot').classList.remove('dragover');
    });
}

function handleDragOver(e) {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';

    const slot = this.querySelector('.equipment-slot');
    const equipmentType = this.dataset.type;

    if (draggedItem && draggedItem.type === equipmentType) {
        slot.classList.add('dragover');
    }
}

function handleDragLeave(e) {
    this.querySelector('.equipment-slot').classList.remove('dragover');
}

function handleDrop(e) {
    e.preventDefault();

    const slot = this.querySelector('.equipment-slot');
    slot.classList.remove('dragover');

    if (!draggedItem) return;

    const equipmentId = this.id;
    const equipmentType = this.dataset.type;

    if (draggedItem.type === equipmentType) {
        startCooking(equipmentId, draggedItem.item);
    }

    draggedItem = null;
}

// Touch support for mobile drag-and-drop
function handleTouchStart(e) {
    touchStartElement = this;
    draggedItem = {
        type: this.dataset.type,
        item: this.dataset.item,
        cookTime: parseInt(this.dataset.cookTime) || 2000
    };
    this.classList.add('dragging');
}

function handleTouchEnd(e) {
    if (touchStartElement) {
        touchStartElement.classList.remove('dragging');
    }

    if (!draggedItem) return;

    // Find equipment under touch point
    const touch = e.changedTouches[0];
    const elementUnderTouch = document.elementFromPoint(touch.clientX, touch.clientY);

    if (elementUnderTouch) {
        const equipment = elementUnderTouch.closest('.equipment');
        if (equipment && equipment.dataset.type === draggedItem.type) {
            startCooking(equipment.id, draggedItem.item);
        }
    }

    draggedItem = null;
    touchStartElement = null;
}

// ============================================
// GAME LOOP
// ============================================
function gameLoop() {
    // Auto-clicker
    if (GameState.muffinsPerSecond > 0) {
        addMuffins(GameState.muffinsPerSecond / 10); // Called 10 times per second
    }

    // Update orders
    if (GameState.coffeeShopUnlocked) {
        updateOrders();
    }

    // Periodic save (every 30 seconds as backup)
    if (Date.now() - GameState.lastSaveTime > 30000) {
        saveGame(false);
    }
}

// ============================================
// EVENT LISTENERS
// ============================================
function initEventListeners() {
    // Main muffin click
    DOM.mainMuffin.addEventListener('click', clickMuffin);

    // Touch support for muffin
    DOM.mainMuffin.addEventListener('touchstart', (e) => {
        e.preventDefault();
        clickMuffin();
    }, { passive: false });

    // Prevent context menu on game elements
    document.getElementById('game-container').addEventListener('contextmenu', e => e.preventDefault());

    // Upgrades panel toggle
    if (DOM.upgradesToggle) {
        DOM.upgradesToggle.addEventListener('click', toggleUpgradesPanel);
    }

    // Close upgrades panel
    if (DOM.collapseUpgrades) {
        DOM.collapseUpgrades.addEventListener('click', closeUpgradesPanel);
    }

    // Close panel when clicking backdrop
    DOM.unlockablesPanel.addEventListener('click', (e) => {
        if (e.target === DOM.unlockablesPanel) {
            closeUpgradesPanel();
        }
    });

    // Unlockables
    DOM.unlockables.forEach(unlockable => {
        unlockable.addEventListener('click', () => purchaseUpgrade(unlockable));
    });

    // Inventory slots - click to remove (works for both mouse and touch)
    DOM.inventorySlots.forEach((slot, index) => {
        slot.addEventListener('click', () => {
            if (!slot.classList.contains('empty')) {
                removeFromInventory(index);
            }
        });
    });

    // Equipment
    DOM.equipment.forEach(equipment => {
        // Click/tap to collect or start (for drink machines)
        equipment.addEventListener('click', () => {
            collectFromEquipment(equipment.id);
        });

        // Drag and drop
        equipment.addEventListener('dragover', handleDragOver);
        equipment.addEventListener('dragleave', handleDragLeave);
        equipment.addEventListener('drop', handleDrop);
    });

    // Ingredients
    DOM.ingredients.forEach(ingredient => {
        if (ingredient.dataset.type === 'ready') {
            // Ready-to-serve items - click to add to inventory
            ingredient.addEventListener('click', () => {
                if (GameState.coffeeShopUnlocked) {
                    addToInventoryDirectly(ingredient.dataset.item);
                }
            });
        } else {
            // Draggable items
            ingredient.addEventListener('dragstart', handleDragStart);
            ingredient.addEventListener('dragend', handleDragEnd);

            // Touch support
            ingredient.addEventListener('touchstart', handleTouchStart, { passive: true });
            ingredient.addEventListener('touchend', handleTouchEnd);
        }
    });

    // Keyboard shortcuts
    document.addEventListener('keydown', (e) => {
        // Space or Enter to click muffin
        if (e.code === 'Space' || e.code === 'Enter') {
            if (document.activeElement === document.body) {
                e.preventDefault();
                clickMuffin();
            }
        }

        // 1, 2, 3 to use inventory items on first order
        if (['1', '2', '3'].includes(e.key)) {
            const slotIndex = parseInt(e.key) - 1;
            if (GameState.activeOrders.length > 0 && GameState.inventory[slotIndex]) {
                const order = GameState.activeOrders[0];
                if (GameState.inventory[slotIndex] === order.productKey) {
                    deliverOrder(order);
                }
            }
        }

        // S to save
        if (e.key === 's' && (e.ctrlKey || e.metaKey)) {
            e.preventDefault();
            immediateSave();
        }

        // U to toggle upgrades
        if (e.key === 'u' || e.key === 'U') {
            if (!DOM.unlockablesPanel.classList.contains('hidden')) {
                toggleUpgradesPanel();
            }
        }

        // Escape to close upgrades panel
        if (e.key === 'Escape') {
            if (GameState.upgradesPanelOpen) {
                closeUpgradesPanel();
            }
        }
    });

    // Save on page unload
    window.addEventListener('beforeunload', () => saveGame(false));

    // Save on visibility change (when user switches tabs or minimizes)
    document.addEventListener('visibilitychange', () => {
        if (document.visibilityState === 'hidden') {
            saveGame(false);
        }
    });

    // Prevent pull-to-refresh on mobile
    document.body.addEventListener('touchmove', (e) => {
        if (e.touches.length > 1) {
            e.preventDefault();
        }
    }, { passive: false });
}

// ============================================
// INITIALIZATION
// ============================================
function init() {
    // Lock coffee shop initially
    DOM.ordersArea.classList.add('locked');
    DOM.kitchenArea.classList.add('locked');
    DOM.ingredientsPanel.classList.add('locked');

    // Initialize event listeners
    initEventListeners();

    // Load saved game
    loadGame();

    // Start game loop (10 times per second)
    GameState.gameLoopInterval = setInterval(gameLoop, 100);

    // Initial display update
    updateMuffinDisplay();
    updateInventoryDisplay();

    console.log('Muffin Clicker initialized!');
    console.log('Click the muffin to earn muffins!');
    console.log('Unlock upgrades to earn muffins faster!');
}

// Start the game when DOM is ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
} else {
    init();
}
