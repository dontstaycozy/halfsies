import { useBooth } from '@/booth/store';
import { Card } from '@/components/atoms';
import { BoothControls, BoothStage, DesignPanel, EditPanel, RoomBar, StripEditor } from '@/components/organisms';
import { RoomTemplate } from '@/components/templates';

export function RoomPage() {
  const editing = useBooth((s) => s.view === 'edit');
  return (
    <RoomTemplate
      mode={editing ? 'edit' : 'booth'}
      bar={<RoomBar />}
      stage={<BoothStage />}
      main={editing ? <StripEditor /> : <BoothControls />}
      side={
        editing ? (
          <EditPanel />
        ) : (
          <Card>
            <DesignPanel preview />
          </Card>
        )
      }
    />
  );
}
