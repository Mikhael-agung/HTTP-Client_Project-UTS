/**
 * UI Controller Class
 * Mengatur user interface dan event handlers
 * UTS Pemrograman Jaringan
 */
class UI {
    constructor(apiService = null ) {
        this.apiService = apiService || new APIService();
        this.currentAction = null;
        this.initializeEventListeners();
        this.showWelcomeMessage();
    }

    /**
     * Initialize semua event listeners
     */
    initializeEventListeners() {
        // Control buttons
        document.getElementById('getAllBtn').addEventListener('click', () => this.handleGetAll());
        document.getElementById('getByIdBtn').addEventListener('click', () => this.showIdInput('get'));
        document.getElementById('createBtn').addEventListener('click', () => this.showCreateInput());
        document.getElementById('updateBtn').addEventListener('click', () => this.showUpdateInput());
        document.getElementById('deleteBtn').addEventListener('click', () => this.showIdInput('delete'));

        // Action buttons
        document.getElementById('submitBtn').addEventListener('click', () => this.handleSubmit());
        document.getElementById('clearBtn').addEventListener('click', () => this.clearAll());

        // Enter key support untuk input fields
        this.setupEnterKeySupport();
    }

    /**
     * Setup enter key support untuk form inputs
     */
    setupEnterKeySupport() {
        const inputs = document.querySelectorAll('input, textarea');
        inputs.forEach(input => {
            input.addEventListener('keypress', (e) => {
                if (e.key === 'Enter') {
                    e.preventDefault();
                    this.handleSubmit();
                }
            });
        });
    }

    /**
     * Tampilkan welcome message
     */
    showWelcomeMessage() {
        const statusElement = document.getElementById('responseStatus');
        statusElement.className = 'status success';
        statusElement.innerHTML = `
            🎉 <strong>Selamat Datang di HTTP Client Demo</strong><br>
            Pilih salah satu HTTP method untuk memulai testing API
        `;
        
        const requestDetails = document.getElementById('requestDetails');
        requestDetails.innerHTML = `
            <strong>Base URL:</strong> https://jsonplaceholder.typicode.com<br>
            <strong>Available Endpoints:</strong><br>
            - GET /posts<br>
            - GET /posts/{id}<br>
            - POST /posts<br>
            - PUT /posts/{id}<br>
            - DELETE /posts/{id}<br>
            <strong>Status:</strong> Ready to make requests
        `;
    }

    showIdInput(action) {
        this.hideAllInputs();
        const inputGroup = document.getElementById('idInput');
        inputGroup.classList.remove('hidden');
        
        document.getElementById('submitBtn').classList.remove('hidden');
        document.getElementById('submitBtn').dataset.action = action;
        this.currentAction = action;

        // Clear previous input
        document.getElementById('postId').value = '';
        document.getElementById('postId').focus();
    }

    showCreateInput() {
        this.hideAllInputs();
        const inputGroup = document.getElementById('createInput');
        inputGroup.classList.remove('hidden');
        
        document.getElementById('submitBtn').classList.remove('hidden');
        document.getElementById('submitBtn').dataset.action = 'create';
        this.currentAction = 'create';

        // Clear previous inputs
        document.getElementById('postTitle').value = '';
        document.getElementById('postBody').value = '';
        document.getElementById('userId').value = '1';
        document.getElementById('postTitle').focus();
    }

    showUpdateInput() {
        this.hideAllInputs();
        const inputGroup = document.getElementById('updateInput');
        inputGroup.classList.remove('hidden');
        
        document.getElementById('submitBtn').classList.remove('hidden');
        document.getElementById('submitBtn').dataset.action = 'update';
        this.currentAction = 'update';

        // Clear previous inputs
        document.getElementById('updateId').value = '';
        document.getElementById('updateTitle').value = '';
        document.getElementById('updateBody').value = '';
        document.getElementById('updateId').focus();
    }

    hideAllInputs() {
        const inputGroups = document.querySelectorAll('.input-group');
        inputGroups.forEach(group => group.classList.add('hidden'));
    }

    async handleSubmit() {
        const action = document.getElementById('submitBtn').dataset.action;
        
        switch (action) {
            case 'get':
                await this.handleGetById();
                break;
            case 'create':
                await this.handleCreate();
                break;
            case 'update':
                await this.handleUpdate();
                break;
            case 'delete':
                await this.handleDelete();
                break;
        }
    }

    async handleGetAll() {
        this.showLoading();
        
        const result = await this.apiService.getAllPosts();
        
        this.hideLoading();
        this.displayResult(result);
    }

    async handleGetById() {
        const idInput = document.getElementById('postId');
        const id = parseInt(idInput.value);
        
        if (!id) {
            this.showError('Harap masukkan ID post (1-100)');
            idInput.focus();
            return;
        }

        this.showLoading();
        const result = await this.apiService.getPostById(id);
        this.hideLoading();
        this.displayResult(result);
    }

