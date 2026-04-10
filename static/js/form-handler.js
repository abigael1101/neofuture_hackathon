// ===== Form Handler ===== 

class FormValidator {
    constructor(formSelector) {
        this.form = document.querySelector(formSelector);
        this.errors = {};
        this.init();
    }

    init() {
        if (this.form) {
            this.form.addEventListener('submit', (e) => this.handleSubmit(e));
            this.setupFieldValidation();
        }
    }

    setupFieldValidation() {
        const fields = this.form.querySelectorAll('input, textarea');
        fields.forEach(field => {
            field.addEventListener('blur', () => this.validateField(field));
            field.addEventListener('input', () => this.clearFieldError(field));
        });
    }

    validateField(field) {
        const value = field.value.trim();
        const type = field.getAttribute('type');
        const name = field.getAttribute('name');
        const required = field.hasAttribute('required');

        if (required && !value) {
            this.setFieldError(field, `${name} is required`);
            return false;
        }

        if (value && type === 'email') {
            if (!isValidEmail(value)) {
                this.setFieldError(field, 'Invalid email format');
                return false;
            }
        }

        if (value && type === 'password' && value.length < 6) {
            this.setFieldError(field, 'Password must be at least 6 characters');
            return false;
        }

        this.clearFieldError(field);
        return true;
    }

    setFieldError(field, message) {
        const name = field.getAttribute('name');
        this.errors[name] = message;
        
        field.classList.add('field-error');
        let errorDiv = field.nextElementSibling;
        
        if (!errorDiv || !errorDiv.classList.contains('error-message')) {
            errorDiv = document.createElement('div');
            errorDiv.className = 'error-message';
            field.insertAdjacentElement('afterend', errorDiv);
        }
        
        errorDiv.textContent = message;
    }

    clearFieldError(field) {
        const name = field.getAttribute('name');
        delete this.errors[name];
        field.classList.remove('field-error');
        
        const errorDiv = field.nextElementSibling;
        if (errorDiv && errorDiv.classList.contains('error-message')) {
            errorDiv.remove();
        }
    }

    handleSubmit(e) {
        e.preventDefault();
        
        const fields = this.form.querySelectorAll('input, textarea');
        let isValid = true;

        fields.forEach(field => {
            if (!this.validateField(field)) {
                isValid = false;
            }
        });

        if (isValid) {
            this.submitForm();
        } else {
            showAlert('Please fix the errors in the form', 'warning');
        }
    }

    submitForm() {
        const formData = new FormData(this.form);
        const endpoint = this.form.getAttribute('action');
        const method = this.form.getAttribute('method') || 'POST';

        showLoading(this.form, 'Submitting...');

        fetch(endpoint, {
            method: method,
            body: formData
        })
        .then(response => response.json())
        .then(data => {
            showAlert(data.message || 'Form submitted successfully', 'success');
            if (data.redirect) {
                window.location.href = data.redirect;
            }
        })
        .catch(error => {
            console.error('Error:', error);
            showAlert('An error occurred while submitting the form', 'danger');
            location.reload();
        });
    }

    getFormData() {
        return new FormData(this.form);
    }

    getFormDataAsJSON() {
        const formData = new FormData(this.form);
        const data = {};
        formData.forEach((value, key) => {
            data[key] = value;
        });
        return data;
    }

    reset() {
        this.form.reset();
        this.errors = {};
        this.form.querySelectorAll('.error-message').forEach(msg => msg.remove());
        this.form.querySelectorAll('.field-error').forEach(field => field.classList.remove('field-error'));
    }
}

// Resume Upload Handler
class ResumeUploadHandler {
    constructor(uploadAreaSelector, fileInputSelector) {
        this.uploadArea = document.querySelector(uploadAreaSelector);
        this.fileInput = document.querySelector(fileInputSelector);
        this.maxFileSize = 5 * 1024 * 1024; // 5MB
        this.allowedTypes = ['application/pdf', 'text/plain', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'];
        this.init();
    }

    init() {
        if (this.uploadArea && this.fileInput) {
            this.uploadArea.addEventListener('dragover', (e) => this.handleDragOver(e));
            this.uploadArea.addEventListener('dragleave', (e) => this.handleDragLeave(e));
            this.uploadArea.addEventListener('drop', (e) => this.handleDrop(e));
            this.fileInput.addEventListener('change', (e) => this.handleFileSelect(e));
        }
    }

    handleDragOver(e) {
        e.preventDefault();
        e.stopPropagation();
        this.uploadArea.classList.add('drag-over');
    }

    handleDragLeave(e) {
        e.preventDefault();
        e.stopPropagation();
        this.uploadArea.classList.remove('drag-over');
    }

    handleDrop(e) {
        e.preventDefault();
        e.stopPropagation();
        this.uploadArea.classList.remove('drag-over');
        
        const files = e.dataTransfer.files;
        this.processFiles(files);
    }

    handleFileSelect(e) {
        const files = e.target.files;
        this.processFiles(files);
    }

    processFiles(files) {
        for (let file of files) {
            if (!this.validateFile(file)) {
                return;
            }

            this.uploadFile(file);
        }
    }

    validateFile(file) {
        if (!this.allowedTypes.includes(file.type)) {
            showAlert('Invalid file type. Please upload PDF, TXT, or DOC files.', 'danger');
            return false;
        }

        if (file.size > this.maxFileSize) {
            showAlert(`File size exceeds ${formatFileSize(this.maxFileSize)}`, 'danger');
            return false;
        }

        return true;
    }

    uploadFile(file) {
        const formData = new FormData();
        formData.append('file', file);

        showLoading(this.uploadArea, 'Uploading...');

        fetch('/upload_resume', {
            method: 'POST',
            body: formData
        })
        .then(response => response.json())
        .then(data => {
            if (data.success) {
                showAlert('Resume uploaded successfully', 'success');
                this.displayFileInfo(file);
            } else {
                showAlert(data.message || 'Failed to upload resume', 'danger');
            }
        })
        .catch(error => {
            console.error('Error:', error);
            showAlert('An error occurred during upload', 'danger');
        });
    }

    displayFileInfo(file) {
        const fileInfo = `
            <div class="file-info mt-2">
                <p><strong>File:</strong> ${file.name}</p>
                <p><strong>Size:</strong> ${formatFileSize(file.size)}</p>
                <p><strong>Type:</strong> ${file.type}</p>
            </div>
        `;
        const infoContainer = document.querySelector('.file-info-container');
        if (infoContainer) {
            infoContainer.innerHTML = fileInfo;
        }
    }
}

// File Input Handler
class FileInputHandler {
    constructor(fileInputSelector) {
        this.fileInput = document.querySelector(fileInputSelector);
        this.displayArea = null;
        this.init();
    }

    init() {
        if (this.fileInput) {
            this.fileInput.addEventListener('change', (e) => this.handleFileSelect(e));
        }
    }

    handleFileSelect(e) {
        const file = e.target.files[0];
        if (file) {
            this.displayFileName(file);
        }
    }

    displayFileName(file) {
        const fileNameDisplay = document.querySelector('.file-name-display');
        if (fileNameDisplay) {
            fileNameDisplay.textContent = `Selected: ${file.name} (${formatFileSize(file.size)})`;
        }
    }

    getFile() {
        return this.fileInput.files[0];
    }
}

// Export classes
window.FormValidator = FormValidator;
window.ResumeUploadHandler = ResumeUploadHandler;
window.FileInputHandler = FileInputHandler;
