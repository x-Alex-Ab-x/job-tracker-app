import clientPromise from "@/lib/mongodb";
import type { Application, ApplicationStatus } from "@/types/application";
import { ObjectId } from "mongodb";
import { NextResponse } from "next/server";

type RouteContext = {
  params: Promise<{ id: string }>;
};

const allowedStatuses: ApplicationStatus[] = [
  "Postulé",
  "En attente",
  "Entrevue",
  "Refusé",
  "Accepté",
];

export async function PATCH(request: Request, { params }: RouteContext) {
  try {
    const { id } = await params;

    if (!ObjectId.isValid(id)) {
      return NextResponse.json(
        { error: "Identifiant invalide." },
        { status: 400 },
      );
    }

    let body: unknown;

    try {
      body = await request.json();
    } catch {
      return NextResponse.json(
        { error: "Format JSON invalide." },
        { status: 400 },
      );
    }

    if (typeof body !== "object" || body === null || Array.isArray(body)) {
      return NextResponse.json(
        { error: "Données invalides." },
        { status: 400 },
      );
    }

    const data = body as Record<string, unknown>;

    const { companyName, positionTitle, applicationDate, status } = data;

    if (
      typeof companyName !== "string" ||
      typeof positionTitle !== "string" ||
      typeof applicationDate !== "string" ||
      typeof status !== "string" ||
      !companyName.trim() ||
      !positionTitle.trim() ||
      !applicationDate.trim() ||
      !allowedStatuses.some((value) => value === status)
    ) {
      return NextResponse.json(
        { error: "Champs invalides ou manquants." },
        { status: 400 },
      );
    }

    const datePattern = /^\d{4}-\d{2}-\d{2}$/;

    const parsedDate = new Date(`${applicationDate}T00:00:00Z`);

    if (
      !datePattern.test(applicationDate) ||
      Number.isNaN(parsedDate.getTime()) ||
      parsedDate.toISOString().slice(0, 10) !== applicationDate
    ) {
      return NextResponse.json({ error: "Date invalide." }, { status: 400 });
    }

    const client = await clientPromise;

    const collection = client
      .db("job_tracker")
      .collection<Omit<Application, "id">>("applications");

    const result = await collection.updateOne(
      { _id: new ObjectId(id) },
      {
        $set: {
          companyName: companyName.trim(),
          positionTitle: positionTitle.trim(),
          applicationDate,
          status: status as ApplicationStatus,
        },
      },
    );

    if (result.matchedCount === 0) {
      return NextResponse.json(
        { error: "Candidature introuvable." },
        { status: 404 },
      );
    }

    return NextResponse.json({
      message: "Candidature modifiée avec succès.",
    });
  } catch (error) {
    console.error("Erreur de modification :", error);

    return NextResponse.json(
      { error: "Erreur interne du serveur." },
      { status: 500 },
    );
  }
}
