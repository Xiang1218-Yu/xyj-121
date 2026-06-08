## 1. 技术架构设计

```mermaid
graph TD
    subgraph "前端应用层"
        A["React 18 + TypeScript"]
        B["UI组件层 (React DOM)"]
        C["游戏画布层 (Canvas 2D)"]
    end
    
    subgraph "游戏引擎层"
        D["游戏主循环 (requestAnimationFrame)"]
        E["状态管理 (Zustand)"]
        F["事件系统 (自定义EventBus)"]
        G["时间系统"]
        H["天气系统"]
    end
    
    subgraph "游戏逻辑层"
        I["地图系统"]
        J["角色系统"]
        K["种地系统"]
        L["钓鱼系统"]
        M["烹饪系统"]
        N["NPC系统"]
        O["物品系统"]
    end
    
    subgraph "渲染层"
        P["瓦片渲染器"]
        Q["精灵渲染器"]
        R["粒子系统"]
        S["光照/色调系统"]
    end
    
    subgraph "数据层"
        T["游戏配置 (JSON)"]
        U["存档系统 (localStorage)"]
        V["程序化生成器"]
    end
    
    subgraph "音视频层"
        W["Web Audio API"]
        X["音乐管理器"]
        Y["音效管理器"]
    end
    
    A --> B
    A --> C
    C --> D
    D --> E
    D --> F
    E --> G
    E --> H
    E --> I
    E --> J
    E --> K
    E --> L
    E --> M
    E --> N
    E --> O
    D --> P
    D --> Q
    D --> R
    D --> S
    E --> T
    E --> U
    I --> V
    D --> W
    W --> X
    W --> Y
```

## 2. 技术选型说明

### 2.1 核心技术栈
- **前端框架**：React 18 + TypeScript - 组件化开发，类型安全
- **构建工具**：Vite 5 - 快速开发，热更新
- **样式方案**：TailwindCSS 3 - 快速构建UI
- **游戏渲染**：HTML5 Canvas 2D API - 原生性能，像素级控制
- **状态管理**：Zustand - 轻量级，适合游戏状态管理
- **音频系统**：Web Audio API - 程序化音效，低延迟

### 2.2 像素艺术实现
- **程序化生成**：使用Canvas API绘制所有像素图形，不依赖外部图片资源
- **瓦片系统**：16x16像素瓦片，地图使用二维数组存储
- **调色板**：预定义四季调色板，通过颜色矩阵实现季节变换
- **精灵动画**：帧动画系统，支持4方向、4帧行走动画

### 2.3 项目结构
```
src/
├── game/
│   ├── engine/          # 游戏引擎核心
│   │   ├── GameLoop.ts      # 主循环
│   │   ├── EventBus.ts      # 事件总线
│   │   └── TimeSystem.ts    # 时间系统
│   ├── systems/         # 游戏系统
│   │   ├── MapSystem.ts     # 地图系统
│   │   ├── PlayerSystem.ts  # 玩家系统
│   │   ├── FarmingSystem.ts # 种地系统
│   │   ├── FishingSystem.ts # 钓鱼系统
│   │   ├── CookingSystem.ts # 烹饪系统
│   │   ├── NPCSystem.ts     # NPC系统
│   │   ├── InventorySystem.ts # 物品系统
│   │   └── WeatherSystem.ts # 天气系统
│   ├── render/          # 渲染层
│   │   ├── TileRenderer.ts  # 瓦片渲染
│   │   ├── SpriteRenderer.ts # 精灵渲染
│   │   ├── ParticleSystem.ts # 粒子系统
│   │   └── LightingSystem.ts # 光照系统
│   ├── audio/           # 音频系统
│   │   ├── AudioManager.ts  # 音频管理器
│   │   ├── MusicPlayer.ts   # 音乐播放
│   │   └── SoundEffects.ts  # 音效生成
│   ├── data/            # 数据层
│   │   ├── config/          # 游戏配置
│   │   ├── maps/            # 地图数据
│   │   └── generate/        # 程序化生成
│   └── store/           # 状态管理
│       └── useGameStore.ts  # Zustand store
├── components/          # React UI组件
│   ├── GameCanvas.tsx      # 游戏画布
│   ├── HUD.tsx             # 抬头显示
│   ├── DialogBox.tsx       # 对话框
│   ├── Inventory.tsx       # 背包
│   ├── TitleScreen.tsx     # 开始界面
│   └── Settings.tsx        # 设置界面
├── types/               # 类型定义
│   └── game.ts             # 游戏相关类型
└── utils/               # 工具函数
    ├── pixel.ts            # 像素绘制工具
    └── math.ts             # 数学工具
```

