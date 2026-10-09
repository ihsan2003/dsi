import NextAuth from 'next-auth'
import CredentialsProvider from 'next-auth/providers/credentials'
import { PrismaAdapter } from '@auth/prisma-adapter'
import { prisma } from '@/lib/prisma'
import bcrypt from 'bcryptjs'

export const { handlers, signIn, signOut, auth } = NextAuth({
  adapter: PrismaAdapter(prisma),
  trustHost: true,
  session: { strategy: 'jwt' },
  pages: {
    signIn: '/login',
  },
  providers: [
    CredentialsProvider({
      name: 'credentials',
      credentials: {
        email: { label: 'Email', type: 'email' },
        password: { label: 'Mot de passe', type: 'password' },
      },
      async authorize(credentials, request) {
        if (!credentials?.email || !credentials?.password) return null
        const user = await prisma.user.findUnique({
          where: { email: credentials.email as string },
        })
        if (!user?.password) return null
        const isValid = await bcrypt.compare(credentials.password as string, user.password)
        if (!isValid) return null
        if (!user.actif) return null

        // Récupère l'adresse IP publique et le user-agent de la requête
        let adresseIp: string | null = null
        let userAgent: string | null = null
        try {
          const headers = (request as any)?.headers
          const get = (k: string) =>
            typeof headers?.get === 'function' ? headers.get(k) : headers?.[k]
          const xff = get('x-forwarded-for')
          adresseIp = (xff ? String(xff).split(',')[0].trim() : null)
            || get('x-real-ip') || get('cf-connecting-ip') || null
          userAgent = get('user-agent') || null
        } catch {}

        // Met à jour la dernière connexion et journalise l'historique
        await prisma.user.update({
          where: { id: user.id },
          data: { derniereConnexion: new Date() },
        })
        try {
          await prisma.historiqueConnexion.create({
            data: { utilisateurId: user.id, adresseIp, userAgent, succes: true },
          })
        } catch (e) {
          console.error('Historique connexion error:', e)
        }
        return { id: String(user.id), email: user.email, name: user.name, role: user.role }
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.role = (user as any).role
        token.id = user.id
      }
      return token
    },
    async session({ session, token }) {
      if (session.user) {
        (session.user as any).role = token.role
        ;(session.user as any).id = token.id
      }
      return session
    },
  },
})
