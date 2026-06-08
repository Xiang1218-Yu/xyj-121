import { useGameStore } from '../game/store/useGameStore';

export function DialogBox() {
  const { currentDialogue, advanceDialogue } = useGameStore();

  if (!currentDialogue) return null;

  const { npc, text } = currentDialogue;

  const getFriendshipHearts = (friendship: number) => {
    const hearts = Math.floor(friendship / 10);
    return '❤️'.repeat(hearts) + '🖤'.repeat(10 - hearts);
  };

  return (
    <div className="absolute bottom-8 left-1/2 transform -translate-x-1/2 w-full max-w-2xl px-4">
      <div className="bg-amber-900/95 backdrop-blur-sm rounded-xl border-4 border-amber-600 shadow-2xl overflow-hidden">
        <div className="bg-amber-800 px-6 py-3 flex items-center justify-between border-b-2 border-amber-700">
          <div className="flex items-center gap-3">
            <div
              className="w-12 h-12 rounded-full border-2 border-amber-500 flex items-center justify-center text-2xl"
              style={{ backgroundColor: npc.spriteColor }}
            >
              👤
            </div>
            <div>
              <h3 className="text-amber-100 font-bold text-lg">{npc.name}</h3>
              <div className="text-xs">{getFriendshipHearts(npc.friendship)}</div>
            </div>
          </div>
          <div className="text-amber-300 text-sm animate-pulse">
            按 空格键 继续 ▶
          </div>
        </div>
        <div className="p-6">
          <p className="text-amber-100 text-lg leading-relaxed min-h-[60px]">
            {text}
          </p>
        </div>
      </div>
    </div>
  );
}
