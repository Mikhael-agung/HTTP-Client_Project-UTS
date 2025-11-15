/**
 * HTTP Client Class
 * Implementasi HTTP Client untuk komunikasi dengan REST API
 * UTS Pemrograman Jaringan
 */
class HTTPClient {
    constructor(baseURL = 'https://jsonplaceholder.typicode.com') {
        this.baseURL = baseURL;
        this.requestCount = 0;
    }

    /**
     * Method untuk melakukan HTTP request
     * @param {string} endpoint - API endpoint
     * @param {Object} options - Options untuk fetch
     * @returns {Promise<Object>} Response object
     */
    async request(endpoint, options = {}) {
        const url = `${this.baseURL}${endpoint}`;
        this.requestCount++;
        
        const requestId = this.requestCount;
        const method = options.method || 'GET';
        
        console.log(`[HTTP Request #${requestId}] ${method} ${url}`);
        
        // Update request info display
        this.updateRequestInfo({
            method: method,
            url: url,
            headers: options.headers || {},
            body: options.body || null,
            timestamp: new Date().toLocaleString()
        });

        const config = {
            headers: {
                'Content-Type': 'application/json',
                ...options.headers
            },
            ...options
        };

        try {
            const startTime = Date.now();
            const response = await fetch(url, config);
            const endTime = Date.now();
            const responseTime = endTime - startTime;

            const data = await response.json();
            
            console.log(`[HTTP Response #${requestId}] Status: ${response.status}, Time: ${responseTime}ms`);
            
            return {
                success: response.ok,
                status: response.status,
                statusText: response.statusText,
                data: data,
                headers: response.headers,
                responseTime: responseTime,
                requestId: requestId
            };
            
        } catch (error) {
            console.error(`[HTTP Error #${requestId}]`, error);
            return {
                success: false,
                error: error.message,
                status: 0,
                data: null,
                requestId: requestId
            };
        }
    }

    /**
     * Update request information display
     * @param {Object} requestInfo - Informasi request
     */
    updateRequestInfo(requestInfo) {
        const requestDetails = document.getElementById('requestDetails');
        if (requestDetails) {
            requestDetails.innerHTML = `
                <strong>Method:</strong> ${requestInfo.method}<br>
                <strong>URL:</strong> ${requestInfo.url}<br>
                <strong>Headers:</strong> ${JSON.stringify(requestInfo.headers)}<br>
                <strong>Timestamp:</strong> ${requestInfo.timestamp}<br>
                ${requestInfo.body ? `<strong>Body:</strong> ${requestInfo.body}<br>` : ''}
            `;
        }
    }

    async get(endpoint) {
        return await this.request(endpoint, {
            method: 'GET'
        });
    }

    async post(endpoint, data) {
        return await this.request(endpoint, {
            method: 'POST',
            body: JSON.stringify(data)
        });
    }

    async put(endpoint, data) {
        return await this.request(endpoint, {
            method: 'PUT',
            body: JSON.stringify(data)
        });
    }

    async patch(endpoint, data) {
        return await this.request(endpoint, {
            method: 'PATCH',
            body: JSON.stringify(data)
        });
    }

    async delete(endpoint) {
        return await this.request(endpoint, {
            method: 'DELETE'
        });
    }

    /**
     * Get total requests made
     * @returns {number} Jumlah request yang telah dilakukan
     */
    getRequestCount() {
        return this.requestCount;
    }

    /**
     * Reset request counter
     */
    resetRequestCount() {
        this.requestCount = 0;
    }
}

if (typeof module !== 'undefined' && module.exports) {
    module.exports = { HTTPClient };
}