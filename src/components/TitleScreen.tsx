import { useState, useEffect } from 'react';
import { useGameStore } from '../game/store/useGameStore';

export function TitleScreen() {
  const { newGame, loadGame, hasSave, deleteSave, setPlayerName, setPlayerAppearance } = useGameStore();
  const [showNewGame, setShowNewGame] = useState(false);
  const [playerName, setName] = useState('');
  const [hairColor, setHairColor] = useState('#4A3728');
  const [shirtColor, setShirtColor] = useState('#42A5F5');
  const [pantsColor, setPantsColor] = useState('#5D4037');
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [hasExistingSave, setHasExistingSave] = useState(false);

  useEffect(() => {
    setHasExistingSave(hasSave());
  }, [hasSave]);

  const hairColors = ['#4A3728', '#1B1B1B', '#D4A574', '#8B4513', '#FFD700', '#FF6B6B', '#9B59B6', '#3498DB'];
  const shirtColors = ['#42A5F5', '#66BB6A', '#FFA726', '#EF5350', '#AB47BC', '#26A69A', '#FFEE58', '#8D6E63'];
  const pantsColors = ['#5D4037', '#212121', '#1565C0', '#2E7D32', '#6A1B9A', '#C62828', '#EF6C00', '#424242'];

  const handleNewGame = () => {
    if (playerName.trim()) {
      setPlayerName(playerName.trim());
      setPlayerAppearance(hairColor, shirtColor, pantsColor);
      newGame();
    }
  };

  const handleLoadGame = () => {
    loadGame();
  };

  const handleDeleteSave = () => {
    deleteSave();
    setHasExistingSave(false);
    setShowDeleteConfirm(false);
  };

  return (
    <div className="fixed inset-0 bg-gradient-to-b from-amber-200 via-orange-200 to-amber-300 flex items-center justify-center overflow-hidden">
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        {[...Array(20)].map((_, i) => (
          <div
            key={i}
            className="absolute text-4xl animate-float"
            style={{
              left: `${Math.random() * 100}%`,
              top: `${Math.random() * 100}%`,
              animationDelay: `${Math.random() * 5}s`,
              animationDuration: `${3 + Math.random() * 4}s`,
            }}
          >
            {['🌸', '🌿', '🍃', '🌻', '🌾', '🍂', '❄️'][i % 7]}
          </div>
        ))}
      </div>

      <div className="relative z-10 text-center px-4">
        <h1 className="text-6xl md:text-8xl font-bold text-amber-800 mb-4 drop-shadow-lg">
          小岛岁月
        </h1>
        <p className="text-xl md:text-2xl text-amber-700 mb-12 font-light">
          一段慢节奏的小岛生活
        </p>

        {!showNewGame ? (
          <div className="space-y-4 max-w-md mx-auto">
            <button
              onClick={() => setShowNewGame(true)}
              className="w-full py-4 px-8 bg-amber-600 hover:bg-amber-500 text-white text-xl font-semibold rounded-xl shadow-lg transform hover:scale-105 transition-all duration-200 border-b-4 border-amber-800"
            >
              🌱 开始新生活
            </button>

            {hasExistingSave && (
              <>
                <button
                  onClick={handleLoadGame}
                  className="w-full py-4 px-8 bg-green-600 hover:bg-green-500 text-white text-xl font-semibold rounded-xl shadow-lg transform hover:scale-105 transition-all duration-200 border-b-4 border-green-800"
                >
                  📖 继续游戏
                </button>
                <button
                  onClick={() => setShowDeleteConfirm(true)}
                  className="w-full py-2 px-8 text-red-600 hover:text-red-500 text-sm font-medium transition-colors"
                >
                  删除存档
                </button>
              </>
            )}
          </div>
        ) : (
          <div className="bg-amber-100/90 backdrop-blur-sm rounded-2xl p-8 max-w-lg mx-auto border-4 border-amber-400 shadow-2xl">
            <h2 className="text-2xl font-bold text-amber-800 mb-6">创建你的角色</h2>

            <div className="mb-6">
              <label className="block text-amber-700 font-semibold mb-2 text-left">名字</label>
              <input
                type="text"
                value={playerName}
                onChange={(e) => setName(e.target.value)}
                placeholder="输入你的名字..."
                maxLength={10}
                className="w-full px-4 py-3 rounded-lg border-2 border-amber-300 focus:border-amber-500 focus:outline-none text-amber-800 bg-white"
              />
            </div>

            <div className="mb-6">
              <div className="flex justify-center mb-4">
                <div
                  className="w-32 h-32 rounded-2xl border-4 border-amber-400 flex items-center justify-center text-6xl"
                  style={{ backgroundColor: shirtColor }}
                >
                  <div className="text-center">
                    <div
                      className="w-12 h-6 rounded-t-full mx-auto mb-1"
                      style={{ backgroundColor: hairColor }}
                    />
                    <div
                      className="w-16 h-20 rounded-lg mx-auto"
                      style={{ backgroundColor: pantsColor }}
                    />
                  </div>
                </div>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="block text-amber-700 font-semibold mb-2 text-left text-sm">发色</label>
                  <div className="flex gap-2 flex-wrap">
                    {hairColors.map((color) => (
                      <button
                        key={color}
                        onClick={() => setHairColor(color)}
                        className={`w-10 h-10 rounded-lg border-2 transition-transform hover:scale-110 ${
                          hairColor === color ? 'border-amber-600 scale-110' : 'border-amber-300'
                        }`}
                        style={{ backgroundColor: color }}
                      />
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-amber-700 font-semibold mb-2 text-left text-sm">上衣颜色</label>
                  <div className="flex gap-2 flex-wrap">
                    {shirtColors.map((color) => (
                      <button
                        key={color}
                        onClick={() => setShirtColor(color)}
                        className={`w-10 h-10 rounded-lg border-2 transition-transform hover:scale-110 ${
                          shirtColor === color ? 'border-amber-600 scale-110' : 'border-amber-300'
                        }`}
                        style={{ backgroundColor: color }}
                      />
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-amber-700 font-semibold mb-2 text-left text-sm">裤子颜色</label>
                  <div className="flex gap-2 flex-wrap">
                    {pantsColors.map((color) => (
                      <button
                        key={color}
                        onClick={() => setPantsColor(color)}
                        className={`w-10 h-10 rounded-lg border-2 transition-transform hover:scale-110 ${
                          pantsColor === color ? 'border-amber-600 scale-110' : 'border-amber-300'
                        }`}
                        style={{ backgroundColor: color }}
                      />
                    ))}
                  </div>
                </div>
              </div>
            </div>

            <div className="flex gap-3">
              <button
                onClick={() => setShowNewGame(false)}
                className="flex-1 py-3 px-6 bg-gray-400 hover:bg-gray-500 text-white font-semibold rounded-xl transition-colors"
              >
                返回
              </button>
              <button
                onClick={handleNewGame}
                disabled={!playerName.trim()}
                className={`flex-1 py-3 px-6 font-semibold rounded-xl transition-all ${
                  playerName.trim()
                    ? 'bg-green-600 hover:bg-green-500 text-white hover:scale-105'
                    : 'bg-gray-300 text-gray-500 cursor-not-allowed'
                }`}
              >
                开始冒险
              </button>
            </div>
          </div>
        )}

        <div className="mt-12 text-amber-700 text-sm max-w-md mx-auto">
          <p className="mb-2">🎮 操作指南</p>
          <div className="grid grid-cols-2 gap-2 text-left text-amber-600">
            <div>WASD / 方向键 - 移动</div>
            <div>空格 - 交互 / 确认</div>
            <div>E - 打开背包</div>
            <div>ESC - 设置 / 取消</div>
            <div>1-9 - 选择物品</div>
            <div>鼠标点击 - 交互</div>
          </div>
        </div>

        <p className="mt-8 text-amber-600 text-xs">
          没有目标，没有任务，只是在小岛上慢慢生活 🌅
        </p>
      </div>

      {showDeleteConfirm && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50">
          <div className="bg-amber-100 rounded-2xl p-8 max-w-sm mx-4 border-4 border-red-400">
            <h3 className="text-xl font-bold text-red-600 mb-4">确认删除存档？</h3>
            <p className="text-amber-700 mb-6">此操作无法撤销，所有进度将永久丢失。</p>
            <div className="flex gap-3">
              <button
                onClick={() => setShowDeleteConfirm(false)}
                className="flex-1 py-2 px-4 bg-gray-400 hover:bg-gray-500 text-white rounded-lg transition-colors"
              >
                取消
              </button>
              <button
                onClick={handleDeleteSave}
                className="flex-1 py-2 px-4 bg-red-600 hover:bg-red-500 text-white rounded-lg transition-colors"
              >
                确认删除
              </button>
            </div>
          </div>
        </div>
      )}

      <style>{`
        @keyframes float {
          0%, 100% { transform: translateY(0) rotate(0deg); opacity: 0.6; }
          50% { transform: translateY(-20px) rotate(10deg); opacity: 1; }
        }
        .animate-float {
          animation: float ease-in-out infinite;
        }
      `}</style>
    </div>
  );
}
