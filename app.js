// Make addLog available globally before importing other modules
window.addLog = function(message, type = 'info', detail = null) {
    const logContent = document.getElementById('log-content');
    if (!logContent) return;
    
    const time = new Date().toLocaleTimeString();
    const logEntry = document.createElement('div');
    logEntry.className = 'log-entry';
    
    // Add type-specific styling
    const typeIcon = {
        'info': 'ℹ️',
        'success': '✅',
        'error': '❌',
        'warning': '⚠️',
        'auth': '🔐',
        'network': '🌐'
    };
    
    const icon = typeIcon[type] || '';
    logEntry.innerHTML = `<span class="log-time">[${time}]</span> ${icon} ${message}`;
    
    // Add detail if provided
    if (detail) {
        const detailDiv = document.createElement('div');
        detailDiv.style.marginLeft = '20px';
        detailDiv.style.fontSize = '12px';
        detailDiv.style.color = '#666';
        detailDiv.textContent = detail;
        logEntry.appendChild(detailDiv);
    }
    
    logContent.appendChild(logEntry);
    logContent.scrollTop = logContent.scrollHeight;
    
    // Save log to sessionStorage to persist across redirects
    const logs = JSON.parse(sessionStorage.getItem('auth_logs') || '[]');
    logs.push({
        time,
        message,
        type,
        detail,
        icon
    });
    
    // Keep only last 100 logs
    if (logs.length > 100) {
        logs.shift();
    }
    
    sessionStorage.setItem('auth_logs', JSON.stringify(logs));
};

// Function to restore logs from sessionStorage
function restoreLogs() {
    const logContent = document.getElementById('log-content');
    if (!logContent) {
        console.log('Log content element not found, retrying...');
        setTimeout(restoreLogs, 100);
        return;
    }
    
    const logs = JSON.parse(sessionStorage.getItem('auth_logs') || '[]');
    
    if (logs.length > 0) {
        console.log(`Restoring ${logs.length} log entries from previous session`);
        
        // Add separator for clarity
        const separator = document.createElement('div');
        separator.className = 'log-entry';
        separator.style.borderTop = '1px dashed #666';
        separator.style.marginTop = '10px';
        separator.style.paddingTop = '10px';
        separator.innerHTML = `<span style="color: #888;">--- 이전 세션 로그 ---</span>`;
        logContent.appendChild(separator);
    }
    
    logs.forEach(log => {
        const logEntry = document.createElement('div');
        logEntry.className = 'log-entry';
        logEntry.innerHTML = `<span class="log-time">[${log.time}]</span> ${log.icon || ''} ${log.message}`;
        
        if (log.detail) {
            const detailDiv = document.createElement('div');
            detailDiv.style.marginLeft = '20px';
            detailDiv.style.fontSize = '12px';
            detailDiv.style.color = '#666';
            detailDiv.textContent = log.detail;
            logEntry.appendChild(detailDiv);
        }
        
        logContent.appendChild(logEntry);
    });
    
    if (logs.length > 0) {
        // Add separator after restored logs
        const separator = document.createElement('div');
        separator.className = 'log-entry';
        separator.style.borderBottom = '1px dashed #666';
        separator.style.marginBottom = '10px';
        separator.style.paddingBottom = '10px';
        separator.innerHTML = `<span style="color: #888;">--- 현재 세션 로그 ---</span>`;
        logContent.appendChild(separator);
    }
    
    logContent.scrollTop = logContent.scrollHeight;
}

import { installFetchInterceptor } from './fetch-interceptor.js';

// Install fetch interceptor before importing auth libraries
installFetchInterceptor();

import {
    login,
    logout,
    handleIncomingRedirect,
    getDefaultSession,
    fetch
} from './auth-helper.js';

import {
    getSolidDataset,
    getThing,
    getStringNoLocale,
    saveSolidDatasetAt,
    createSolidDataset,
    createThing,
    setThing,
    addStringNoLocale,
    overwriteFile,
    getFile
} from '@inrupt/solid-client';

// DOM Elements
const loginBtn = document.getElementById('login-btn');
const logoutBtn = document.getElementById('logout-btn');
const clearStorageBtn = document.getElementById('clear-storage-btn');
const idpInput = document.getElementById('idp');
const loginForm = document.getElementById('login-form');
const userInfo = document.getElementById('user-info');
const webidSpan = document.getElementById('webid');
const sessionStatus = document.getElementById('session-status');
const webidSection = document.getElementById('webid-section');
const podSection = document.getElementById('pod-section');
const fetchProfileBtn = document.getElementById('fetch-profile-btn');
const profileData = document.getElementById('profile-data');
const profileContent = document.getElementById('profile-content');
const fetchResourceBtn = document.getElementById('fetch-resource-btn');
const resourceUrl = document.getElementById('resource-url');
const resourceData = document.getElementById('resource-data');
const resourceContent = document.getElementById('resource-content');
const createFileBtn = document.getElementById('create-file-btn');
const fileName = document.getElementById('file-name');
const fileContent = document.getElementById('file-content');
const logContent = document.getElementById('log-content');

