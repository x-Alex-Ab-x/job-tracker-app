"use client";

import type { ApplicationStatus } from "@/types/application";
import { useRouter } from "next/navigation";
import { useState } from "react";

type ApplicationFormProps = {
  mode: "create" | "edit";
  id?: string;
  initialValues?: {
    companyName: string;
    positionTitle: string;
    applicationDate: string;
    status: ApplicationStatus;
  };
};

export default function ApplicationForm({
  mode,
  id,
  initialValues,
}: ApplicationFormProps) {
  const router = useRouter();
  const isEditing = mode === "edit";

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [feedback, setFeedback] = useState("");

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (isSubmitting) return;

    if (isEditing && !id) {
      setFeedback("Identifiant de candidature manquant.");
      return;
    }

    const formData = new FormData(event.currentTarget);

    const companyName = formData.get("companyName");
    const positionTitle = formData.get("positionTitle");
    const applicationDate = formData.get("applicationDate");
    const status = formData.get("status");

    if (
      typeof companyName !== "string" ||
      typeof positionTitle !== "string" ||
      typeof applicationDate !== "string" ||
      typeof status !== "string" ||
      !companyName.trim() ||
      !positionTitle.trim() ||
      !applicationDate.trim() ||
      !status.trim()
    ) {
      setFeedback("Veuillez remplir correctement tous les champs.");
      return;
    }

    setFeedback("");
    setIsSubmitting(true);

    try {
      const url = isEditing ? `/api/applications/${id}` : "/api/applications";

      const response = await fetch(url, {
        method: isEditing ? "PATCH" : "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          companyName: companyName.trim(),
          positionTitle: positionTitle.trim(),
          applicationDate,
          status,
        }),
      });

      if (!response.ok) {
        setFeedback(
          isEditing
            ? "Erreur lors de la modification."
            : "Erreur lors de l'enregistrement.",
        );
        return;
      }

      router.push("/applications");
      router.refresh();
    } catch (error) {
      console.error("Erreur de communication :", error);
      setFeedback("Impossible de communiquer avec le serveur.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit}>
      <h2 className="mb-6 text-xl font-semibold text-white">
        {isEditing ? "Modifier la candidature" : "Ajouter une candidature"}
      </h2>

      <label htmlFor="companyName" className="mt-6 block">
        Nom de l&apos;entreprise
      </label>

      <input
        id="companyName"
        name="companyName"
        type="text"
        defaultValue={initialValues?.companyName ?? ""}
        placeholder="Ex. : Entreprise ABC"
        required
        className="mt-2 block w-full rounded-md border border-zinc-600 bg-zinc-800 px-3 py-2 text-white placeholder:text-zinc-500 focus:outline-none focus:ring-2 focus:ring-violet-500"
      />

      <label htmlFor="positionTitle" className="mt-6 block">
        Titre du poste
      </label>

      <input
        id="positionTitle"
        name="positionTitle"
        type="text"
        defaultValue={initialValues?.positionTitle ?? ""}
        placeholder="Ex. : Développeur Python"
        required
        className="mt-2 block w-full rounded-md border border-zinc-600 bg-zinc-800 px-3 py-2 text-white placeholder:text-zinc-500 focus:outline-none focus:ring-2 focus:ring-violet-500"
      />

      <div className="mt-6">
        <label htmlFor="applicationDate" className="block">
          Date de candidature
        </label>

        <input
          id="applicationDate"
          name="applicationDate"
          type="date"
          defaultValue={initialValues?.applicationDate ?? ""}
          required
          className="mt-2 block w-full rounded-md border border-zinc-600 bg-zinc-800 px-3 py-2 text-white focus:outline-none focus:ring-2 focus:ring-violet-500"
        />
      </div>

      <div className="mt-6">
        <label htmlFor="status" className="block">
          Statut
        </label>

        <select
          id="status"
          name="status"
          defaultValue={initialValues?.status ?? "Postulé"}
          className="mt-2 block w-full rounded-md border border-zinc-600 bg-zinc-800 px-3 py-2 text-white focus:outline-none focus:ring-2 focus:ring-violet-500"
        >
          <option value="Postulé">Postulé</option>
          <option value="En attente">En attente</option>
          <option value="Entrevue">Entrevue</option>
          <option value="Refusé">Refusé</option>
          <option value="Accepté">Accepté</option>
        </select>
      </div>

      <button
        type="submit"
        disabled={isSubmitting}
        className="mt-6 rounded-md bg-violet-500 px-4 py-2 text-white hover:bg-violet-600 focus:outline-none focus:ring-2 focus:ring-violet-500 disabled:cursor-not-allowed disabled:opacity-50"
      >
        {isSubmitting
          ? "Enregistrement..."
          : isEditing
            ? "Enregistrer les modifications"
            : "Ajouter la candidature"}
      </button>

      {feedback && (
        <p
          role="status"
          aria-live="polite"
          className="mt-4 text-sm text-slate-300"
        >
          {feedback}
        </p>
      )}
    </form>
  );
}
