import { useGame } from '../store/useGame';
import LoadingScreen from './LoadingScreen';
import MainMenu from './MainMenu';
import RewardsPage from './RewardsPage';
import LeaderboardPage from './LeaderboardPage';
import HUD from './HUD';
import { PauseMenu, GameOver } from './Overlays';
import { HelpModal, SettingsModal } from './Modals';
import NameModal from './NameModal';
import PWAInstallModal from './PWAInstallModal';

export default function UI() {
  const status = useGame((s) => s.status);
  const screen = useGame((s) => s.screen);
  const modal = useGame((s) => s.modal);
  const needsRegistration = useGame((s) => s.needsRegistration);

  return (
    <div className="ui">
      {status === 'menu' && screen === 'loading' && <LoadingScreen />}
      {status === 'menu' && screen === 'home' && <MainMenu />}
      {status === 'menu' && screen === 'rewards' && <RewardsPage />}
      {status === 'menu' && screen === 'leaderboard' && <LeaderboardPage />}
      {(status !== 'menu' || screen === 'ready') && <HUD />}
      {status === 'paused' && <PauseMenu />}
      {status === 'over' && <GameOver />}
      {modal === 'help' && <HelpModal />}
      {modal === 'settings' && <SettingsModal />}
      {status === 'menu' && screen === 'home' && needsRegistration && <NameModal />}
      <PWAInstallModal />
    </div>
  );
}
