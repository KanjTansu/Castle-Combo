import { useEffect, useMemo, useState } from 'react';
import type { TableView } from '../../../server/src/view.ts';
import { Table } from '../App.tsx';
import { buildFixture } from './fixture.ts';
import { sampleCatalog } from './sampleCatalog.ts';

// Development-only (?preview=N, N = 2..5): the real Table over a hand-built fixture and the sample catalog.
// It first shows the last Seat's turn with Moonfall due after it, then yours, so the Moonfall banner plays once on load (reload to see it again).
// Actions do nothing here: pick, choose a neighbor and hover freely; ?mock plays a real game.
export function PreviewTable({ seats }: { seats: number }) {
  const { view } = useMemo(() => buildFixture(seats), [seats]);
  const before = useMemo((): TableView => ({ ...view, game: { ...view.game!, activeSeat: seats - 1, moonfallAfter: seats - 1 } }), [view, seats]);
  const [shown, setShown] = useState(before);
  useEffect(() => setShown(view), [view]);
  return <Table view={shown} notice="" onAction={() => {}} adventurers={sampleCatalog} />;
}
