import { Component, type ReactNode } from 'react';

export class ErrorBoundary extends Component<{ children: ReactNode }, { error: Error | null }> {
  state = { error: null as Error | null };

  static getDerivedStateFromError(error: Error) {
    return { error };
  }

  componentDidCatch(error: Error) {
    console.error(error);
  }

  render() {
    if (!this.state.error) return this.props.children;
    return (
      <div role="alert" className="grid min-h-dvh place-items-center bg-background p-6 text-center">
        <div className="max-w-md">
          <p className="text-sm font-semibold text-primary">Beklenmedik bir hata</p>
          <h1 className="mt-2 text-3xl font-extrabold">Bir şeyler ters gitti</h1>
          <p className="mt-3 text-muted-foreground">Sayfayı yenilemeyi deneyin. Sorun sürerse daha sonra tekrar ziyaret edin.</p>
          <button
            onClick={() => window.location.assign('/')}
            className="mt-6 h-11 rounded-xl bg-primary px-5 font-semibold text-on-primary hover:bg-primary-hover"
          >
            Ana sayfaya dön
          </button>
        </div>
      </div>
    );
  }
}
