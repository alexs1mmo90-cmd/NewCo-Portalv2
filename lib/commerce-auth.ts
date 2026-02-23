// SAP Commerce Cloud Authentication Service
// Following SAP's recommended OAuth2 password grant flow

export class CommerceAuthService {
  private baseUrl: string
  private clientId: string
  private clientSecret: string

  constructor() {
    this.baseUrl = process.env.COMMERCE_CLOUD_BASE_URL!
    this.clientId = process.env.OAUTH_CLIENT_ID!
    this.clientSecret = process.env.OAUTH_CLIENT_SECRET!
  }

  /**
   * Authenticate user with SAP Commerce Cloud OAuth2 password grant
   */
  async authenticate(username: string, password: string) {
    const credentials = Buffer.from(`${this.clientId}:${this.clientSecret}`).toString('base64')

    const response = await fetch(`${this.baseUrl}/authorizationserver/oauth/token`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
        'Authorization': `Basic ${credentials}`
      },
      body: new URLSearchParams({
        'grant_type': 'password',
        'username': username,
        'password': password
        // Don't specify scope - let OAuth client use its default
      })
    })

    if (!response.ok) {
      const error = await response.json()
      console.error('Authentication failed:', error)
      throw new Error(`Authentication failed: ${error.error_description || error.error}`)
    }

    return response.json()
  }

  /**
   * Refresh access token using refresh token
   */
  async refreshToken(refreshToken: string) {
    const credentials = Buffer.from(`${this.clientId}:${this.clientSecret}`).toString('base64')

    const response = await fetch(`${this.baseUrl}/authorizationserver/oauth/token`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
        'Authorization': `Basic ${credentials}`
      },
      body: new URLSearchParams({
        'grant_type': 'refresh_token',
        'refresh_token': refreshToken
      })
    })

    if (!response.ok) {
      throw new Error('Token refresh failed')
    }

    return response.json()
  }
}

// Singleton instance
let authServiceInstance: CommerceAuthService | null = null

export function getAuthService(): CommerceAuthService {
  if (!authServiceInstance) {
    authServiceInstance = new CommerceAuthService()
  }
  return authServiceInstance
}
