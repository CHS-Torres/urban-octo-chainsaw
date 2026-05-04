import ChessBoardSequence from '../components/ChessBoardSequence';

export const metadata = {
  title: 'High School Chess Club | Every Move Matters',
  description: 'Join our chess club. Strategy. Discipline. Excellence.',
};

export default function Home() {
  return (
    <main className="bg-[#050505] min-h-screen">
      <ChessBoardSequence />
    </main>
  );
}
