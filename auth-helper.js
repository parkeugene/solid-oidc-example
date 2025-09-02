// Custom auth helper to handle redirect URI issues
import { 
    login as inruptLogin,
    handleIncomingRedirect,
    getDefaultSession,
    logout,
    fetch
} from '@inrupt/solid-client-authn-browser';

// Custom login wrapper that ensures redirect_uri is never null
async function customLogin(options) {
    // Ensure redirectUrl is always a valid string
    const redirectUrl = options.redirectUrl || window.location.origin + window.location.pathname;
    
    // Validate the URL
    try {
        new URL(redirectUrl);
    } catch (e) {
        console.error('Invalid redirect URL:', redirectUrl);
        throw new Error('Invalid redirect URL provided');
    }
    
    console.log('Login options:', {
        ...options,
        redirectUrl
    });
    
    // Call the original login with validated URL
    return inruptLogin({
        ...options,
        redirectUrl,
        // Additional workaround options
        handleRedirect: async (url) => {
            console.log('Handling redirect to:', url);
            window.location.href = url;
        }
    });
}

// Export all functions
export { 
    customLogin as login,
    handleIncomingRedirect,
    getDefaultSession,
    logout,
    fetch
};