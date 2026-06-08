import { useGameStore } from '../game/store/useGameStore';

const toolIcons: Record<string, string> = {
  hoe: '⛏️',
  watering_can: '💧',
  fishing_rod: '🎣',
};

export function ItemHotbar() {
  const { player, setSelectedItemIndex, setSelectedTool } = useGameStore();

  const handleSelect = (index: number) => {
    if (index >= 0 && index < player.inventory.length) {
      setSelectedItemIndex(index);
      const item = player.inventory[index];
      if (item.type === 'tool') {
        setSelectedTool(
          item.id === 'hoe' ? 'hoe' :
          item.id === 'watering_can' ? 'watering_can' :
          item.id === 'fishing_rod' ? 'fishing_rod' : 'none'
        );
      }
    }
  };

  const hotbarItems = player.inventory.slice(0, 9);

  return (
    <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 pointer-events-auto">
      <div className="bg-amber-900/90 backdrop-blur-sm rounded-xl px-3 py-2 border-2 border-amber-700 shadow-xl">
        <div className="flex gap-2">
          {hotbarItems.map((item, index) => (
            <button
              key={`${item.id}-${index}`}
              onClick={() => handleSelect(index)}
              className={`relative w-14 h-14 rounded-lg border-2 transition-all hover:scale-105 ${
                index === player.selectedItemIndex
                  ? 'border-amber-400 bg-amber-700/80 shadow-lg shadow-amber-500/30'
                  : 'border-amber-700 bg-amber-800/50 hover:border-amber-500'
              }`}
            >
              <div className="text-2xl">
                {item.type === 'tool' ? toolIcons[item.id] || item.icon : item.icon}
              </div>
              {item.quantity > 1 && (
                <div className="absolute bottom-0 right-1 text-amber-100 text-xs font-bold drop-shadow">
                  {item.quantity}
                </div>
              )}
              <div className="absolute -top-1 -left-1 w-5 h-5 bg-amber-600 rounded text-amber-100 text-xs flex items-center justify-center font-bold">
                {index + 1}
              </div>
            </button>
          ))}
          {hotbarItems.length < 9 && (
            <>
              {[...Array(9 - hotbarItems.length)].map((_, i) => (
                <div
                  key={`empty-${i}`}
                  className="w-14 h-14 rounded-lg border-2 border-amber-800/50 bg-amber-900/30"
                />
              ))}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
