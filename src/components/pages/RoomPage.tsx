import { useBooth } from '@/booth/store';
import {
  BoothControls,
  BoothStage,
  BoothStylePanel,
  Door,
  EditPanel,
  RoomBar,
  SaveActions,
  StripEditor,
} from '@/components/organisms';
import { RoomTemplate } from '@/components/templates';

export function RoomPage() {
  const editing = useBooth((s) => s.view === 'edit');
  return (
    <>
      <RoomTemplate
        mode={editing ? 'edit' : 'booth'}
        bar={<RoomBar />}
        stage={<BoothStage />}
        main={editing ? <StripEditor /> : <BoothControls />}
        side={editing ? <EditPanel key="edit" /> : <BoothStylePanel key="booth" />}
        actions={editing && <SaveActions />}
      />
      <Door />
    </>
  );
}
