// Intercept and fix OIDC registration requests
export function installFetchInterceptor() {
    const originalFetch = window.fetch;
    
    window.fetch = async function(...args) {
        const [url, options] = args;
        
        // Log network requests for OIDC
        if (typeof url === 'string' && url.includes('.oidc')) {
            const urlObj = new URL(url);
            const endpoint = urlObj.pathname.split('/').pop();
            window.addLog && window.addLog(`네트워크 요청: ${endpoint}`, 'network', `URL: ${url}`);
        }
        
        // Check if this is an OIDC registration request
        if (typeof url === 'string' && url.includes('/.oidc/reg')) {
            console.log('Intercepting OIDC registration request');
            window.addLog && window.addLog('클라이언트 등록 요청 인터셉트', 'network');
            
            if (options && options.body) {
                try {
                    let body = options.body;
                    
                    // Parse the body if it's a string
                    if (typeof body === 'string') {
                        body = JSON.parse(body);
                    }
                    
                    // Fix redirect_uris if it contains null
                    if (body.redirect_uris && Array.isArray(body.redirect_uris)) {
                        // Filter out null values and ensure we have valid URLs
                        const validRedirectUris = body.redirect_uris.filter(uri => uri !== null && uri !== undefined);
                        
                        // If no valid URIs, add the current origin
                        if (validRedirectUris.length === 0) {
                            validRedirectUris.push(window.location.origin + '/');
                        }
                        
                        body.redirect_uris = validRedirectUris;
                        
                        console.log('Fixed redirect_uris:', body.redirect_uris);
                        window.addLog && window.addLog('redirect_uris 수정됨', 'network', 
                            `수정 전: [null]\n수정 후: ${JSON.stringify(body.redirect_uris)}`);
                        
                        // Update the request body
                        options.body = JSON.stringify(body);
                        
                        // Ensure content-length header is updated if present
                        if (options.headers) {
                            const headers = options.headers;
                            if (headers instanceof Headers) {
                                headers.set('Content-Length', options.body.length.toString());
                            } else if (typeof headers === 'object') {
                                headers['Content-Length'] = options.body.length.toString();
                            }
                        }
                    }
                } catch (e) {
                    console.error('Error fixing OIDC registration request:', e);
                }
            }
        }
        
        // Log token requests
        if (typeof url === 'string' && url.includes('/.oidc/token')) {
            window.addLog && window.addLog('토큰 요청 전송', 'network', 
                'Authorization Code를 Access Token으로 교환 중...');
        }
        
        // Call the original fetch
        const response = await originalFetch.apply(this, args);
        
        // Log response status for OIDC endpoints
        if (typeof url === 'string' && url.includes('.oidc')) {
            if (response.ok) {
                window.addLog && window.addLog(`응답 수신: ${response.status} OK`, 'network');
            } else {
                window.addLog && window.addLog(`응답 오류: ${response.status}`, 'error', 
                    `Status: ${response.statusText}`);
            }
        }
        
        return response;
    };
    
    console.log('Fetch interceptor installed');
    
    // Make addLog available globally for the interceptor
    window.addLog = window.addLog || function(msg) { console.log(msg); };
}