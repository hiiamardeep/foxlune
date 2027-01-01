import { apiRoute } from "../../../../lib/api-route";
import { isAdmin, unauthorized } from "../../../../lib/admin";
import { documentPdf } from "../../../../lib/document-pdf";
async function getHandler(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!(await isAdmin())) return unauthorized();
  return documentPdf((await params).id, { admin: true });
}

export const GET = apiRoute("/api/billing/[id]/pdf", getHandler);
