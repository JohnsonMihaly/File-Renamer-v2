import NextAuth, { type NextAuthOptions, getServerSession } from "next-auth";
import EmailProvider from "next-auth/providers/email";

const env = (globalThis as any).process?.env ?? {};

export const authOptions: NextAuthOptions = {
  providers: [
    EmailProvider({
      server: env.EMAIL_SERVER,
      from: env.EMAIL_FROM,
    }),
  ],
  secret: env.AUTH_SECRET,
  session: { strategy: "jwt" },
  pages: {
    signIn: "/signin",
  },
};

export async function requireSession() {
  // Allow bypassing auth for automated E2E/local tests
  const E2E_NO_AUTH = env.E2E_NO_AUTH;
  if (E2E_NO_AUTH === "1") {
    return { user: { email: "test@example.com" } } as any;
  }
  const session = await getServerSession(authOptions);
  if (!session || !session.user?.email) return null;
  return session;
}
