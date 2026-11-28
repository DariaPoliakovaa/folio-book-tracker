import { useParams } from 'react-router-dom';

export default function BookDetailsPage() {
  const { workId } = useParams();
  return (
    <section className="space-y-2">
      <h1 className="text-2xl font-semibold tracking-tight text-zinc-900">Book Details</h1>
      <p className="text-sm text-zinc-500">Work ID: {workId}</p>
    </section>
  );
}