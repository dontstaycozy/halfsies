import { DemoStrip, LobbyForm } from '@/components/organisms';
import { LobbyTemplate } from '@/components/templates';

export const LobbyPage = () => <LobbyTemplate form={<LobbyForm />} picture={<DemoStrip />} />;
