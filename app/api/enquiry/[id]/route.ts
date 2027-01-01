import { apiRoute } from "../../../lib/api-route";
import { database } from "../../../lib/db";
import { isAdmin, unauthorized } from "../../../lib/admin";
import { stages, projects, closed, money, stamp } from "../../../lib/crm";

type Context = { params: Promise<{ id: string }> };
const details = { activity: { orderBy: { createdAt: "desc" as const } }, alert: true };
const problem = (error: string, status = 400) => Response.json({ error }, { status });
const missing = () => problem("Enquiry not found.", 404);
const conflict = () => problem("This lead changed in another tab. Reopen it to see the latest details.", 409);

async function getHandler(_request: Request, { params }: Context) {
  if (!(await isAdmin())) return unauthorized();
  const { id } = await params;
  const enquiry = await database().enquiry.findUnique({ where: { id }, include: details });
  return enquiry
    ? Response.json({ enquiry }, { headers: { "Cache-Control": "private, no-store" } })
    : missing();
}

async function patchHandler(request: Request, { params }: Context) {
  if (!(await isAdmin())) return unauthorized();
  if (!request.headers.get("content-type")?.startsWith("application/json"))
    return new Response(null, { status: 415 });
  if (Number(request.headers.get("content-length")) > 32768) return new Response(null, { status: 413 });
  const input = await request.json().catch(() => null);
  if (!input || typeof input !== "object" || Array.isArray(input))
    return problem("Check the enquiry fields.");
  const { id } = await params;
  const db = database();
  const current = await db.enquiry.findUnique({ where: { id } });
  if (!current) return missing();
  if (input.updatedAt !== undefined && input.updatedAt !== current.updatedAt.toISOString()) return conflict();

  const {
    status = current.status,
    dealValue = current.dealValue,
    deliveryCost = current.deliveryCost,
    note = "",
    followUpAt,
    projectStage,
    projectName,
    targetDate,
  } = input;
  if (!stages.includes(status)) return problem("Choose a valid stage.");
  if (dealValue !== null && (!Number.isSafeInteger(dealValue) || dealValue < 0 || dealValue > 999999999))
    return problem("Enter a whole rupee amount up to 99,99,99,999.");
  if (
    deliveryCost !== null &&
    (!Number.isSafeInteger(deliveryCost) || deliveryCost < 0 || deliveryCost > 999999999)
  )
    return problem("Enter the delivery cost in whole rupees.");
  if (typeof note !== "string" || note.length > 4000)
    return problem("Notes can have up to 4,000 characters.");
  if (
    followUpAt != null &&
    (typeof followUpAt !== "string" ||
      !/^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d\.\d\d\dZ$/.test(followUpAt) ||
      !Number.isFinite(Date.parse(followUpAt)) ||
      new Date(followUpAt).toISOString() !== followUpAt)
  )
    return problem("Choose a valid follow-up time.");
  if (
    targetDate != null &&
    (typeof targetDate !== "string" ||
      !/^\d{4}-\d\d-\d\d$/.test(targetDate) ||
      !Number.isFinite(Date.parse(targetDate)) ||
      new Date(targetDate).toISOString().slice(0, 10) !== targetDate)
  )
    return problem("Choose a valid project date.");
  if (
    (projectStage !== undefined && !projects.includes(projectStage)) ||
    (projectName !== undefined && (typeof projectName !== "string" || projectName.length > 160))
  )
    return problem("Check the project name and stage.");
  if (status !== "Won" && [projectStage, projectName, targetDate].some((v) => v !== undefined))
    return problem("Projects require a won deal.");

  const next =
    closed(status) || followUpAt === null
      ? null
      : followUpAt === undefined
        ? current.followUpAt
        : new Date(followUpAt);
  const project =
    status === "Won"
      ? {
          projectName: projectName?.trim() ?? current.projectName,
          projectStage: projectStage ?? current.projectStage ?? projects[0],
          targetDate:
            targetDate === undefined ? current.targetDate : targetDate ? new Date(targetDate) : null,
        }
      : null;
  const changes: string[] = [];
  if (current.status !== status) changes.push(current.status + " → " + status);
  if (current.dealValue !== dealValue)
    changes.push(dealValue === null ? "Deal value cleared" : "Deal value " + money(dealValue));
  if (current.deliveryCost !== deliveryCost)
    changes.push(deliveryCost === null ? "Delivery cost cleared" : "Delivery cost " + money(deliveryCost));
  if (current.followUpAt?.getTime() !== next?.getTime())
    changes.push(
      next
        ? "Follow-up scheduled for " + stamp(next.toISOString(), true) + " IST"
        : closed(status)
          ? "Follow-up closed"
          : "Follow-up completed",
    );
  if (
    project &&
    (current.projectName !== project.projectName ||
      current.projectStage !== project.projectStage ||
      current.targetDate?.getTime() !== project.targetDate?.getTime())
  ) {
    changes.push(
      [
        project.projectName || "Project",
        project.projectStage,
        project.targetDate ? stamp(project.targetDate.toISOString()) : "No target date",
      ].join(" · "),
    );
  }
  const events: { kind: string; body: string }[] = [];
  if (changes.length) events.push({ kind: "update", body: changes.join("\n") });
  if (note.trim()) events.push({ kind: "note", body: note.trim() });
  if (!events.length) return problem("Make a change or enter a note first.");

  try {
    const enquiry = await db.enquiry.update({
      where: { id, updatedAt: current.updatedAt },
      data: {
        status,
        dealValue,
        deliveryCost,
        followUpAt: next,
        ...project,
        wonAt: status === "Won" ? (current.status === "Won" ? current.wonAt : new Date()) : null,
        updatedAt: new Date(),
        activity: { create: events },
      },
      include: details,
    });
    return Response.json({ success: true, enquiry }, { headers: { "Cache-Control": "private, no-store" } });
  } catch (error) {
    if (error instanceof Error && "code" in error && error.code === "P2025") return conflict();
    return problem("Unable to save changes. Please retry.", 503);
  }
}

export const GET = apiRoute("/api/enquiry/[id]", getHandler);
export const PATCH = apiRoute("/api/enquiry/[id]", patchHandler);