    async handleCreate() {
        const title = document.getElementById('postTitle').value;
        const body = document.getElementById('postBody').value;
        const userId = parseInt(document.getElementById('userId').value) || 1;

        if (!title || !body) {
            this.showError('Title dan body harus diisi');
            document.getElementById('postTitle').focus();
            return;
        }

        this.showLoading();
        const result = await this.apiService.createPost({ title, body, userId });
        this.hideLoading();
        this.displayResult(result);
    }

    async handleUpdate() {
        const id = parseInt(document.getElementById('updateId').value);
        const title = document.getElementById('updateTitle').value;
        const body = document.getElementById('updateBody').value;

        if (!id || !title || !body) {
            this.showError('Semua field harus diisi');
            return;
        }

        this.showLoading();
        const result = await this.apiService.updatePost(id, { title, body });
        this.hideLoading();
        this.displayResult(result);
    }

    async handleDelete() {
        const idInput = document.getElementById('deleteId');
        const id = parseInt(idInput.value);
        
        if (!id) {
            this.showError('Harap masukkan ID post');
            idInput.focus();
            return;
        }

        const confirmDelete = confirm(`⚠️ Apakah Anda yakin ingin menghapus post dengan ID ${id}?\n\nIni hanya simulasi, data tidak benar-benar terhapus di server.`);
        if (!confirmDelete) return;

        this.showLoading();
        const result = await this.apiService.deletePost(id);
        this.hideLoading();
        this.displayResult(result);
    }

    displayResult(result) {
        const statusElement = document.getElementById('responseStatus');
        const dataElement = document.getElementById('responseData');

        if (result.success) {
            statusElement.className = 'status success';
            let statusText = `✅ SUCCESS (${result.status} ${result.statusText})`;
            
            if (result.responseTime) {
                statusText += ` | Response Time: ${result.responseTime}ms`;
            }
            if (result.requestId) {
                statusText += ` | Request #${result.requestId}`;
            }
            
            statusElement.textContent = statusText;
            
            if (result.status === 200 && (!result.data || Object.keys(result.data).length === 0)) {
                dataElement.textContent = '🗑️ Post berhasil dihapus (simulasi)';
                dataElement.style.color = '#e74c3c';
            } else {
                dataElement.textContent = JSON.stringify(result.data, null, 2);
                dataElement.style.color = '#2c3e50';
            }
        } else {
            statusElement.className = 'status error';
            let statusText = `❌ ERROR: ${result.error || result.statusText}`;
            
            if (result.responseTime) {
                statusText += ` | Response Time: ${result.responseTime}ms`;
            }
            if (result.requestId) {
                statusText += ` | Request #${result.requestId}`;
            }
            
            statusElement.textContent = statusText;
            dataElement.textContent = result.data ? JSON.stringify(result.data, null, 2) : 'Tidak ada data response';
            dataElement.style.color = '#e74c3c';
        }

        // Update request info dengan result
        this.updateRequestInfoWithResult(result);
    }

    updateRequestInfoWithResult(result) {
        const requestDetails = document.getElementById('requestDetails');
        const currentContent = requestDetails.innerHTML;
        
        requestDetails.innerHTML = currentContent + `
            <br><strong>Response Status:</strong> ${result.status} ${result.statusText}<br>
            <strong>Response Time:</strong> ${result.responseTime || 'N/A'}ms<br>
            <strong>Success:</strong> ${result.success ? 'Yes' : 'No'}<br>
            <strong>Total API Calls:</strong> ${this.apiService.getTotalAPICalls()}
        `;
    }

    showError(message) {
        const statusElement = document.getElementById('responseStatus');
        statusElement.className = 'status error';
        statusElement.textContent = `❌ ${message}`;
    }

    clearAll() {
        // Clear results
        document.getElementById('responseStatus').textContent = '';
        document.getElementById('responseData').textContent = '';
        
        // Clear input fields
        const inputs = [
            'postId', 'postTitle', 'postBody', 'updateId', 
            'updateTitle', 'updateBody', 'deleteId'
        ];
        
        inputs.forEach(id => {
            const element = document.getElementById(id);
            if (element) element.value = '';
        });
        
        // Reset UI state
        this.hideAllInputs();
        document.getElementById('submitBtn').classList.add('hidden');
        this.currentAction = null;
        
        // Clear request info
        document.getElementById('requestDetails').innerHTML = '<strong>Status:</strong> Cleared - Ready for new requests';
        
        // Show welcome message again
        this.showWelcomeMessage();
    }

    showLoading() {
        document.getElementById('loading').classList.remove('hidden');
    }

    hideLoading() {
        document.getElementById('loading').classList.add('hidden');
    }

    setAPIService(apiService) {
        this.apiService = apiService;
    }
}

// Initialize application ketika DOM sudah loaded
document.addEventListener('DOMContentLoaded', () => {
    try {
        new UI();
        console.log('🚀 HTTP Client Application initialized successfully');
    } catch (error) {
        console.error('❌ Failed to initialize application:', error);
        alert('Error initializing application. Please check console for details.');
    }
});

if (typeof module !== 'undefined' && module.exports) {
    module.exports = { UI };
}