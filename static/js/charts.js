// ===== Chart Utilities ===== 

class ChartManager {
    constructor() {
        this.charts = {};
    }

    createScoreGauge(containerId, score, maxScore = 100) {
        const percentage = (score / maxScore) * 100;
        const color = this.getScoreColor(percentage);

        const canvas = document.getElementById(containerId);
        if (!canvas) return;

        const ctx = canvas.getContext('2d');
        const width = canvas.width;
        const height = canvas.height;

        // Clear canvas
        ctx.clearRect(0, 0, width, height);

        // Draw background circle
        ctx.beginPath();
        ctx.arc(width / 2, height / 2, 60, 0, 2 * Math.PI);
        ctx.fillStyle = '#e0e0e0';
        ctx.fill();

        // Draw filled arc
        ctx.beginPath();
        ctx.arc(width / 2, height / 2, 60, -Math.PI / 2, -Math.PI / 2 + (percentage / 100) * 2 * Math.PI);
        ctx.strokeStyle = color;
        ctx.lineWidth = 8;
        ctx.stroke();

        // Draw text
        ctx.font = 'bold 24px Arial';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillStyle = color;
        ctx.fillText(Math.round(score), width / 2, height / 2);

        ctx.font = '12px Arial';
        ctx.fillStyle = '#666';
        ctx.fillText('Score', width / 2, height / 2 + 25);
    }

    createBarChart(containerId, data) {
        const canvas = document.getElementById(containerId);
        if (!canvas) return;

        const ctx = canvas.getContext('2d');
        const width = canvas.width;
        const height = canvas.height;
        const padding = 50;
        const chartWidth = width - 2 * padding;
        const chartHeight = height - 2 * padding;

        ctx.clearRect(0, 0, width, height);

        // Draw axes
        ctx.strokeStyle = '#333';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(padding, padding);
        ctx.lineTo(padding, height - padding);
        ctx.lineTo(width - padding, height - padding);
        ctx.stroke();

        // Get max value
        const maxValue = Math.max(...data.values);
        
        // Draw bars
        const barWidth = chartWidth / data.values.length;
        data.values.forEach((value, index) => {
            const barHeight = (value / maxValue) * chartHeight;
            const x = padding + index * barWidth + barWidth * 0.1;
            const y = height - padding - barHeight;

            ctx.fillStyle = data.colors ? data.colors[index] : '#667eea';
            ctx.fillRect(x, y, barWidth * 0.8, barHeight);

            // Draw label
            ctx.font = '12px Arial';
            ctx.textAlign = 'center';
            ctx.fillStyle = '#333';
            ctx.fillText(data.labels[index], x + barWidth * 0.4, height - padding + 20);

            // Draw value
            ctx.fillStyle = '#333';
            ctx.fillText(value, x + barWidth * 0.4, y - 5);
        });
    }

    createPieChart(containerId, data) {
        const canvas = document.getElementById(containerId);
        if (!canvas) return;

        const ctx = canvas.getContext('2d');
        const width = canvas.width;
        const height = canvas.height;
        const centerX = width / 2;
        const centerY = height / 2;
        const radius = Math.min(width, height) / 2 - 20;

        ctx.clearRect(0, 0, width, height);

        const total = data.values.reduce((a, b) => a + b, 0);
        let startAngle = 0;

        data.values.forEach((value, index) => {
            const sliceAngle = (value / total) * 2 * Math.PI;

            // Draw slice
            ctx.beginPath();
            ctx.moveTo(centerX, centerY);
            ctx.arc(centerX, centerY, radius, startAngle, startAngle + sliceAngle);
            ctx.closePath();
            ctx.fillStyle = data.colors ? data.colors[index] : this.getColor(index);
            ctx.fill();
            ctx.strokeStyle = 'white';
            ctx.lineWidth = 2;
            ctx.stroke();

            // Draw label
            const labelAngle = startAngle + sliceAngle / 2;
            const labelX = centerX + Math.cos(labelAngle) * (radius * 0.6);
            const labelY = centerY + Math.sin(labelAngle) * (radius * 0.6);

            ctx.font = 'bold 12px Arial';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillStyle = 'white';
            ctx.fillText(Math.round((value / total) * 100) + '%', labelX, labelY);

            startAngle += sliceAngle;
        });

        // Draw legend
        data.labels.forEach((label, index) => {
            const x = width - 150;
            const y = 20 + index * 20;

            ctx.fillStyle = data.colors ? data.colors[index] : this.getColor(index);
            ctx.fillRect(x, y, 12, 12);

            ctx.font = '12px Arial';
            ctx.textAlign = 'left';
            ctx.fillStyle = '#333';
            ctx.fillText(label, x + 20, y + 10);
        });
    }

