/**
 * API Service Class
 * Layer business logic untuk operasi CRUD pada posts
 * UTS Pemrograman Jaringan
 */
class APIService {
    constructor(
        baseURL = 'https://jsonplaceholder.typicode.com',
        httpClient = null
    ) {
        this.client = httpClient || new HTTPClient(baseURL);
        this.lastRequestTime = null;
    }

    /**
     * Validasi input post
     * @param {Object} postData - Data post untuk divalidasi
     * @returns {Object} Result validasi
     */
    validatePostData(postData) {
        const { title, body, userId } = postData;
        const errors = [];
        if (!title || title.trim().length === 0) {
            errors.push('Title harus diisi');
        } else if (title.trim().length < 3) {
            errors.push('Title minimal 3 karakter');
        }

        if (!body || body.trim().length === 0) {
            errors.push('Body harus diisi');
        } else if (body.trim().length < 10) {
            errors.push('Body minimal 10 karakter');
        }

        if (!userId || isNaN(userId) || userId < 1) {
            errors.push('User ID harus angka positif');
        }

        return {
            isValid: errors.length === 0,
            errors: errors
        };
    }

    /**
     * Mengambil semua posts dari API
     * @returns {Promise<Object>} Response object
     */
    async getAllPosts() {
        this.lastRequestTime = new Date();
        return await this.client.get('/posts');
    }

    /**
     * Mengambil post berdasarkan ID
     * @param {number} id - ID post
     * @returns {Promise<Object>} Response object
     */
    async getPostById(id) {
        if (!id || isNaN(id)) {
            return {
                success: false,
                status: 400,
                statusText: 'Bad Request',
                data: null,
                error: 'ID harus berupa angka'
            };
        }

        if (id < 1 || id > 100) {
            return {
                success: false,
                status: 400,
                statusText: 'Bad Request',
                data: null,
                error: 'ID harus antara 1-100'
            };
        }

        this.lastRequestTime = new Date();
        return await this.client.get(`/posts/${id}`);
    }

    /**
     * Membuat post baru
     * @param {Object} postData - Data post baru
     * @returns {Promise<Object>} Response object
     */
    async createPost(postData) {
        const validation = this.validatePostData(postData);
        if (!validation.isValid) {
            return {
                success: false,
                status: 400,
                statusText: 'Bad Request',
                data: null,
                error: validation.errors.join(', ')
            };
        }

        const { title, body, userId = 1 } = postData;

        const data = {
            title: title.trim(),
            body: body.trim(),
            userId: parseInt(userId)
        };

        this.lastRequestTime = new Date();
        return await this.client.post('/posts', data);
    }

    /**
     * Update post yang sudah ada
     * @param {number} id - ID post yang akan diupdate
     * @param {Object} postData - Data post baru
     * @returns {Promise<Object>} Response object
     */
    async updatePost(id, postData) {
        if (!id || isNaN(id)) {
            return {
                success: false,
                status: 400,
                statusText: 'Bad Request',
                data: null,
                error: 'ID harus berupa angka'
            };
        }

        const validation = this.validatePostData({ ...postData, userId: 1 });
        if (!validation.isValid) {
            return {
                success: false,
                status: 400,
                statusText: 'Bad Request',
                data: null,
                error: validation.errors.join(', ')
            };
        }

        const { title, body } = postData;

        const data = {
            id: parseInt(id),
            title: title.trim(),
            body: body.trim(),
            userId: 1
        };

        this.lastRequestTime = new Date();
        return await this.client.put(`/posts/${id}`, data);
    }

    /**
     * Menghapus post
     * @param {number} id - ID post yang akan dihapus
     * @returns {Promise<Object>} Response object
     */
    async deletePost(id) {
        if (!id || isNaN(id)) {
            return {
                success: false,
                status: 400,
                statusText: 'Bad Request',
                data: null,
                error: 'ID harus berupa angka'
            };
        }

        this.lastRequestTime = new Date();
        return await this.client.delete(`/posts/${id}`);
    }

    /**
     * Get last request timestamp
     * @returns {Date|null} Waktu request terakhir
     */
    getLastRequestTime() {
        return this.lastRequestTime;
    }

    /**
     * Get total API calls made
     * @returns {number} Jumlah API calls
     */
    getTotalAPICalls() {
        return this.client.getRequestCount();
    }

    setClient(client) {
        this.client = client;
    }
}

if (typeof module !== 'undefined' && module.exports) {
    module.exports = { APIService };
}
