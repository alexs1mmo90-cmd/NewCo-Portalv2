import { NextAuthOptions } from "next-auth"
import CredentialsProvider from "next-auth/providers/credentials"

// Extend the built-in session types
declare module "next-auth" {
  interface Session {
    accessToken?: string
    refreshToken?: string
    company?: string
    user: {
      id?: string
      email?: string | null
      name?: string | null
      company?: string
    }
  }
  
  interface User {
    id: string
    email: string
    name: string
    accessToken: string
    refreshToken: string
    company?: string
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    accessToken?: string
    refreshToken?: string
    company?: string
    accessTokenExpires?: number
  }
}

async function refreshAccessToken(token: any) {
  try {
    const clientCredentials = Buffer.from(
      `${process.env.OAUTH_CLIENT_ID}:${process.env.OAUTH_CLIENT_SECRET}`
    ).toString("base64")

    const response = await fetch(
      `${process.env.COMMERCE_CLOUD_BASE_URL}/authorizationserver/oauth/token`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/x-www-form-urlencoded",
          "Authorization": `Basic ${clientCredentials}`,
        },
        body: new URLSearchParams({
          grant_type: "refresh_token",
          refresh_token: token.refreshToken,
        }),
      }
    )

    const refreshedTokens = await response.json()

    if (!response.ok) {
      throw refreshedTokens
    }

    return {
      ...token,
      accessToken: refreshedTokens.access_token,
      accessTokenExpires: Date.now() + refreshedTokens.expires_in * 1000,
      refreshToken: refreshedTokens.refresh_token ?? token.refreshToken,
    }
  } catch (error) {
    console.error("Error refreshing access token:", error)
    return {
      ...token,
      error: "RefreshAccessTokenError",
    }
  }
}

export const authOptions: NextAuthOptions = {
  providers: [
    CredentialsProvider({
      id: "sap-commerce-cloud",
      name: "SAP Commerce Cloud",
      credentials: {
        username: { label: "Email", type: "email", placeholder: "your.email@company.com" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        if (!credentials?.username || !credentials?.password) {
          return null
        }

        try {
          // Build Basic Auth header with base64 encoded client credentials
          const clientCredentials = Buffer.from(
            `${process.env.OAUTH_CLIENT_ID}:${process.env.OAUTH_CLIENT_SECRET}`
          ).toString("base64")

          // Get OAuth token from SAP Commerce Cloud
          const tokenResponse = await fetch(
            `${process.env.COMMERCE_CLOUD_BASE_URL}/authorizationserver/oauth/token`,
            {
              method: "POST",
              headers: {
                "Content-Type": "application/x-www-form-urlencoded",
                "Authorization": `Basic ${clientCredentials}`,
              },
              body: new URLSearchParams({
                grant_type: "password",
                username: credentials.username,
                password: credentials.password,
                scope: "basic",
              }),
            }
          )

          if (!tokenResponse.ok) {
            console.error("Token request failed:", await tokenResponse.text())
            return null
          }

          const tokenData = await tokenResponse.json()

          // Get user profile from SAP Commerce Cloud
          const userResponse = await fetch(
            `${process.env.COMMERCE_CLOUD_BASE_URL}/occ/v2/${process.env.COMMERCE_CLOUD_BASE_SITE || "powertools"}/users/current`,
            {
              headers: {
                Authorization: `Bearer ${tokenData.access_token}`,
              },
            }
          )

          if (!userResponse.ok) {
            console.error("User profile request failed:", await userResponse.text())
            return null
          }

          const userData = await userResponse.json()

          return {
            id: userData.uid,
            email: userData.uid,
            name: userData.name || userData.firstName + " " + userData.lastName,
            accessToken: tokenData.access_token,
            refreshToken: tokenData.refresh_token,
            company: userData.defaultB2BUnit?.name || userData.orgUnit?.name,
          }
        } catch (error) {
          console.error("SAP Commerce Cloud authentication error:", error)
          return null
        }
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user }) {
      // Initial sign in
      if (user) {
        return {
          ...token,
          accessToken: user.accessToken,
          refreshToken: user.refreshToken,
          company: user.company,
          accessTokenExpires: Date.now() + 3600 * 1000, // 1 hour default
        }
      }

      // Return previous token if the access token has not expired yet
      if (token.accessTokenExpires && Date.now() < token.accessTokenExpires) {
        return token
      }

      // Access token has expired, try to refresh it
      return refreshAccessToken(token)
    },
    async session({ session, token }) {
      session.accessToken = token.accessToken
      session.refreshToken = token.refreshToken
      session.company = token.company
      
      if (session.user) {
        session.user.company = token.company
      }

      // Check for token refresh error
      if (token.error) {
        console.error("Session error:", token.error)
      }

      return session
    },
  },
  pages: {
    signIn: "/auth/signin",
    error: "/auth/error",
  },
  session: {
    strategy: "jwt",
    maxAge: 24 * 60 * 60, // 24 hours
  },
  debug: process.env.NODE_ENV === "development",
}
