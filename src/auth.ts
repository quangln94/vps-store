import NextAuth from "next-auth";
import Google from "next-auth/providers/google";

export const { handlers, auth } = NextAuth({
  secret: process.env.AUTH_SECRET,
  providers: [Google],
  session: { strategy: "jwt" },
  trustHost: true,
  debug: process.env.NODE_ENV === "development",
  pages: {
    signIn: "/",
  },
});
