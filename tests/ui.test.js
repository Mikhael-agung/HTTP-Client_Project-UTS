/**
 * Unit Test untuk UI Controller - MANUAL MOCK VERSION
 */
const { UI } = require('../js/ui');

// Manual Mock Class untuk APIService
class MockAPIService {
    constructor() {
        this.getAllPosts = jest.fn();
        this.getPostById = jest.fn();
        this.createPost = jest.fn();
        this.updatePost = jest.fn();
        this.deletePost = jest.fn();
        this.getTotalAPICalls = jest.fn(() => 0);
        this.getLastRequestTime = jest.fn(() => new Date());
    }
}

describe('UI Controller', () => {
    let ui;
    let mockApiService;

    beforeEach(() => {
        // Setup DOM
        document.body.innerHTML = `
            <button id="getAllBtn"></button>
            <button id="getByIdBtn"></button>
            <button id="createBtn"></button>
            <button id="updateBtn"></button>
            <button id="deleteBtn"></button>
            <button id="submitBtn"></button>
            <button id="clearBtn"></button>
            <div id="responseStatus"></div>
            <div id="responseData"></div>
            <div id="requestDetails"></div>
            <div id="loading"></div>
            <div id="idInput" class="input-group hidden">
                <input type="number" id="postId">
            </div>
            <div id="createInput" class="input-group hidden">
                <input type="text" id="postTitle">
                <textarea id="postBody"></textarea>
                <input type="number" id="userId" value="1">
            </div>
            <div id="updateInput" class="input-group hidden">
                <input type="number" id="updateId">
                <input type="text" id="updateTitle">
                <textarea id="updateBody"></textarea>
            </div>
            <div id="deleteInput" class="input-group hidden">
                <input type="number" id="deleteId">
            </div>
        `;

        // Buat mock service manual
        mockApiService = new MockAPIService();
        // ⭐⭐ INJECT MOCK SERVICE MELALUI CONSTRUCTOR ⭐⭐
        ui = new UI(mockApiService);
    });

    afterEach(() => {
        document.body.innerHTML = '';
        jest.clearAllMocks();
    });

    test('should initialize without errors', () => {
        expect(ui).toBeDefined();
        expect(ui.apiService).toBeDefined();
        expect(ui.apiService).toBe(mockApiService); // Pastikan mock digunakan
    });

    test('should display success result correctly', () => {
        const successResult = {
            success: true,
            status: 200,
            statusText: 'OK',
            data: { id: 1, title: 'Test Post' },
            responseTime: 150
        };

        ui.displayResult(successResult);

        const statusElement = document.getElementById('responseStatus');
        const dataElement = document.getElementById('responseData');

        expect(statusElement.textContent).toContain('SUCCESS');
        expect(statusElement.className).toContain('success');
        expect(dataElement.textContent).toContain('Test Post');
    });

    test('should display error result correctly', () => {
        const errorResult = {
            success: false,
            status: 404,
            statusText: 'Not Found',
            error: 'Post not found'
        };

        ui.displayResult(errorResult);

        const statusElement = document.getElementById('responseStatus');
        expect(statusElement.textContent).toContain('ERROR');
        expect(statusElement.className).toContain('error');
    });

    test('should show error message', () => {
        const errorMessage = 'Test error message';
        ui.showError(errorMessage);

        const statusElement = document.getElementById('responseStatus');
        expect(statusElement.textContent).toContain(errorMessage);
        expect(statusElement.className).toContain('error');
    });

    test('should clear all inputs and results', () => {
        // Set initial data
        document.getElementById('responseData').textContent = 'Test Data';
        document.getElementById('postId').value = '123';
        document.getElementById('postTitle').value = 'Test Title';

        ui.clearAll();

        // Check yang penting saja
        expect(document.getElementById('responseData').textContent).toBe('');
        expect(document.getElementById('postId').value).toBe('');
        expect(document.getElementById('postTitle').value).toBe('');

        // Hidden elements should be hidden
        expect(
            document.getElementById('idInput').classList.contains('hidden')
        ).toBe(true);
        expect(
            document.getElementById('submitBtn').classList.contains('hidden')
        ).toBe(true);
    });
    test('should handle getAllPosts', async () => {
        const mockResponse = {
            success: true,
            data: [{ id: 1, title: 'Test Post' }]
        };

        mockApiService.getAllPosts.mockResolvedValue(mockResponse);

        await ui.handleGetAll();

        expect(mockApiService.getAllPosts).toHaveBeenCalled();
    });

    test('should show and hide loading', () => {
        const loadingElement = document.getElementById('loading');

        ui.showLoading();
        expect(loadingElement.classList.contains('hidden')).toBe(false);

        ui.hideLoading();
        expect(loadingElement.classList.contains('hidden')).toBe(true);
    });
});