// Logging function
function addLog(message, type = 'info', detail = null) {
    const time = new Date().toLocaleTimeString();
    const logEntry = document.createElement('div');
    logEntry.className = 'log-entry';
    
    // Add type-specific styling
    const typeIcon = {
        'info': 'ℹ️',
        'success': '✅',
        'error': '❌',
        'warning': '⚠️',
        'auth': '🔐',
        'network': '🌐'
    };
    
    const icon = typeIcon[type] || '';
    logEntry.innerHTML = `<span class="log-time">[${time}]</span> ${icon} ${message}`;
    
    // Add detail if provided
    if (detail) {
        const detailDiv = document.createElement('div');
        detailDiv.style.marginLeft = '20px';
        detailDiv.style.fontSize = '12px';
        detailDiv.style.color = '#666';
        detailDiv.textContent = detail;
        logEntry.appendChild(detailDiv);
    }
    
    logContent.appendChild(logEntry);
    logContent.scrollTop = logContent.scrollHeight;
}

// Session management
async function checkSession() {
    const session = getDefaultSession();
    
    if (session.info.isLoggedIn) {
        loginForm.classList.add('hidden');
        userInfo.classList.remove('hidden');
        webidSection.classList.remove('hidden');
        podSection.classList.remove('hidden');
        
        webidSpan.textContent = session.info.webId;
        sessionStatus.textContent = '활성';
        
        addLog(`세션 복원됨 - WebID: ${session.info.webId}`, 'success');
    } else {
        loginForm.classList.remove('hidden');
        userInfo.classList.add('hidden');
        webidSection.classList.add('hidden');
        podSection.classList.add('hidden');
    }
}

// Login handler
loginBtn.addEventListener('click', async () => {
    const oidcIssuer = idpInput.value.trim();
    
    if (!oidcIssuer) {
        addLog('Identity Provider URL을 입력해주세요.', 'error');
        return;
    }
    
    addLog('=== OIDC 인증 프로세스 시작 ===', 'auth');
    addLog(`1단계: 클라이언트 설정`, 'auth', `Provider: ${oidcIssuer}`);
    window.updateFlowStep && window.updateFlowStep(1);
    
    // Get the base URL without hash or query params
    const redirectUrl = new URL(window.location.href);
    redirectUrl.hash = '';
    redirectUrl.search = '';
    const cleanRedirectUrl = redirectUrl.toString();
    
    // Ensure redirect URL is valid
    if (!cleanRedirectUrl || cleanRedirectUrl === 'null') {
        addLog('리다이렉트 URL 오류', 'error');
        return;
    }
    
    addLog(`2단계: 리다이렉트 URL 준비`, 'auth', `URL: ${cleanRedirectUrl}`);
    window.updateFlowStep && window.updateFlowStep(2);
    
    // Clear any existing session first
    const currentSession = getDefaultSession();
    if (currentSession.info.sessionId) {
        addLog('기존 세션 정리 중...', 'info');
        try {
            await logout();
        } catch(e) {
            console.log('Logout error (ignoring):', e);
        }
    }
    
    try {
        // Ensure we're using absolute URL for redirect
        const absoluteRedirectUrl = cleanRedirectUrl.startsWith('http') 
            ? cleanRedirectUrl 
            : `${window.location.protocol}//${window.location.host}${cleanRedirectUrl}`;
            
        addLog(`3단계: 동적 클라이언트 등록`, 'auth', 
            `Client Name: Solid OIDC Example App\nRedirect URI: ${absoluteRedirectUrl}`);
        window.updateFlowStep && window.updateFlowStep(3);
        
        await login({
            oidcIssuer: oidcIssuer,
            redirectUrl: absoluteRedirectUrl,
            clientName: "Solid OIDC Example App",
            // Don't restore previous session to avoid client ID mismatch
            restorePreviousSession: false,
            // Ensure token response type
            tokenType: "DPoP"
        });
        
        addLog('4단계: Identity Provider로 리다이렉트', 'auth', 
            `사용자 인증을 위해 ${oidcIssuer}로 이동합니다`);
        window.updateFlowStep && window.updateFlowStep(4);
    } catch (error) {
        addLog(`로그인 실패: ${error.message}`, 'error');
        console.error('Login error:', error);
        
        // Check if it's a redirect URI issue
        if (error.message && error.message.includes('redirect')) {
            addLog('리다이렉트 URI 문제 - 브라우저에서 직접 http://localhost:5173 접속해보세요', 'info');
        }
    }
});

