export function PageLoader() {
  return (
    <div className="grid min-h-[60vh] place-items-center" role="status" aria-label="Yükleniyor">
      <div className="size-10 animate-spin rounded-full border-3 border-primary/20 border-t-primary" />
    </div>
  );
}
