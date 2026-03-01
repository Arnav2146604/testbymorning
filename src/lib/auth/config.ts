import NextAuth from "next-auth";
import GoogleProvider from "next-auth/providers/google";
import CredentialsProvider from "next-auth/providers/credentials";
import { PrismaAdapter } from "@auth/prisma-adapter";
import bcrypt from "bcryptjs";
import { db } from "@/lib/db";

export const {
  handlers: { GET, POST },
  auth,
  signIn,
  signOut,
} = NextAuth({
  adapter: PrismaAdapter(db) as any,
  session: { strategy: "jwt" },
  pages: {
    signIn: "/login",
    error: "/login",
  },
  providers: [
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID!,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
    }),
    CredentialsProvider({
      name: "credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) return null;

        const user = await db.user.findUnique({
          where: { email: credentials.email as string },
        });

        if (!user || !user.hashedPassword) return null;

        const isValid = await bcrypt.compare(
          credentials.password as string,
          user.hashedPassword
        );

        if (!isValid) return null;

        return {
          id: user.id,
          email: user.email,
          name: user.name,
          image: user.image,
          tier: user.tier,
          subscriptionStatus: user.subscriptionStatus,
        } as any;
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user, trigger, session }) {
      if (user) {
        token.id = user.id;
      }

      if (trigger === "update" && session) {
        token.name = session.name;
      }

      // Fetch latest tier info and auto-upgrade admin
      if (token.id) {
        const dbUser = await db.user.findUnique({
          where: { id: token.id as string },
          select: { tier: true, subscriptionStatus: true, email: true },
        });
        if (dbUser) {
          const adminEmails = (process.env.ADMIN_EMAILS || "")
            .split(",")
            .map((e) => e.trim().toLowerCase());
          const isAdminUser = adminEmails.includes(
            (dbUser.email || "").toLowerCase()
          );

          // Auto-upgrade admin to INTELLIGENCE tier
          if (isAdminUser && dbUser.tier !== "INTELLIGENCE") {
            await db.user.update({
              where: { id: token.id as string },
              data: { tier: "INTELLIGENCE", subscriptionStatus: "ACTIVE" },
            });
            token.tier = "INTELLIGENCE";
            token.subscriptionStatus = "ACTIVE";
          } else {
            token.tier = dbUser.tier;
            token.subscriptionStatus = dbUser.subscriptionStatus;
          }
        }
      }

      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.id = token.id as string;
        (session.user as any).tier = token.tier;
        (session.user as any).subscriptionStatus = token.subscriptionStatus;
      }
      return session;
    },
  },
  events: {
    async createUser({ user }) {
      // Track signup analytics
      await db.analyticsEvent.create({
        data: {
          userId: user.id,
          event: "USER_SIGNUP",
          data: { provider: "oauth" },
        },
      });
    },
  },
});

export async function getServerUser() {
  const session = await auth();
  if (!session?.user?.id) return null;

  const user = await db.user.findUnique({
    where: { id: session.user.id },
  });

  return user;
}

export function isAdmin(email: string): boolean {
  const adminEmails = (process.env.ADMIN_EMAILS || "").split(",").map((e) => e.trim());
  return adminEmails.includes(email);
}
