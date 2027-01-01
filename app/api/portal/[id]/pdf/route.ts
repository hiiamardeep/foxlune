import { apiRoute } from "../../../../lib/api-route";
import { portalGrant, problem } from "../../../../lib/billing-server";
import { documentPdf } from "../../../../lib/document-pdf";
async function getHandler(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const grant = await portalGrant();
  if (!grant) return problem("Open your private link to access this document.", 401);
  return documentPdf((await params).id, { enquiryId: grant.enquiryId });
}

export const GET = apiRoute("/api/portal/[id]/pdf", getHandler);
