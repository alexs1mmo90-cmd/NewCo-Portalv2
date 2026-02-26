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
    // Validate environment variables
    if (!this.baseUrl || !this.clientId || !this.clientSecret) {
      console.error('[v0] Missing SAP Commerce Cloud environment variables:', {
        hasBaseUrl: !!this.baseUrl,
        hasClientId: !!this.clientId,
        hasClientSecret: !!this.clientSecret
      })
      throw new Error('SAP Commerce Cloud is not properly configured. Please check environment variables.')
    }

    const credentials = Buffer.from(`${this.clientId}:${this.clientSecret}`).toString('base64')
    const authUrl = `${this.baseUrl}/authorizationserver/oauth/token`

    console.log('[v0] Attempting authentication to:', authUrl)

    try {
      const response = await fetch(authUrl, {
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
        let errorDetails = `HTTP ${response.status}`
        const contentType = response.headers.get('content-type')
        
        try {
          if (contentType?.includes('application/json')) {
            const error = await response.json()
            console.error('[v0] Authentication failed with JSON response:', error)
            errorDetails = error.error_description || error.error || errorDetails
          } else {
            const text = await response.text()
            console.error('[v0] Authentication failed with non-JSON response:', { status: response.status, contentType, textLength: text.length })
          }
        } catch (parseError) {
          console.error('[v0] Failed to parse error response:', parseError)
        }

        throw new Error(`Authentication failed: ${errorDetails}`)
      }

      return response.json()
    } catch (error) {
      console.error('[v0] Authentication request failed:', error)
      throw error
    }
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
