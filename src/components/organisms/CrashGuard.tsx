import { Component, type ReactNode } from 'react';
import { saveStrip } from '@/booth/saving';
import { getBooth, hasPhotos } from '@/booth/store';
import { Button } from '@/components/atoms';
import styles from './CrashGuard.module.css';

/** Without this, one mistake while drawing the page leaves it blank. The photos are kept outside of it. */
export class CrashGuard extends Component<{ children: ReactNode }, { crashed: boolean }> {
  state = { crashed: false };

  static getDerivedStateFromError() {
    return { crashed: true };
  }

  render() {
    if (!this.state.crashed) return this.props.children;
    const photos = hasPhotos(getBooth().shots);
    return (
      <main className={styles.crash}>
        <h1>Something went wrong</h1>
        <p role="alert">
          {photos ? 'Your photos are still here. Save your strip before you do anything else.' : 'Sorry about that.'}
        </p>
        <div className={styles.actions}>
          {photos && (
            <Button primary onClick={() => void saveStrip('strip')}>
              Save the strip
            </Button>
          )}
          <Button onClick={() => this.setState({ crashed: false })}>Try again</Button>
          <Button onClick={() => location.reload()}>Reload the page</Button>
        </div>
      </main>
    );
  }
}
