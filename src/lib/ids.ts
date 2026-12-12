// Ali je besedilo veljaven id (uuid)? Id pride iz URL-ja (npr. /admin/teams/<id>), kamor lahko
// kdo vpiše karkoli – baza bi za neveljaven uuid vrnila napako namesto "ni najdeno".
// Uporaba v api.ts:  if (!isUuid(eventId)) return null;  // zaslon pokaže "Dogodka ni"
export function isUuid(id: string): boolean {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id);
}
