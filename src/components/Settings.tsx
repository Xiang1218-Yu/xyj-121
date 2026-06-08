import { useGameStore } from '../game/store/useGameStore';

export function Settings() {
  const { settings, setSettings, setScreen, saveGame, player, day, season, year } = useGameStore();

  const seasonNames: Record<string, string> = {
    spring: '春',
    summer: '夏',
    autumn: '秋',
    winter: '冬',
  };

  return (
    <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-amber-900 rounded-2xl border-4 border-amber-600 shadow-2xl w-full max-w-lg overflow-hidden">
        <div className="bg-amber-800 px-6 py-4 flex items-center justify-between border-b-2 border-amber-700">
          <h2 className="text-2xl font-bold text-amber-100">⚙️ 设置</h2>
          <button
            onClick={() => setScreen('game')}
            className="text-amber-300 hover:text-amber-100 text-2xl transition-colors"
          >
            ✕
          </button>
        </div>

        <div className="p-6 space-y-6">
          <div className="bg-amber-800/50 rounded-lg p-4">
            <h3 className="text-amber-200 font-semibold mb-3">📊 游戏状态</h3>
            <div className="grid grid-cols-2 gap-3 text-sm">
              <div className="text-amber-300">
                玩家: <span className="text-amber-100">{player.name}</span>
              </div>
              <div className="text-amber-300">
                年龄: <span className="text-amber-100">{player.age} 岁</span>
              </div>
              <div className="text-amber-300">
                年份: <span className="text-amber-100">第 {year} 年</span>
              </div>
              <div className="text-amber-300">
                季节: <span className="text-amber-100">{seasonNames[season]}季</span>
              </div>
              <div className="text-amber-300">
                日期: <span className="text-amber-100">第 {day} 天</span>
              </div>
              <div className="text-amber-300">
                物品: <span className="text-amber-100">{player.inventory.length} 种</span>
              </div>
            </div>
          </div>

          <div className="space-y-4">
            <div>
              <label className="block text-amber-200 font-semibold mb-2">
                🎵 音乐音量: {Math.round(settings.musicVolume * 100)}%
              </label>
              <input
                type="range"
                min="0"
                max="1"
                step="0.05"
                value={settings.musicVolume}
                onChange={(e) => setSettings({ musicVolume: parseFloat(e.target.value) })}
                className="w-full h-2 bg-amber-800 rounded-lg appearance-none cursor-pointer accent-amber-400"
              />
            </div>

            <div>
              <label className="block text-amber-200 font-semibold mb-2">
                🔊 音效音量: {Math.round(settings.sfxVolume * 100)}%
              </label>
              <input
                type="range"
                min="0"
                max="1"
                step="0.05"
                value={settings.sfxVolume}
                onChange={(e) => setSettings({ sfxVolume: parseFloat(e.target.value) })}
                className="w-full h-2 bg-amber-800 rounded-lg appearance-none cursor-pointer accent-amber-400"
              />
            </div>

            <div>
              <label className="block text-amber-200 font-semibold mb-2">
                ⏱️ 游戏速度: {settings.gameSpeed.toFixed(1)}x
              </label>
              <input
                type="range"
                min="0.5"
                max="3"
                step="0.1"
                value={settings.gameSpeed}
                onChange={(e) => setSettings({ gameSpeed: parseFloat(e.target.value) })}
                className="w-full h-2 bg-amber-800 rounded-lg appearance-none cursor-pointer accent-amber-400"
              />
              <div className="flex justify-between text-xs text-amber-400 mt-1">
                <span>慢</span>
                <span>正常</span>
                <span>快</span>
              </div>
            </div>

            <div className="flex items-center justify-between">
              <label className="text-amber-200 font-semibold">
                📐 显示网格
              </label>
              <button
                onClick={() => setSettings({ showGrid: !settings.showGrid })}
                className={`w-14 h-7 rounded-full transition-colors relative ${
                  settings.showGrid ? 'bg-amber-500' : 'bg-amber-800'
                }`}
              >
                <div
                  className={`absolute top-1 w-5 h-5 bg-white rounded-full transition-transform ${
                    settings.showGrid ? 'translate-x-8' : 'translate-x-1'
                  }`}
                />
              </button>
            </div>
          </div>

          <div className="pt-4 border-t border-amber-700 space-y-3">
            <button
              onClick={() => {
                saveGame();
                setScreen('game');
              }}
              className="w-full py-3 bg-green-600 hover:bg-green-500 text-white font-semibold rounded-lg transition-colors"
            >
              💾 保存游戏
            </button>

            <button
              onClick={() => setScreen('title')}
              className="w-full py-3 bg-amber-700 hover:bg-amber-600 text-white font-semibold rounded-lg transition-colors"
            >
              🏠 返回标题
            </button>
          </div>
        </div>

        <div className="bg-amber-800/50 px-6 py-3 text-center text-amber-300 text-sm border-t-2 border-amber-700">
          按 ESC 关闭 · 游戏每 5 秒自动保存
        </div>
      </div>
    </div>
  );
}
