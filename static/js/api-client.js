// ===== API Client ===== 

class APIClient {
    constructor(baseURL = '/api') {
        this.baseURL = baseURL;
        this.headers = {
            'Content-Type': 'application/json'
        };
    }

    setAuthToken(token) {
        this.headers['Authorization'] = `Bearer ${token}`;
    }

    async request(endpoint, options = {}) {
        const url = `${this.baseURL}${endpoint}`;
        const config = {
            headers: this.headers,
            ...options
        };

        try {
            const response = await fetch(url, config);
            
            if (!response.ok) {
                if (response.status === 401) {
                    window.location.href = '/login';
                    return;
                }
                throw new Error(`HTTP Error: ${response.status}`);
            }

            return await response.json();
        } catch (error) {
            console.error('API Error:', error);
            showAlert('An error occurred. Please try again.', 'danger');
            throw error;
        }
    }

    async get(endpoint) {
        return this.request(endpoint, { method: 'GET' });
    }

    async post(endpoint, data) {
        return this.request(endpoint, {
            method: 'POST',
            body: JSON.stringify(data)
        });
    }

    async put(endpoint, data) {
        return this.request(endpoint, {
            method: 'PUT',
            body: JSON.stringify(data)
        });
    }

    async delete(endpoint) {
        return this.request(endpoint, { method: 'DELETE' });
    }

    async uploadFile(endpoint, file) {
        const formData = new FormData();
        formData.append('file', file);

        return fetch(`${this.baseURL}${endpoint}`, {
            method: 'POST',
            body: formData,
            headers: {
                'Authorization': this.headers.Authorization
            }
        }).then(response => response.json());
    }
}

// Resume API
class ResumeAPI {
    constructor(apiClient) {
        this.api = apiClient;
    }

    async uploadResume(file) {
        return this.api.uploadFile('/resumes/upload', file);
    }

    async parseResume(resumeId) {
        return this.api.get(`/resumes/${resumeId}/parse`);
    }

    async getResumeDetails(resumeId) {
        return this.api.get(`/resumes/${resumeId}`);
    }

    async listResumes() {
        return this.api.get('/resumes');
    }

    async deleteResume(resumeId) {
        return this.api.delete(`/resumes/${resumeId}`);
    }
}

// Job Description API
class JobDescriptionAPI {
    constructor(apiClient) {
        this.api = apiClient;
    }

    async uploadJobDescription(file) {
        return this.api.uploadFile('/jobs/upload', file);
    }

    async parseJobDescription(jobId) {
        return this.api.get(`/jobs/${jobId}/parse`);
    }

    async getJobDetails(jobId) {
        return this.api.get(`/jobs/${jobId}`);
    }

    async listJobs() {
        return this.api.get('/jobs');
    }

    async updateJob(jobId, data) {
        return this.api.put(`/jobs/${jobId}`, data);
    }

    async deleteJob(jobId) {
        return this.api.delete(`/jobs/${jobId}`);
    }
}

// Scoring API
class ScoringAPI {
    constructor(apiClient) {
        this.api = apiClient;
    }

    async scoreResume(resumeId, jobId) {
        return this.api.post('/scoring/score', { resumeId, jobId });
    }

    async getScoreDetails(scoreId) {
        return this.api.get(`/scoring/${scoreId}`);
    }

    async batchScore(resumeIds, jobId) {
        return this.api.post('/scoring/batch', { resumeIds, jobId });
    }

    async getScoreHistory(resumeId, jobId) {
        return this.api.get(`/scoring/history?resumeId=${resumeId}&jobId=${jobId}`);
    }
}

// Matching API
class MatchingAPI {
    constructor(apiClient) {
        this.api = apiClient;
    }

    async findMatches(jobId, threshold = 0.5) {
        return this.api.post('/matching/find', { jobId, threshold });
    }

    async getMatchDetails(matchId) {
        return this.api.get(`/matching/${matchId}`);
    }

    async rankMatches(jobId) {
        return this.api.get(`/matching/rank?jobId=${jobId}`);
    }
}

// Analytics API
class AnalyticsAPI {
    constructor(apiClient) {
        this.api = apiClient;
    }

    async getStatistics() {
        return this.api.get('/analytics/stats');
    }

    async getScoreDistribution(jobId) {
        return this.api.get(`/analytics/distribution?jobId=${jobId}`);
    }

    async getTopMatches(jobId, limit = 10) {
        return this.api.get(`/analytics/top-matches?jobId=${jobId}&limit=${limit}`);
    }

    async getAverageScores() {
        return this.api.get('/analytics/average-scores');
    }
}

// Initialize API client and sub-APIs
const apiClient = new APIClient('/api');
const resumeAPI = new ResumeAPI(apiClient);
const jobDescriptionAPI = new JobDescriptionAPI(apiClient);
const scoringAPI = new ScoringAPI(apiClient);
const matchingAPI = new MatchingAPI(apiClient);
const analyticsAPI = new AnalyticsAPI(apiClient);

// Export
window.apiClient = apiClient;
window.resumeAPI = resumeAPI;
window.jobDescriptionAPI = jobDescriptionAPI;
window.scoringAPI = scoringAPI;
window.matchingAPI = matchingAPI;
window.analyticsAPI = analyticsAPI;
