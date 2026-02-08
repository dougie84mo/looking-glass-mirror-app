import * as Keychain from 'react-native-keychain';
import { authorize, refresh, revoke, AuthConfiguration } from 'react-native-app-auth';
import { OIDC_CONFIG } from '../utils/constants';

const AUTH_CONFIG: AuthConfiguration = {
  issuer: OIDC_CONFIG.issuer,
  clientId: OIDC_CONFIG.clientId,
  redirectUrl: OIDC_CONFIG.redirectUrl,
  scopes: OIDC_CONFIG.scopes,
};

const TOKEN_KEY = 'smart_mirror_auth_tokens';

interface AuthTokens {
  accessToken: string;
  refreshToken: string;
  idToken: string;
  accessTokenExpirationDate: string;
}

export const login = async (): Promise<AuthTokens> => {
  try {
    const result = await authorize(AUTH_CONFIG);
    
    // Store tokens securely
    await Keychain.setGenericPassword(
      TOKEN_KEY,
      JSON.stringify({
        accessToken: result.accessToken,
        refreshToken: result.refreshToken,
        idToken: result.idToken,
        accessTokenExpirationDate: result.accessTokenExpirationDate,
      }),
      {
        accessible: Keychain.ACCESSIBLE.WHEN_UNLOCKED,
      }
    );
    
    return {
      accessToken: result.accessToken,
      refreshToken: result.refreshToken,
      idToken: result.idToken,
      accessTokenExpirationDate: result.accessTokenExpirationDate,
    };
  } catch (error) {
    console.error('Login failed:', error);
    throw error;
  }
};

export const logout = async (): Promise<void> => {
  try {
    const credentials = await Keychain.getGenericPassword();
    
    if (credentials) {
      const tokens: AuthTokens = JSON.parse(credentials.password);
      
      // Revoke tokens
      await revoke(AUTH_CONFIG, {
        tokenToRevoke: tokens.accessToken,
        includeBasicAuth: true,
      });
    }
    
    // Clear stored tokens
    await Keychain.resetGenericPassword();
  } catch (error) {
    console.error('Logout failed:', error);
    throw error;
  }
};

export const getAuthToken = async (): Promise<string | null> => {
  try {
    const credentials = await Keychain.getGenericPassword();
    
    if (!credentials) {
      return null;
    }
    
    const tokens: AuthTokens = JSON.parse(credentials.password);
    
    // Check if token is expired
    const expirationDate = new Date(tokens.accessTokenExpirationDate);
    const now = new Date();
    
    // Refresh if expired or expiring soon (within 5 minutes)
    if (expirationDate.getTime() - now.getTime() < 5 * 60 * 1000) {
      const refreshedTokens = await refreshAuthToken(tokens.refreshToken);
      return refreshedTokens.accessToken;
    }
    
    return tokens.accessToken;
  } catch (error) {
    console.error('Get auth token failed:', error);
    return null;
  }
};

export const refreshAuthToken = async (refreshToken: string): Promise<AuthTokens> => {
  try {
    const result = await refresh(AUTH_CONFIG, {
      refreshToken,
    });
    
    // Store new tokens
    await Keychain.setGenericPassword(
      TOKEN_KEY,
      JSON.stringify({
        accessToken: result.accessToken,
        refreshToken: result.refreshToken || refreshToken,
        idToken: result.idToken,
        accessTokenExpirationDate: result.accessTokenExpirationDate,
      }),
      {
        accessible: Keychain.ACCESSIBLE.WHEN_UNLOCKED,
      }
    );
    
    return {
      accessToken: result.accessToken,
      refreshToken: result.refreshToken || refreshToken,
      idToken: result.idToken,
      accessTokenExpirationDate: result.accessTokenExpirationDate,
    };
  } catch (error) {
    console.error('Token refresh failed:', error);
    throw error;
  }
};

export const isAuthenticated = async (): Promise<boolean> => {
  const token = await getAuthToken();
  return token !== null;
};
