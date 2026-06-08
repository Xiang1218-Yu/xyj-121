import { useGameStore } from './game/store/useGameStore';
import { GameCanvas } from './components/GameCanvas';
import { HUD } from './components/HUD';
import { DialogBox } from './components/DialogBox';
import { Inventory } from './components/Inventory';
import { TitleScreen } from './components/TitleScreen';
import { Settings } from './components/Settings';
import { ItemHotbar } from './components/ItemHotbar';

function App() {
  const { screen } = useGameStore();

  return (
    <div className="min-h-screen bg-gradient-to-b from-amber-100 to-orange-200 flex items-center justify-center overflow-hidden">
      {screen === 'title' && <TitleScreen />}

      {(screen === 'game' || screen === 'inventory' || screen === 'settings') && (
        <div className="relative w-full h-screen flex items-center justify-center bg-gradient-to-b from-sky-200 to-sky-100">
          <div className="relative">
            <GameCanvas width={960} height={720} />
            
            {screen === 'game' && (
              <>
                <HUD />
                <ItemHotbar />
                <DialogBox />
              </>
            )}
            
            {screen === 'inventory' && <Inventory />}
            {screen === 'settings' && <Settings />}
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
