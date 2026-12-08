import type { Result, TenantId } from "@donordesk/domain";

export interface StoredProfile {
  jobTitle: string | null;
  phone: string | null;
  hasAvatar: boolean;
  avatarUpdatedAt: Date | null;
}

export interface IUserProfileRepository {
  get(tenantId: TenantId, userId: string): Promise<Result<StoredProfile>>;
  saveDetails(tenantId: TenantId, userId: string, details: { jobTitle: string | null; phone: string | null }): Promise<Result<void>>;
  setAvatar(tenantId: TenantId, userId: string, picture: { bytes: Buffer; contentType: string }, at: Date): Promise<Result<void>>;
  clearAvatar(tenantId: TenantId, userId: string): Promise<Result<void>>;
  /** The picture of anyone in the same organisation, or null. */
  readAvatar(tenantId: TenantId, userId: string): Promise<Result<{ bytes: Buffer; contentType: string; updatedAt: Date } | null>>;
  /** Which of these people have a picture, with the time it was set (used to cache-bust the address). */
  avatarVersions(tenantId: TenantId, userIds: string[]): Promise<Result<Map<string, number>>>;
}
