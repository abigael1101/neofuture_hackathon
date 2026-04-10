// script.js - Frontend JavaScript for AI Resume Scanner

document.addEventListener('DOMContentLoaded', function() {
    const form = document.getElementById('resumeForm');
    const submitBtn = document.getElementById('submitBtn');
    const btnText = document.querySelector('.btn-text');
    const spinner = document.getElementById('spinner');
    const resultsSection = document.getElementById('resultsSection');
    const errorMessage = document.getElementById('errorMessage');
    const errorText = document.getElementById('errorText');

    // Form submission handler
    form.addEventListener('submit', async function(e) {
        e.preventDefault();

        const fileInput = document.getElementById('resumeFile');
        const jobDescription = document.getElementById('jobDescription').value;

        if (!fileInput.files[0]) {
            showError('Please select a resume file to upload.');
            return;
        }

        // Show loading state
        setLoading(true);
        hideError();
        hideResults();

        try {
            const formData = new FormData();
            formData.append('file', fileInput.files[0]);
            if (jobDescription.trim()) {
                formData.append('job_description', jobDescription.trim());
            }

            const response = await fetch('/upload_resume', {
                method: 'POST',
                body: formData
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.error || 'Upload failed');
            }

            displayResults(data, !!jobDescription);

        } catch (error) {
            console.error('Error:', error);
            showError(error.message || 'An error occurred while processing your resume.');
        } finally {
            setLoading(false);
        }
    });

    function setLoading(isLoading) {
        submitBtn.disabled = isLoading;
        submitBtn.classList.toggle('loading', isLoading);
        spinner.style.display = isLoading ? 'block' : 'none';
        btnText.textContent = isLoading ? 'Analyzing...' : 'Analyze Resume';
    }

    function showError(message) {
        errorText.textContent = message;
        errorMessage.style.display = 'block';
        errorMessage.scrollIntoView({ behavior: 'smooth' });
    }

    function hideError() {
        errorMessage.style.display = 'none';
    }

    function hideResults() {
        resultsSection.style.display = 'none';
    }

    function displayResults(data, hasJobMatch) {
        // Basic Information
        const basicInfo = document.getElementById('basicInfoContent');
        basicInfo.innerHTML = '';

        if (data.name) {
            basicInfo.innerHTML += `<p><strong>Name:</strong> ${data.name}</p>`;
        }
        if (data.email) {
            basicInfo.innerHTML += `<p><strong>Email:</strong> ${data.email}</p>`;
        }
        if (data.phone) {
            basicInfo.innerHTML += `<p><strong>Phone:</strong> ${data.phone}</p>`;
        }

        if (!basicInfo.innerHTML) {
            basicInfo.innerHTML = '<p>No basic information extracted.</p>';
        }

        // Skills
        const skillsContent = document.getElementById('skillsContent');
        skillsContent.innerHTML = '';

        if (data.skills && data.skills.length > 0) {
            data.skills.forEach(skill => {
                skillsContent.innerHTML += `<span class="skill-tag">${skill}</span>`;
            });
        } else {
            skillsContent.innerHTML = '<p>No skills extracted.</p>';
        }

        // Experience
        const experienceContent = document.getElementById('experienceContent');
        experienceContent.innerHTML = '';

        if (data.experience && data.experience.length > 0) {
            data.experience.forEach(exp => {
                experienceContent.innerHTML += `<p>• ${exp}</p>`;
            });
        } else {
            experienceContent.innerHTML = '<p>No experience information extracted.</p>';
        }

        // Education
        const educationContent = document.getElementById('educationContent');
        educationContent.innerHTML = '';

        if (data.education && data.education.length > 0) {
            data.education.forEach(edu => {
                educationContent.innerHTML += `<p>• ${edu}</p>`;
            });
        } else {
            educationContent.innerHTML = '<p>No education information extracted.</p>';
        }

        // Job Match (if provided)
        const matchCard = document.getElementById('matchCard');
        if (hasJobMatch && data.match !== undefined) {
            const matchContent = document.getElementById('matchContent');
            const score = typeof data.match === 'number' ? data.match.toFixed(1) : data.match;

            let matchLevel = 'poor';
            let matchText = 'Poor Match';

            if (score >= 80) {
                matchLevel = 'excellent';
                matchText = 'Excellent Match';
            } else if (score >= 60) {
                matchLevel = 'good';
                matchText = 'Good Match';
            } else if (score >= 40) {
                matchLevel = 'fair';
                matchText = 'Fair Match';
            }

            matchContent.innerHTML = `
                <div class="match-score">${score}%</div>
                <div class="match-level ${matchLevel}">${matchText}</div>
            `;
            matchCard.style.display = 'block';
        } else {
            matchCard.style.display = 'none';
        }

        // Show results
        resultsSection.style.display = 'block';
        resultsSection.scrollIntoView({ behavior: 'smooth' });
    }

    // File input feedback
    document.getElementById('resumeFile').addEventListener('change', function(e) {
        const file = e.target.files[0];
        if (file) {
            const fileName = file.name;
            const fileSize = (file.size / 1024 / 1024).toFixed(2);
            console.log(`Selected file: ${fileName} (${fileSize} MB)`);
        }
    });

    // Auto-resize textarea
    document.getElementById('jobDescription').addEventListener('input', function() {
        this.style.height = 'auto';
        this.style.height = this.scrollHeight + 'px';
    });
});