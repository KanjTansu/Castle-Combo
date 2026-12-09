import { Table } from '../App.tsx';
import { buildFixture } from './fixture.ts';

// Development-only (?preview=N, N = 2..5): the real Table over a hand-built fixture, with Suits, card info, Silver and Charms.
export function PreviewTable({ seats }: { seats: number }) {
  const { view, suitsOf, infoOf, resources } = buildFixture(seats);
  return <Table view={view} notice="" onHire={() => {}} presentation={{ suitsOf, infoOf, resources }} />;
}