    createLineChart(containerId, data) {
        const canvas = document.getElementById(containerId);
        if (!canvas) return;

        const ctx = canvas.getContext('2d');
        const width = canvas.width;
        const height = canvas.height;
        const padding = 50;
        const chartWidth = width - 2 * padding;
        const chartHeight = height - 2 * padding;

        ctx.clearRect(0, 0, width, height);

        // Draw axes
        ctx.strokeStyle = '#ddd';
        ctx.lineWidth = 1;

        // Draw grid
        const maxValue = Math.max(...data.values);
        const steps = 5;
        for (let i = 0; i <= steps; i++) {
            const y = padding + (chartHeight / steps) * i;
            ctx.beginPath();
            ctx.moveTo(padding, y);
            ctx.lineTo(width - padding, y);
            ctx.stroke();
        }

        // Draw line
        ctx.strokeStyle = '#667eea';
        ctx.lineWidth = 2;
        ctx.beginPath();

        data.values.forEach((value, index) => {
            const x = padding + (chartWidth / (data.values.length - 1)) * index;
            const y = height - padding - (value / maxValue) * chartHeight;

            if (index === 0) {
                ctx.moveTo(x, y);
            } else {
                ctx.lineTo(x, y);
            }
        });

        ctx.stroke();

        // Draw points
        ctx.fillStyle = '#667eea';
        data.values.forEach((value, index) => {
            const x = padding + (chartWidth / (data.values.length - 1)) * index;
            const y = height - padding - (value / maxValue) * chartHeight;

            ctx.beginPath();
            ctx.arc(x, y, 4, 0, 2 * Math.PI);
            ctx.fill();
        });

        // Draw labels
        ctx.font = '12px Arial';
        ctx.textAlign = 'center';
        ctx.fillStyle = '#333';
        data.labels.forEach((label, index) => {
            const x = padding + (chartWidth / (data.labels.length - 1)) * index;
            ctx.fillText(label, x, height - padding + 20);
        });
    }

    getScoreColor(percentage) {
        if (percentage >= 80) return '#4caf50'; // Green
        if (percentage >= 60) return '#ffc107'; // Yellow
        if (percentage >= 40) return '#ff9800'; // Orange
        return '#f44336'; // Red
    }

    getColor(index) {
        const colors = ['#667eea', '#764ba2', '#f093fb', '#4caf50', '#ff6b6b', '#ffc107'];
        return colors[index % colors.length];
    }
}

// Create global instance
const chartManager = new ChartManager();

// Real-time notification
class NotificationManager {
    constructor() {
        this.notifications = [];
    }

    create(message, type = 'info', duration = 5000) {
        const notification = {
            id: Date.now(),
            message,
            type,
            duration
        };

        this.notifications.push(notification);
        this.render(notification);

        if (duration) {
            setTimeout(() => this.remove(notification.id), duration);
        }

        return notification.id;
    }

    render(notification) {
        const container = document.querySelector('.notification-container');
        if (!container) return;

        const notifEl = document.createElement('div');
        notifEl.className = `notification notification-${notification.type}`;
        notifEl.innerHTML = `
            <div class="notification-content">
                ${notification.message}
            </div>
            <button class="notification-close" onclick="notificationManager.remove(${notification.id})">×</button>
        `;

        container.appendChild(notifEl);
    }

    remove(id) {
        this.notifications = this.notifications.filter(n => n.id !== id);
        const notifEl = document.querySelector(`[data-notification-id="${id}"]`);
        if (notifEl) notifEl.remove();
    }
}

const notificationManager = new NotificationManager();

// Export
window.chartManager = chartManager;
window.notificationManager = notificationManager;