// Logout handler
logoutBtn.addEventListener('click', async () => {
    addLog('로그아웃 중...');
    
    try {
        await logout();
        
        loginForm.classList.remove('hidden');
        userInfo.classList.add('hidden');
        webidSection.classList.add('hidden');
        podSection.classList.add('hidden');
        profileData.classList.add('hidden');
        resourceData.classList.add('hidden');
        
        addLog('로그아웃 완료');
    } catch (error) {
        addLog(`로그아웃 실패: ${error.message}`, 'error');
    }
});

// Clear storage handler
clearStorageBtn.addEventListener('click', () => {
    addLog('브라우저 스토리지 정리 중...');
    
    try {
        // Clear all storage except auth_logs
        const authLogs = sessionStorage.getItem('auth_logs');
        localStorage.clear();
        sessionStorage.clear();
        
        // Restore auth_logs if we want to keep them
        // Comment out the next line if you want to clear logs too
        // sessionStorage.setItem('auth_logs', authLogs || '[]');
        
        // Clear cookies for current domain
        document.cookie.split(";").forEach(function(c) { 
            document.cookie = c.replace(/^ +/, "").replace(/=.*/, "=;expires=" + new Date().toUTCString() + ";path=/"); 
        });
        
        addLog('스토리지 정리 완료', 'success');
        addLog('페이지를 새로고침합니다...', 'info');
        
        // Reload page after a short delay
        setTimeout(() => {
            window.location.href = window.location.pathname;
        }, 1000);
        
    } catch (error) {
        addLog(`스토리지 정리 실패: ${error.message}`, 'error');
    }
});

// Fetch WebID Profile
fetchProfileBtn.addEventListener('click', async () => {
    const session = getDefaultSession();
    
    if (!session.info.isLoggedIn) {
        addLog('로그인이 필요합니다.', 'error');
        return;
    }
    
    addLog(`WebID 프로필 가져오는 중: ${session.info.webId}`);
    
    try {
        const profileDataset = await getSolidDataset(
            session.info.webId,
            { fetch: session.fetch }
        );
        
        const profile = getThing(profileDataset, session.info.webId);
        
        // Extract profile information
        const profileInfo = {
            webId: session.info.webId,
            name: getStringNoLocale(profile, 'http://xmlns.com/foaf/0.1/name') || 'N/A',
            nick: getStringNoLocale(profile, 'http://xmlns.com/foaf/0.1/nick') || 'N/A',
            storage: getStringNoLocale(profile, 'http://www.w3.org/ns/pim/space#storage') || 'N/A'
        };
        
        profileContent.textContent = JSON.stringify(profileInfo, null, 2);
        profileData.classList.remove('hidden');
        
        addLog('프로필 로드 완료');
    } catch (error) {
        addLog(`프로필 로드 실패: ${error.message}`, 'error');
        profileContent.textContent = `Error: ${error.message}`;
        profileData.classList.remove('hidden');
    }
});

// Fetch Resource from Pod
fetchResourceBtn.addEventListener('click', async () => {
    const session = getDefaultSession();
    
    if (!session.info.isLoggedIn) {
        addLog('로그인이 필요합니다.', 'error');
        return;
    }
    
    const url = resourceUrl.value.trim();
    
    if (!url) {
        addLog('리소스 URL을 입력해주세요.', 'error');
        return;
    }
    
    addLog(`리소스 가져오는 중: ${url}`);
    
    try {
        // Try to fetch as RDF dataset first
        try {
            const dataset = await getSolidDataset(url, { fetch: session.fetch });
            resourceContent.textContent = `RDF Dataset loaded successfully\nTriples count: ${dataset.size}`;
            addLog('RDF 리소스 로드 완료');
        } catch {
            // If not RDF, try as regular file
            const file = await getFile(url, { fetch: session.fetch });
            const text = await file.text();
            resourceContent.textContent = text;
            addLog('파일 로드 완료');
        }
        
        resourceData.classList.remove('hidden');
    } catch (error) {
        addLog(`리소스 로드 실패: ${error.message}`, 'error');
        resourceContent.textContent = `Error: ${error.message}`;
        resourceData.classList.remove('hidden');
    }
});

