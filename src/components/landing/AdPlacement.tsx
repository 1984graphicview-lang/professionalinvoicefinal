const AdPlacement = ({ id }: { id: string }) => (
  <div className="py-6">
    <div className="container">
      <div className="bg-muted/50 rounded-xl border border-border border-dashed p-8 text-center">
        <p className="text-xs text-muted-foreground uppercase tracking-wider">Advertisement</p>
        <p className="text-sm text-muted-foreground mt-1">Ad Slot — {id}</p>
      </div>
    </div>
  </div>
);

export default AdPlacement;
