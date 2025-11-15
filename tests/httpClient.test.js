/**
 * Unit Test untuk HTTPClient - COMMONJS VERSION
 */
const { HTTPClient } = require('../js/httpClient');

describe('HTTPClient', () => {
    let httpClient;
    
    beforeEach(() => {
        httpClient = new HTTPClient('https://api.test.com');
        fetch.mockClear();
    });

    describe('Constructor', () => {
        test('should create instance with default baseURL', () => {
            const client = new HTTPClient();
            expect(client.baseURL).toBe('https://jsonplaceholder.typicode.com');
        });

        test('should create instance with custom baseURL', () => {
            const customURL = 'https://custom.api.com';
            const client = new HTTPClient(customURL);
            expect(client.baseURL).toBe(customURL);
        });
    });

    describe('GET Method', () => {
        test('should make successful GET request', async () => {
            const mockResponse = {
                id: 1,
                title: 'Test Post',
                body: 'Test Content',
                userId: 1
            };

            fetch.mockResolvedValueOnce({
                ok: true,
                status: 200,
                statusText: 'OK',
                json: async () => mockResponse,
                headers: new Headers()
            });

            const result = await httpClient.get('/posts/1');

            expect(fetch).toHaveBeenCalledWith(
                'https://api.test.com/posts/1',
                expect.objectContaining({
                    method: 'GET',
                    headers: {
                        'Content-Type': 'application/json'
                    }
                })
            );

            expect(result.success).toBe(true);
            expect(result.status).toBe(200);
            expect(result.data).toEqual(mockResponse);
        });

        test('should handle GET request failure', async () => {
            fetch.mockRejectedValueOnce(new Error('Network error'));

            const result = await httpClient.get('/posts/1');

            expect(result.success).toBe(false);
            expect(result.error).toBe('Network error');
            expect(result.status).toBe(0);
        });
    });

    describe('POST Method', () => {
        test('should make successful POST request', async () => {
            const postData = {
                title: 'New Post',
                body: 'New Content',
                userId: 1
            };

            const mockResponse = { id: 101, ...postData };

            fetch.mockResolvedValueOnce({
                ok: true,
                status: 201,
                statusText: 'Created',
                json: async () => mockResponse,
                headers: new Headers()
            });

            const result = await httpClient.post('/posts', postData);

            expect(fetch).toHaveBeenCalledWith(
                'https://api.test.com/posts',
                expect.objectContaining({
                    method: 'POST',
                    body: JSON.stringify(postData)
                })
            );

            expect(result.success).toBe(true);
            expect(result.status).toBe(201);
            expect(result.data).toEqual(mockResponse);
        });
    });
});