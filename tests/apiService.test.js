/**
 * Unit Test untuk APIService - MANUAL MOCK VERSION
 */
import APIService from '../js/apiservice';

// Manual Mock Class
class MockHTTPClient {
    constructor() {
        this.get = jest.fn();
        this.post = jest.fn();
        this.put = jest.fn();
        this.delete = jest.fn();
        this.getRequestCount = jest.fn(() => 0);
    }
}

describe('APIService', () => {
    let apiService;
    let mockClient;

    beforeEach(() => {
        // Buat mock client manual
        mockClient = new MockHTTPClient();
        // ⭐⭐ INJECT MOCK CLIENT MELALUI CONSTRUCTOR ⭐⭐
        apiService = new APIService('https://api.test.com', mockClient);
    });

    afterEach(() => {
        jest.clearAllMocks();
    });

    describe('Validation', () => {
        test('should validate correct post data', () => {
            const validData = {
                title: 'Valid Title',
                body: 'This is a valid body content',
                userId: 1
            };

            const result = apiService.validatePostData(validData);
            expect(result.isValid).toBe(true);
            expect(result.errors).toHaveLength(0);
        });

        test('should invalidate empty title', () => {
            const invalidData = {
                title: '',
                body: 'Valid body',
                userId: 1
            };

            const result = apiService.validatePostData(invalidData);
            expect(result.isValid).toBe(false);
            expect(result.errors).toContain('Title harus diisi');
        });

        test('should invalidate short body', () => {
            const invalidData = {
                title: 'Valid Title',
                body: 'short',
                userId: 1
            };

            const result = apiService.validatePostData(invalidData);
            expect(result.isValid).toBe(false);
            expect(result.errors).toContain('Body minimal 10 karakter');
        });
    });

    describe('getAllPosts', () => {
        test('should call client get with correct endpoint', async () => {
            const mockResponse = {
                success: true,
                data: [{ id: 1, title: 'Test Post' }]
            };

            mockClient.get.mockResolvedValue(mockResponse);

            const result = await apiService.getAllPosts();

            expect(mockClient.get).toHaveBeenCalledWith('/posts');
            expect(result).toEqual(mockResponse);
        });
    });

    describe('getPostById', () => {
        test('should get post with valid ID', async () => {
            const mockResponse = {
                success: true,
                data: { id: 1, title: 'Test Post' }
            };

            mockClient.get.mockResolvedValue(mockResponse);

            const result = await apiService.getPostById(1);

            expect(mockClient.get).toHaveBeenCalledWith('/posts/1');
            expect(result).toEqual(mockResponse);
        });

        test('should return error for invalid ID', async () => {
            const result = await apiService.getPostById('invalid');

            expect(result.success).toBe(false);
            expect(result.error).toBe('ID harus berupa angka');
            expect(mockClient.get).not.toHaveBeenCalled();
        });

        test('should return error for out-of-range ID', async () => {
            const result = await apiService.getPostById(150);

            expect(result.success).toBe(false);
            expect(result.error).toBe('ID harus antara 1-100');
        });
    });

    describe('createPost', () => {
        test('should create post with valid data', async () => {
            const postData = {
                title: 'New Post',
                body: 'This is the post content for testing',
                userId: 1
            };

            const mockResponse = {
                success: true,
                data: { id: 101, ...postData }
            };

            mockClient.post.mockResolvedValue(mockResponse);

            const result = await apiService.createPost(postData);

            expect(mockClient.post).toHaveBeenCalledWith('/posts', {
                title: 'New Post',
                body: 'This is the post content for testing',
                userId: 1
            });
            expect(result).toEqual(mockResponse);
        });

        test('should return error for invalid post data', async () => {
            const invalidData = {
                title: '',
                body: 'Valid body',
                userId: 1
            };

            const result = await apiService.createPost(invalidData);

            expect(result.success).toBe(false);
            expect(result.error).toContain('Title harus diisi');
            expect(mockClient.post).not.toHaveBeenCalled();
        });
    });

    describe('updatePost', () => {
        test('should update post with valid data', async () => {
            const updateData = {
                title: 'Updated Title',
                body: 'Updated body content for testing purposes'
            };

            const mockResponse = {
                success: true,
                data: { id: 1, ...updateData, userId: 1 }
            };

            mockClient.put.mockResolvedValue(mockResponse);

            const result = await apiService.updatePost(1, updateData);

            expect(mockClient.put).toHaveBeenCalledWith('/posts/1', {
                id: 1,
                title: 'Updated Title',
                body: 'Updated body content for testing purposes',
                userId: 1
            });
            expect(result).toEqual(mockResponse);
        });
    });

    describe('deletePost', () => {
        test('should delete post with valid ID', async () => {
            const mockResponse = {
                success: true,
                status: 200
            };

            mockClient.delete.mockResolvedValue(mockResponse);

            const result = await apiService.deletePost(1);

            expect(mockClient.delete).toHaveBeenCalledWith('/posts/1');
            expect(result).toEqual(mockResponse);
        });
    });
});