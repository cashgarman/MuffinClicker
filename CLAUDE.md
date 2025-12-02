# MuffinClicker

An idle clicker game built with Unity where players click on a muffin to earn points and unlock new items.

## Project Overview

MuffinClicker is a simple incremental/idle game. The core gameplay loop involves:
1. Clicking on the main muffin to earn muffins
2. Earning muffins unlocks new items/decorations as milestones are reached
3. Visual feedback via animations and floating notifications

## Technology Stack

- **Engine**: Unity 2019.4.2f1 (LTS)
- **Language**: C#
- **UI Framework**: TextMesh Pro
- **Animation Library**: DOTween (Demigiant)
- **IDE Support**: JetBrains Rider, VS Code

## Directory Structure

```
MuffinClicker/
├── Assets/
│   ├── Scripts/               # Core game scripts
│   │   ├── Game.cs            # Main game controller
│   │   ├── FaceCamera.cs      # Billboard component
│   │   └── NotificationManager.cs  # Floating notification system
│   ├── Prefabs/               # Game prefabs
│   │   ├── MainMuffin.prefab  # The clickable muffin
│   │   ├── LittleMuffin.prefab    # Spawned on click
│   │   └── NotificationLabel.prefab
│   ├── Scenes/
│   │   └── Main.unity         # Main game scene
│   ├── Fonts/                 # Custom fonts
│   ├── Resources/             # Runtime-loadable assets
│   ├── Plugins/
│   │   └── Demigiant/DOTween/ # Animation tweening library
│   ├── CoffeeShopStarterPack/ # Third-party asset pack (decorative models)
│   ├── ColorSkies/            # Third-party skybox assets
│   ├── TextMesh Pro/          # TMP essentials
│   ├── ObjectButton.cs        # Click animation component
│   ├── Unlockable.cs          # Unlockable item data class
│   └── UnlockableManager.cs   # Manages unlock progression
├── Packages/
│   └── manifest.json          # Unity package dependencies
├── ProjectSettings/           # Unity project configuration
└── Logs/                      # Unity logs (gitignored)
```

## Core Scripts

### Game.cs (`Assets/Scripts/Game.cs`)
The main game controller implementing a singleton pattern. Handles:
- Muffin click detection via raycasting
- Muffin counter and UI updates
- Spawning "little muffin" particles on click
- Triggering unlock checks via `UnlockableManager`

### UnlockableManager.cs (`Assets/UnlockableManager.cs`)
Manages the progression system. Unlockable items are shown/hidden based on muffin count thresholds.

### Unlockable.cs (`Assets/Unlockable.cs`)
Serializable data class for unlockable items with `name`, `gameObject`, and `minMuffins` threshold.

### ObjectButton.cs (`Assets/ObjectButton.cs`)
Handles the "punch scale" animation on the main muffin when clicked using DOTween.

### NotificationManager.cs (`Assets/Scripts/NotificationManager.cs`)
Singleton manager for floating "+1" notifications. Creates, animates, and destroys notification prefabs.

### FaceCamera.cs (`Assets/Scripts/FaceCamera.cs`)
Billboard component that keeps UI elements facing the camera. Uses `[ExecuteInEditMode]` for editor preview.

## Key Conventions

### Code Style
- Use C# conventions (PascalCase for public members, camelCase for private)
- Singleton pattern used for managers (`Game`, `NotificationManager`)
- Properties with backing fields for value change detection (e.g., `NumMuffins`)

### Unity-Specific
- Tag `"Muffin"` is used for click detection on the main muffin
- Use `[Serializable]` attribute for data classes shown in Inspector
- Use `[FormerlySerializedAs]` when renaming serialized fields to preserve data
- Use `[ExecuteInEditMode]` for components that should run in the editor

### Animation
- DOTween is the preferred animation library
- Common methods: `DOPunchScale`, `DOMove`, `DOFade`
- Always call `.OnComplete()` for cleanup or state changes

### Third-Party Assets
The project includes several asset store packages:
- **CoffeeShopStarterPack**: 3D models for coffee shop items (decorative, not core gameplay)
- **ColorSkies**: Skybox materials
- **DOTween**: Animation tweening (actively used)
- **TextMesh Pro**: Text rendering

These assets should not be modified directly.

## Development Workflow

### Opening the Project
1. Open Unity Hub
2. Add project from the `MuffinClicker` folder
3. Ensure Unity 2019.4.2f1 is installed
4. Open the project

### Main Scene
The primary scene is `Assets/Scenes/Main.unity`. This is where the game runs.

### Adding New Unlockables
1. Create or add the GameObject to the scene
2. In the Inspector, find the `UnlockableManager` component
3. Add a new entry to the `unlockables` array
4. Set the `name`, reference the `gameObject`, and set `minMuffins` threshold

### Adding New Functionality
1. Create new scripts in `Assets/Scripts/`
2. Follow the singleton pattern for managers
3. Use DOTween for animations
4. Test in the Unity Editor before committing

## Build Configuration

The project uses standard Unity build settings. No custom build pipelines are configured.

## Git Workflow

### Ignored Files
See `.gitignore` for full list. Key exclusions:
- `Library/`, `Temp/`, `Obj/`, `Build/` - Unity generated folders
- `*.csproj`, `*.sln` - Auto-generated solution files
- `*.apk`, `*.unitypackage` - Build outputs

### Committing
- Only commit source files (`*.cs`), assets, scenes, and project settings
- Unity `.meta` files should be committed (they track asset GUIDs)

## Notes for AI Assistants

1. **Do not modify third-party assets** in `CoffeeShopStarterPack/`, `ColorSkies/`, `Plugins/Demigiant/`, or `TextMesh Pro/`
2. **Core game logic** is in `Assets/Scripts/` and the root-level scripts (`ObjectButton.cs`, `Unlockable.cs`, `UnlockableManager.cs`)
3. **The main scene** is `Assets/Scenes/Main.unity`
4. **DOTween** is already integrated - use it for animations
5. **TextMesh Pro** is used for text - use `TMP_Text` instead of Unity's legacy `Text`
6. When adding features, maintain the existing patterns (singletons for managers, serializable data classes)
7. The game uses **Physics.Raycast** for click detection, requiring colliders on clickable objects
8. Objects must be tagged `"Muffin"` to be clickable (see `Game.cs:60`)
