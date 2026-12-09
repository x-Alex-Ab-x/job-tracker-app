import ApplicationForm from "@/components/ApplicationForm";
import clientPromise from "@/lib/mongodb";
import type { Application } from "@/types/application";
import { ObjectId } from "mongodb";
import { notFound } from "next/navigation";

type EditApplicationPageProps = {
  params: Promise<{ id: string }>;
};

export default async function EditApplicationPage({
  params,
}: EditApplicationPageProps) {
  const { id } = await params;

  if (!ObjectId.isValid(id)) {
    notFound();
  }

  const client = await clientPromise;

  const application = await client
    .db("job_tracker")
    .collection<Omit<Application, "id">>("applications")
    .findOne({ _id: new ObjectId(id) });

  if (!application) {
    notFound();
  }

  return (
    <main className="min-h-screen bg-zinc-950 px-6 py-12 text-white">
      <section className="mx-auto max-w-5xl">
        <h1 className="mb-4 text-4xl font-bold tracking-tight">
          Modifier une candidature
        </h1>

        <p className="mb-10 text-slate-300">
          Modifiez les informations de votre candidature.
        </p>

        <ApplicationForm
          mode="edit"
          id={id}
          initialValues={{
            companyName: application.companyName,
            positionTitle: application.positionTitle,
            applicationDate: application.applicationDate,
            status: application.status,
          }}
        />
      </section>
    </main>
  );
}
