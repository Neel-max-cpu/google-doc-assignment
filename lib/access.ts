export const canAccess = (userId: string, ownerId: string, sharedWith: string[]) =>
  userId === ownerId || sharedWith.includes(userId);