// Create file in Pod
createFileBtn.addEventListener('click', async () => {
    const session = getDefaultSession();
    
    if (!session.info.isLoggedIn) {
        addLog('로그인이 필요합니다.', 'error');
        return;
    }
    
    const name = fileName.value.trim();
    const content = fileContent.value.trim();
    
    if (!name || !content) {
        addLog('파일 이름과 내용을 입력해주세요.', 'error');
        return;
    }
    
    try {
        // Get user's storage from profile
        const profileDataset = await getSolidDataset(
            session.info.webId,
            { fetch: session.fetch }
        );
        
        const profile = getThing(profileDataset, session.info.webId);
        const storage = getStringNoLocale(profile, 'http://www.w3.org/ns/pim/space#storage');
        
        if (!storage) {
            throw new Error('Pod storage URL을 찾을 수 없습니다.');
        }
        
        const fileUrl = `${storage}public/${name}`;
        
        addLog(`파일 생성 중: ${fileUrl}`);
        
        const blob = new Blob([content], { type: 'text/plain' });
        
        await overwriteFile(
            fileUrl,
            blob,
            { fetch: session.fetch }
        );
        
        addLog(`파일 생성 완료: ${fileUrl}`, 'success');
        
        // Clear form
        fileName.value = '';
        fileContent.value = '';
    } catch (error) {
        addLog(`파일 생성 실패: ${error.message}`, 'error');
    }
});

// Track if we're already processing a redirect
let isProcessingRedirect = false;

// Handle incoming redirect after login
async function handleRedirectAfterLogin() {
    // Check URL for authentication response
    const currentUrl = new URL(window.location.href);
    const hasCode = currentUrl.searchParams.has('code');
    const hasState = currentUrl.searchParams.has('state');
    
    // Only process if we have auth params and not already processing
    if (!hasCode && !hasState) {
        addLog('인증 파라미터 없음 - 리다이렉트 처리 건너뜀', 'info');
        return;
    }
    
    if (isProcessingRedirect) {
        addLog('이미 리다이렉트 처리 중 - 중복 처리 방지', 'warning');
        return;
    }
    
    isProcessingRedirect = true;
    
    try {
        addLog('=== OIDC 콜백 처리 시작 ===', 'auth');
        
        if (hasCode) {
            const code = currentUrl.searchParams.get('code');
            addLog(`5단계: 인증 코드 수신`, 'auth', 
                `Code: ${code.substring(0, 10)}...\n길이: ${code.length}자`);
            window.updateFlowStep && window.updateFlowStep(5);
            
            // Store code to check for duplicates
            const processedCode = sessionStorage.getItem('processed_auth_code');
            if (processedCode === code) {
                addLog('이미 처리된 인증 코드 - 건너뜀', 'warning');
                // Clear URL params
                window.history.replaceState({}, document.title, window.location.pathname);
                return;
            }
            
            sessionStorage.setItem('processed_auth_code', code);
        }
        
        if (hasState) {
            const state = currentUrl.searchParams.get('state');
            addLog(`State 파라미터 확인`, 'auth', `State: ${state.substring(0, 10)}...`);
        }
        
        // Handle the incoming redirect
        addLog('6단계: 토큰 교환', 'auth', 
            'Authorization Code를 Access Token으로 교환합니다');
        window.updateFlowStep && window.updateFlowStep(6);
        
        const info = await handleIncomingRedirect();
        
        if (info) {
            console.log('Session info received:', info);
            
            if (info.isLoggedIn) {
                addLog(`7단계: 인증 성공!`, 'success');
                window.updateFlowStep && window.updateFlowStep(7);
                addLog(`WebID 획득`, 'success', `WebID: ${info.webId}`);
                addLog(`8단계: 세션 생성 완료`, 'success', 
                    `DPoP 토큰과 함께 안전한 세션이 생성되었습니다`);
                window.updateFlowStep && window.updateFlowStep(8);
                
                // Update UI immediately
                await checkSession();
                
                // Clear URL params after successful login
                window.history.replaceState({}, document.title, window.location.pathname);
                
                addLog('=== OIDC 인증 프로세스 완료 ===', 'success');
            } else {
                addLog('세션 정보는 있지만 로그인되지 않음', 'warning');
            }
        } else {
            addLog('토큰 교환 결과: 세션 정보 없음', 'warning');
        }
        
        // Double-check session status
        const session = getDefaultSession();
        if (session.info.isLoggedIn && !info) {
            addLog(`기존 세션 발견`, 'info', `WebID: ${session.info.webId}`);
            await checkSession();
        }
        
    } catch (error) {
        addLog(`❌ 리다이렉트 처리 실패`, 'error', error.message);
        console.error('Detailed error:', error);
        
        // Clear the processed code on error
        sessionStorage.removeItem('processed_auth_code');
        
        // Detailed error handling
        if (error.message.includes('invalid_grant')) {
            addLog('인증 코드 문제', 'error', 
                '가능한 원인:\n- 인증 코드 만료 (보통 10분)\n- 코드가 이미 사용됨\n- 클라이언트 ID 불일치');
            
            // Clear URL and retry
            window.history.replaceState({}, document.title, window.location.pathname);
            
            setTimeout(() => {
                addLog('해결 방법: 스토리지를 정리하고 다시 로그인해주세요', 'info');
            }, 1000);
        } else if (error.message.includes('client')) {
            addLog('클라이언트 등록 문제', 'error', 
                '동적 클라이언트 등록에 실패했을 수 있습니다');
        }
    } finally {
        isProcessingRedirect = false;
    }
}

