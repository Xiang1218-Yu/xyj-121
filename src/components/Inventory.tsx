import { useState } from 'react';
import { useGameStore } from '../game/store/useGameStore';
import { Item, Recipe } from '../types/game';

const typeNames: Record<string, string> = {
  tool: '工具',
  seed: '种子',
  crop: '作物',
  fish: '鱼类',
  food: '食物',
  material: '材料',
};

const rarityColors: Record<string, string> = {
  common: 'text-gray-300',
  uncommon: 'text-green-400',
  rare: 'text-purple-400',
};

export function Inventory() {
  const { player, recipes, fishes, discoveredFish, items, setScreen, startCooking, setSelectedItemIndex, setSelectedTool } = useGameStore();
  const [activeTab, setActiveTab] = useState<'items' | 'recipes' | 'fish'>('items');

  const groupedItems = player.inventory.reduce((acc, item) => {
    if (!acc[item.type]) acc[item.type] = [];
    acc[item.type].push(item);
    return acc;
  }, {} as Record<string, Item[]>);

  const canCook = (recipe: Recipe) => {
    return recipe.ingredients.every(
      (ing) => player.inventory.some((i) => i.id === ing.itemId && i.quantity >= ing.quantity)
    );
  };

  const handleSelectItem = (index: number) => {
    const item = player.inventory[index];
    setSelectedItemIndex(index);
    if (item.type === 'tool') {
      setSelectedTool(item.id === 'hoe' ? 'hoe' : item.id === 'watering_can' ? 'watering_can' : item.id === 'fishing_rod' ? 'fishing_rod' : 'none');
    }
    setScreen('game');
  };

  const handleCook = (recipe: Recipe) => {
    if (canCook(recipe)) {
      startCooking(recipe);
      setScreen('game');
    }
  };

  return (
    <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-amber-900 rounded-2xl border-4 border-amber-600 shadow-2xl w-full max-w-4xl max-h-[85vh] overflow-hidden">
        <div className="bg-amber-800 px-6 py-4 flex items-center justify-between border-b-2 border-amber-700">
          <h2 className="text-2xl font-bold text-amber-100">📦 背包</h2>
          <button
            onClick={() => setScreen('game')}
            className="text-amber-300 hover:text-amber-100 text-2xl transition-colors"
          >
            ✕
          </button>
        </div>

        <div className="flex border-b-2 border-amber-700">
          {(['items', 'recipes', 'fish'] as const).map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-6 py-3 font-semibold transition-colors ${
                activeTab === tab
                  ? 'bg-amber-700 text-amber-100'
                  : 'text-amber-300 hover:bg-amber-800 hover:text-amber-200'
              }`}
            >
              {tab === 'items' ? '物品' : tab === 'recipes' ? '菜谱' : '鱼类图鉴'}
            </button>
          ))}
        </div>

        <div className="p-6 overflow-y-auto max-h-[60vh]">
          {activeTab === 'items' && (
            <div className="space-y-6">
              {Object.entries(groupedItems).map(([type, items]) => (
                <div key={type}>
                  <h3 className="text-amber-300 font-semibold mb-3">
                    {typeNames[type] || type}
                  </h3>
                  <div className="grid grid-cols-4 sm:grid-cols-6 md:grid-cols-8 gap-3">
                    {items.map((item, idx) => {
                      const inventoryIndex = player.inventory.findIndex((i) => i.id === item.id);
                      return (
                        <button
                          key={item.id}
                          onClick={() => handleSelectItem(inventoryIndex)}
                          className={`relative bg-amber-800/50 rounded-lg p-3 border-2 transition-all hover:scale-105 ${
                            inventoryIndex === player.selectedItemIndex
                              ? 'border-amber-400 bg-amber-700/70'
                              : 'border-amber-700 hover:border-amber-500'
                          }`}
                        >
                          <div className="text-3xl mb-1">{item.icon}</div>
                          <div className="text-xs text-amber-200 truncate">{item.name}</div>
                          {item.quantity > 1 && (
                            <div className="absolute top-1 right-1 bg-amber-600 text-white text-xs px-2 py-0.5 rounded-full">
                              {item.quantity}
                            </div>
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
              {player.inventory.length === 0 && (
                <div className="text-center text-amber-400 py-8">
                  背包空空如也...
                </div>
              )}
            </div>
          )}

          {activeTab === 'recipes' && (
            <div className="grid gap-4">
              {Object.values(recipes).map((recipe) => {
                const cookable = canCook(recipe);
                return (
                  <div
                    key={recipe.id}
                    className={`p-4 rounded-lg border-2 transition-all ${
                      cookable
                        ? 'bg-amber-800/60 border-amber-500'
                        : 'bg-amber-900/40 border-amber-800 opacity-70'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <span className="text-3xl">{fishes[recipe.result.itemId]?.icon || items[recipe.result.itemId]?.icon || '🍽️'}</span>
                        <div>
                          <h4 className="text-amber-100 font-semibold">{recipe.name}</h4>
                          <p className="text-amber-400 text-sm">{recipe.description}</p>
                        </div>
                      </div>
                      <button
                        onClick={() => handleCook(recipe)}
                        disabled={!cookable}
                        className={`px-4 py-2 rounded-lg font-semibold transition-all ${
                          cookable
                            ? 'bg-green-600 hover:bg-green-500 text-white'
                            : 'bg-gray-600 text-gray-400 cursor-not-allowed'
                        }`}
                      >
                        烹饪
                      </button>
                    </div>
                    <div className="mt-3 flex flex-wrap gap-2">
                      {recipe.ingredients.map((ing) => {
                        const hasEnough = player.inventory.some(
                          (i) => i.id === ing.itemId && i.quantity >= ing.quantity
                        );
                        const item = player.inventory.find((i) => i.id === ing.itemId);
                        return (
                          <span
                            key={ing.itemId}
                            className={`text-sm px-3 py-1 rounded-full ${
                              hasEnough
                                ? 'bg-green-800/50 text-green-300'
                                : 'bg-red-900/50 text-red-400'
                            }`}
                          >
                            {item?.icon || '❓'} {item?.name || ing.itemId} ({item?.quantity || 0}/{ing.quantity})
                          </span>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {activeTab === 'fish' && (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
              {Object.values(fishes).map((fish) => {
                const discovered = discoveredFish.includes(fish.id);
                return (
                  <div
                    key={fish.id}
                    className={`p-4 rounded-lg border-2 text-center ${
                      discovered
                        ? 'bg-amber-800/50 border-amber-600'
                        : 'bg-amber-950/50 border-amber-900'
                    }`}
                  >
                    <div className="text-4xl mb-2">
                      {discovered ? '🐟' : '❓'}
                    </div>
                    <h4 className={`font-semibold ${discovered ? 'text-amber-100' : 'text-amber-600'}`}>
                      {discovered ? fish.name : '???'}
                    </h4>
                    {discovered && (
                      <>
                        <p className={`text-sm mt-1 ${rarityColors[fish.rarity]}`}>
                          {fish.rarity === 'common' ? '普通' : fish.rarity === 'uncommon' ? '稀有' : '珍稀'}
                        </p>
                        <p className="text-xs text-amber-400 mt-2">
                          {fish.description}
                        </p>
                        <div className="mt-2 text-xs text-amber-500">
                          <div>季节: {fish.seasons.map(s => s === 'spring' ? '春' : s === 'summer' ? '夏' : s === 'autumn' ? '秋' : '冬').join('/')}</div>
                        </div>
                      </>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <div className="bg-amber-800/50 px-6 py-3 text-center text-amber-300 text-sm border-t-2 border-amber-700">
          按 ESC 或 E 关闭 · 数字键 1-9 快速选择物品
        </div>
      </div>
    </div>
  );
}
