// True if the string looks like a MongoDB ObjectId (24 hex characters).
// Checking this before findById avoids a CastError, which would become a 500.
export function isObjectId(id: string): boolean {
  return /^[a-f\d]{24}$/i.test(id);
}
