import { Component, Suspense, type ReactNode } from 'react';

// WebGL yoksa ya da sahne çökerse hiçbir şey çizmez; alttaki CSS gradyan yedeği görünür kalır.
// Kullanım: <SceneBoundary><LazyScene /></SceneBoundary> (LazyScene = React.lazy(() => import('./HeroScene')))
export class SceneBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    if (this.state.failed) return null;
    return <Suspense fallback={null}>{this.props.children}</Suspense>;
  }
}