## 3. 核心数据模型

### 3.1 游戏状态
```typescript
interface GameState {
  // 时间
  day: number;
  season: 'spring' | 'summer' | 'autumn' | 'winter';
  timeOfDay: number; // 0-24
  year: number;
  
  // 天气
  weather: 'sunny' | 'rainy' | 'snowy' | 'cloudy';
  
  // 玩家
  player: {
    x: number;
    y: number;
    direction: 'up' | 'down' | 'left' | 'right';
    age: number; // 游戏内年龄，按年计算
    inventory: Item[];
    energy: number;
  };
  
  // 地图
  map: Tile[][];
  crops: Crop[];
  
  // NPC
  npcs: NPC[];
  
  // 已发现
  discoveredFish: string[];
  learnedRecipes: string[];
}
```

### 3.2 瓦片系统
```typescript
interface Tile {
  type: 'grass' | 'water' | 'sand' | 'dirt' | 'tilled' | 'path' | 'house';
  walkable: boolean;
  decoration?: string;
}

interface Crop {
  x: number;
  y: number;
  type: string;
  growthStage: number;
  watered: boolean;
  daysWatered: number;
}
```

### 3.3 NPC系统
```typescript
interface NPC {
  id: string;
  name: string;
  x: number;
  y: number;
  schedule: ScheduleEntry[];
  friendship: number; // 0-100
  dialogues: Dialogue[];
}

interface Dialogue {
  text: string;
  condition?: {
    minFriendship?: number;
    season?: string;
    timeOfDay?: [number, number];
  };
}
```

## 4. 渲染管线

```mermaid
graph LR
    A["更新游戏状态"] --> B["清空画布"]
    B --> C["绘制地图瓦片\n(应用季节色调)"]
    C --> D["绘制作物"]
    D --> E["绘制NPC"]
    E --> F["绘制玩家"]
    F --> G["绘制粒子效果\n(雨/雪/落叶)"]
    G --> H["应用光照滤镜\n(清晨/黄昏/夜晚)"]
    H --> I["绘制UI覆盖层"]
```

### 4.1 季节色调变换
通过Canvas的`globalCompositeOperation`和颜色滤镜实现季节变换：
- **春季**：粉色调 (+30R, +10G, +20B)
- **夏季**：绿色调 (-10R, +20G, -10B)
- **秋季**：橙黄色调 (+30R, +20G, -10B)
- **冬季**：青白色调 (+10R, +10G, +30B)，降低饱和度

### 4.2 日夜光照系统
使用半透明覆盖层模拟时间变化：
- **清晨(5-7点)**：橙红色渐变，透明度0.3→0
- **白天(7-17点)**：无覆盖或淡黄色
- **黄昏(17-19点)**：橙红色渐变，透明度0→0.3
- **夜晚(19-5点)**：深蓝色覆盖，透明度0.5

## 5. 音频系统设计

### 5.1 音乐系统
- 使用Web Audio API生成程序化音乐
- 每个季节一首主题音乐，舒缓的钢琴+吉他旋律
- 音乐在不同时段有微妙变化（夜晚更柔和）

### 5.2 音效系统
- 程序化生成所有音效，无需外部资源
- 关键音效：脚步声、浇水声、钓鱼收杆声、烹饪声、鸟鸣声

## 6. 存档系统

### 6.1 自动保存
- 每次游戏状态变化时自动序列化到localStorage
- 保存键：`xiaodaosuiyue_save`
- 保存间隔：至少5秒一次防抖

### 6.2 离线时间计算
- 保存最后游玩时间戳
- 下次打开时计算经过的现实时间
- 按比例推进游戏内时间（现实1天 ≈ 游戏内1季）
- 作物在离线期间继续生长（如果已浇水）

## 7. 性能优化策略

1. **瓦片缓存**：预渲染季节瓦片到离屏Canvas，运行时直接贴图
2. **视口裁剪**：只渲染屏幕可见区域的瓦片
3. **对象池**：粒子系统使用对象池避免频繁GC
4. **状态更新**：使用Zustand的选择器减少不必要的重渲染
5. **帧率控制**：移动设备可降为30fps以节省电量
