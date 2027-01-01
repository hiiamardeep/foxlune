import { isAdmin, unauthorized } from "../../../../lib/admin";
import { documentPdf } from "../../../../lib/document-pdf";
export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!(await isAdmin())) return unauthorized();
  return documentPdf((await params).id, { admin: true });
}
