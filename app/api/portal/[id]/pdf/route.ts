import { portalGrant, problem } from "../../../../lib/billing-server";
import { documentPdf } from "../../../../lib/document-pdf";
export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const grant = await portalGrant();
  if (!grant) return problem("Open your private link to access this document.", 401);
  return documentPdf((await params).id, { enquiryId: grant.enquiryId });
}
