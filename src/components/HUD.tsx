import { useGameStore } from '../game/store/useGameStore';
import { Season } from '../types/game';

const seasonNames: Record<Season, string> = {
  spring: '春',
  summer: '夏',
  autumn: '秋',
  winter: '冬',
};

const seasonColors: Record<Season, string> = {
  spring: 'text-green-400',
  summer: 'text-yellow-400',
  autumn: 'text-orange-400',
  winter: 'text-blue-300',
};

const weatherNames: Record<string, string> = {
  sunny: '☀️ 晴',
  rainy: '🌧️ 雨',
  snowy: '❄️ 雪',
  cloudy: '☁️ 阴',
};

const toolNames: Record<string, string> = {
  hoe: '锄头',
  watering_can: '水壶',
  fishing_rod: '鱼竿',
  none: '空手',
};

export function HUD() {
  const { day, season, year, timeOfDay, weather, player } = useGameStore();

  const formatTime = (time: number) => {
    const hours = Math.floor(time);
    const minutes = Math.floor((time % 1) * 60);
    return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}`;
  };

  const getTimePeriod = (time: number) => {
    if (time >= 5 && time < 9) return '清晨';
    if (time >= 9 && time < 12) return '上午';
    if (time >= 12 && time < 14) return '正午';
    if (time >= 14 && time < 17) return '下午';
    if (time >= 17 && time < 20) return '黄昏';
    if (time >= 20 && time < 23) return '夜晚';
    return '深夜';
  };

  const selectedItem = player.inventory[player.selectedItemIndex];

  return (
    <div className="absolute top-4 left-4 right-4 flex justify-between items-start pointer-events-none">
      <div className="bg-amber-900/90 backdrop-blur-sm rounded-lg px-4 py-3 border-2 border-amber-700 shadow-lg">
        <div className="flex items-center gap-3">
          <div className={`text-2xl font-bold ${seasonColors[season]}`}>
            {seasonNames[season]}
          </div>
          <div className="text-amber-100">
            <div className="text-lg font-semibold">第 {year} 年</div>
            <div className="text-sm text-amber-200">第 {day} 天</div>
          </div>
        </div>
        <div className="mt-2 flex items-center gap-4">
          <div className="text-amber-100">
            <span className="text-xl font-mono">{formatTime(timeOfDay)}</span>
            <span className="ml-2 text-sm text-amber-200">{getTimePeriod(timeOfDay)}</span>
          </div>
          <div className="text-amber-100 text-sm">
            {weatherNames[weather]}
          </div>
        </div>
      </div>

      <div className="bg-amber-900/90 backdrop-blur-sm rounded-lg px-4 py-3 border-2 border-amber-700 shadow-lg">
        <div className="text-amber-100 text-sm mb-2">
          年龄: <span className="font-semibold">{player.age} 岁</span>
        </div>
        <div className="mb-2">
          <div className="text-amber-200 text-xs mb-1">体力</div>
          <div className="w-32 h-3 bg-amber-950 rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-green-500 to-green-400 transition-all duration-300"
              style={{ width: `${(player.energy / player.maxEnergy) * 100}%` }}
            />
          </div>
        </div>
        <div className="text-amber-100 text-sm">
          当前: <span className="font-semibold text-amber-200">
            {selectedItem ? selectedItem.name : toolNames[player.selectedTool]}
          </span>
        </div>
      </div>
    </div>
  );
}