// Initialize app
async function init() {
    // Wait for DOM to be ready
    if (document.readyState !== 'complete' && document.readyState !== 'interactive') {
        await new Promise(resolve => {
            document.addEventListener('DOMContentLoaded', resolve);
        });
    }
    
    // Restore previous logs first
    restoreLogs();
    
    // Check if we're returning from IdP
    const currentUrl = new URL(window.location.href);
    if (currentUrl.searchParams.has('code') || currentUrl.searchParams.has('state')) {
        addLog('=== Identity Provider에서 돌아옴 ===', 'auth');
    } else {
        addLog('Solid OIDC 예제 앱 초기화 중...');
    }
    
    // Check if we have an error in URL (like invalid_grant)
    if (currentUrl.searchParams.has('error')) {
        const error = currentUrl.searchParams.get('error');
        const errorDesc = currentUrl.searchParams.get('error_description');
        addLog(`인증 오류: ${error} - ${errorDesc}`, 'error');
        
        if (error === 'invalid_grant' && errorDesc?.includes('client')) {
            addLog('클라이언트 ID 불일치 감지 - 세션 정리 중...', 'info');
            
            // Clear all storage
            try {
                localStorage.clear();
                sessionStorage.clear();
                addLog('브라우저 스토리지 정리 완료', 'success');
                
                // Clear URL parameters
                window.history.replaceState({}, document.title, window.location.pathname);
                
                addLog('페이지를 새로고침하고 다시 로그인해주세요', 'info');
            } catch (e) {
                console.error('Storage clear error:', e);
            }
            
            return; // Don't proceed with normal init
        }
    }
    
    // Handle redirect from IdP
    await handleRedirectAfterLogin();
    
    // Check existing session
    await checkSession();
    
    // Debug: Check current session state
    const session = getDefaultSession();
    addLog(`현재 세션 상태: ${session.info.isLoggedIn ? '로그인됨' : '로그아웃됨'}`);
    if (session.info.isLoggedIn) {
        addLog(`현재 WebID: ${session.info.webId}`);
        console.log('Session info:', session.info);
    } else {
        addLog('세션이 없습니다. 로그인이 필요합니다.');
    }
    
    addLog('앱 준비 완료');
}

// Flow diagram interaction
function initFlowDiagram() {
    // Show first step by default
    document.getElementById('step-1')?.classList.add('active');
    
    // Click handlers for simple flow diagram
    document.querySelectorAll('.flow-diagram-simple .flow-step').forEach(step => {
        step.addEventListener('click', () => {
            const targetStep = step.getAttribute('data-target');
            if (targetStep) {
                // Hide all steps
                document.querySelectorAll('.flow-step-detail').forEach(detail => {
                    detail.classList.remove('active');
                });
                // Show selected step
                document.getElementById(`step-${targetStep}`)?.classList.add('active');
                
                // Update simple diagram
                document.querySelectorAll('.flow-diagram-simple .flow-step').forEach(s => {
                    s.classList.remove('active');
                });
                step.classList.add('active');
            }
        });
    });
}

// Update flow diagram based on auth progress
window.updateFlowStep = function(stepNumber) {
    // Update detailed view
    document.querySelectorAll('.flow-step-detail').forEach(detail => {
        detail.classList.remove('active');
    });
    document.getElementById(`step-${stepNumber}`)?.classList.add('active');
    
    // Update simple diagram
    document.querySelectorAll('.flow-diagram-simple .flow-step').forEach((step, index) => {
        step.classList.remove('active', 'completed');
        const stepNum = parseInt(step.getAttribute('data-target'));
        if (stepNum < stepNumber) {
            step.classList.add('completed');
        } else if (stepNum === stepNumber) {
            step.classList.add('active');
        }
    });
};

// Start the app when DOM is ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
        initFlowDiagram();
        init();
    });
} else {
    initFlowDiagram();
    init();
}