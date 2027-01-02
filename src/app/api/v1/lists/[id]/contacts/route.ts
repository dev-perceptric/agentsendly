import { apiError, apiFail, apiJson } from "@/mail/lib/api/errors";
import { logged } from "@/mail/lib/api/log";
import { keyed, PEOPLE_PER_MINUTE } from "@/mail/lib/api/v1";
import { validAddress } from "@/mail/lib/email/mime";
import { dbError } from "@/mail/lib/errors";
import { isUuid } from "@/mail/lib/uuid";

// Take one person off a list: DELETE ?email= with lists:write. They stay in the audience. People are put on a list by
// POST /api/v1/contacts with its ID. A test key's call is checked and changes nothing.
async function delete_(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const c = await keyed(request, "lists:write", PEOPLE_PER_MINUTE);
  if ("denied" in c) return c.denied;
  const { id } = await params;
  const email = (new URL(request.url).searchParams.get("email") ?? "").trim().toLowerCase();
  if (!validAddress(email)) return apiError("validation_error", "invalid_fields", "Pass ?email=.", { requestId: c.rid, errors: [{ field: "email", message: "Check this address." }] });
  const none = (message: string) => apiError("not_found_error", "not_found", message, { requestId: c.rid });
  if (!isUuid(id)) return none("No list has this ID.");
  const list = await c.sb.from("lists").select("id").eq("workspace_id", c.workspaceId).eq("id", id).maybeSingle();
  if (list.error) return apiFail(dbError(list.error), { requestId: c.rid });
  if (!list.data) return none("No list has this ID.");
  const person = await c.sb.from("contacts").select("id, list_members!inner(list_id)").eq("workspace_id", c.workspaceId).eq("email", email).eq("list_members.list_id", id).maybeSingle();
  if (person.error) return apiFail(dbError(person.error), { requestId: c.rid });
  if (!person.data) return none("Nobody on this list has this address.");
  if (!c.test) {
    const { error } = await c.sb.rpc("list_members_set", { p_ws: c.workspaceId, p_list: id, p_contacts: [(person.data as { id: string }).id], p_on: false });
    if (error) return apiFail(dbError(error), { requestId: c.rid });
  }
  return apiJson({ removed: true, email, test: !!c.test, request_id: c.rid }, { requestId: c.rid });
}

export const DELETE = logged("/api/v1/lists/{id}/contacts", delete_);
