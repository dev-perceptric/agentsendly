import type { Access } from "./accessLevels";

/** A refusal with its HTTP status and a code apps can read. */
export class ApiError extends Error {
  constructor(
    public status: number,
    public code: string,
    message: string,
  ) {
    super(message);
  }
}

/** Who an MCP request acts as: a person, in one workspace, through an app they connected. */
export type ApiCtx = {
  grantId: string;
  workspaceId: string;
  workspaceName: string;
  userId: string;
  role: "owner" | "admin" | "member";
  access: Access;
};
