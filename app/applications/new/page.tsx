import ApplicationForm from "@/components/ApplicationForm";

export default function NewApplicationPage() {
  return (
    <main className="min-h-screen bg-zinc-950 px-6 py-12 text-white">
      <section className="mx-auto max-w-5xl">
        <h1 className="mb-4 text-4xl font-bold tracking-tight">
          Ajouter une candidature
        </h1>

        <p className="mb-10 max-w-2xl text-slate-300">
          Cette page me permet d&apos;ajouter de nouvelles candidatures et de
          suivre leur évolution.
        </p>

        <ApplicationForm mode="create" />
      </section>
    </main>
  );
}
