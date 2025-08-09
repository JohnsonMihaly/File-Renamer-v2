export { default } from "next-auth/middleware";

const E2E_NO_AUTH = (globalThis as any).process?.env?.E2E_NO_AUTH;

export const config = E2E_NO_AUTH === "1"
  ? { matcher: [] }
  : {
      matcher: [
        "/",
        "/batch/:path*",
        // Protected APIs (exclude health and auth)
        "/api/upload",
        "/api/parse",
        "/api/review/:path*",
        "/api/batch/:path*",
      ],
    };
