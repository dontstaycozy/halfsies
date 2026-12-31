import { useBooth } from '@/booth/store';
import { Toast } from '@/components/atoms';
import { CrashGuard } from '@/components/organisms';
import { LobbyPage, RoomPage } from '@/components/pages';
import { usePageColors } from '@/hooks/usePageColors';

export function App() {
  const inLobby = useBooth((s) => s.view === 'lobby');
  const toast = useBooth((s) => s.toast);
  usePageColors();
  return (
    <>
      <CrashGuard>{inLobby ? <LobbyPage /> : <RoomPage />}</CrashGuard>
      <Toast text={toast?.text} />
    </>
  );
}
