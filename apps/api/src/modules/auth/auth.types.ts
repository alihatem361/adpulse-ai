export type AuthenticatedUser = {
  id: string;
  email: string | null;
  userMetadata: Record<string, unknown>;
  createdAt?: string;
};
