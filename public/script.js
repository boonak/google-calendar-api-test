class CalendarApp {
    constructor() {
        this.currentEditingId = null;
        this.initializeElements();
        this.attachEventListeners();
        this.loadEvents();
    }

    initializeElements() {
        this.form = document.getElementById('event-form');
        this.formTitle = document.getElementById('form-title');
        this.eventIdInput = document.getElementById('event-id');
        this.topicInput = document.getElementById('event-topic');
        this.detailsInput = document.getElementById('event-details');
        this.startDateTimeInput = document.getElementById('start-datetime');
        this.endDateTimeInput = document.getElementById('end-datetime');
        this.submitBtn = document.getElementById('submit-btn');
        this.cancelBtn = document.getElementById('cancel-btn');
        this.refreshBtn = document.getElementById('refresh-btn');
        this.eventsList = document.getElementById('events-list');
        this.statusMessage = document.getElementById('status-message');
    }

    attachEventListeners() {
        this.form.addEventListener('submit', (e) => this.handleFormSubmit(e));
        this.cancelBtn.addEventListener('click', () => this.resetForm());
        this.refreshBtn.addEventListener('click', () => this.loadEvents());
        
        // Auto-set end time when start time changes
        this.startDateTimeInput.addEventListener('change', () => {
            if (this.startDateTimeInput.value && !this.endDateTimeInput.value) {
                const startTime = new Date(this.startDateTimeInput.value);
                startTime.setHours(startTime.getHours() + 1);
                this.endDateTimeInput.value = this.formatDateTimeLocal(startTime);
            }
        });
    }

    async handleFormSubmit(e) {
        e.preventDefault();
        
        const eventData = {
            summary: this.topicInput.value,
            description: this.detailsInput.value,
            startDateTime: new Date(this.startDateTimeInput.value).toISOString(),
            endDateTime: new Date(this.endDateTimeInput.value).toISOString()
        };

        try {
            if (this.currentEditingId) {
                await this.updateEvent(this.currentEditingId, eventData);
                this.showStatus('Event updated successfully!', 'success');
            } else {
                await this.createEvent(eventData);
                this.showStatus('Event created successfully!', 'success');
            }
            
            this.resetForm();
            this.loadEvents();
        } catch (error) {
            this.showStatus('Error: ' + error.message, 'error');
        }
    }

    async createEvent(eventData) {
        const response = await fetch('/api/events', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(eventData)
        });

        if (!response.ok) {
            throw new Error('Failed to create event');
        }

        return response.json();
    }

    async updateEvent(eventId, eventData) {
        const response = await fetch(`/api/events/${eventId}`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(eventData)
        });

        if (!response.ok) {
            throw new Error('Failed to update event');
        }

        return response.json();
    }

    async deleteEvent(eventId) {
        if (!confirm('Are you sure you want to delete this event?')) {
            return;
        }

        try {
            const response = await fetch(`/api/events/${eventId}`, {
                method: 'DELETE'
            });

            if (!response.ok) {
                throw new Error('Failed to delete event');
            }

            this.showStatus('Event deleted successfully!', 'success');
            this.loadEvents();
        } catch (error) {
            this.showStatus('Error: ' + error.message, 'error');
        }
    }

    async loadEvents() {
        try {
            this.eventsList.innerHTML = '<div class="loading">Loading events...</div>';
            
            const response = await fetch('/api/events');
            if (!response.ok) {
                throw new Error('Failed to load events');
            }

            const events = await response.json();
            this.displayEvents(events);
        } catch (error) {
            this.eventsList.innerHTML = '<div class="error">Error loading events: ' + error.message + '</div>';
        }
    }

    displayEvents(events) {
        if (events.length === 0) {
            this.eventsList.innerHTML = '<div>No upcoming events found.</div>';
            return;
        }

        this.eventsList.innerHTML = events.map(event => `
            <div class="event-item">
                <div class="event-title">${this.escapeHtml(event.summary || 'No Title')}</div>
                <div class="event-time">
                    ${this.formatEventTime(event.start, event.end)}
                </div>
                ${event.description ? `<div class="event-description">${this.escapeHtml(event.description)}</div>` : ''}
                <div class="event-actions">
                    <button class="edit-btn" onclick="app.editEvent('${event.id}', '${this.escapeHtml(event.summary || '')}', '${this.escapeHtml(event.description || '')}', '${event.start.dateTime}', '${event.end.dateTime}')">
                        Edit
                    </button>
                    <button class="delete-btn" onclick="app.deleteEvent('${event.id}')">
                        Delete
                    </button>
                </div>
            </div>
        `).join('');
    }

    editEvent(eventId, summary, description, startDateTime, endDateTime) {
        this.currentEditingId = eventId;
        this.formTitle.textContent = 'Edit Event';
        this.submitBtn.textContent = 'Update Event';
        this.cancelBtn.style.display = 'inline-block';

        this.topicInput.value = summary;
        this.detailsInput.value = description;
        this.startDateTimeInput.value = this.formatDateTimeLocal(new Date(startDateTime));
        this.endDateTimeInput.value = this.formatDateTimeLocal(new Date(endDateTime));

        // Scroll to form
        document.querySelector('.form-section').scrollIntoView({ behavior: 'smooth' });
    }

    resetForm() {
        this.currentEditingId = null;
        this.formTitle.textContent = 'Create New Event';
        this.submitBtn.textContent = 'Create Event';
        this.cancelBtn.style.display = 'none';
        this.form.reset();
    }

    formatDateTimeLocal(date) {
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const day = String(date.getDate()).padStart(2, '0');
        const hours = String(date.getHours()).padStart(2, '0');
        const minutes = String(date.getMinutes()).padStart(2, '0');
        
        return `${year}-${month}-${day}T${hours}:${minutes}`;
    }

    formatEventTime(start, end) {
        const startDate = new Date(start.dateTime);
        const endDate = new Date(end.dateTime);
        
        const options = {
            year: 'numeric',
            month: 'short',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
            timeZone: 'Asia/Bangkok'
        };

        return `${startDate.toLocaleString('en-US', options)} - ${endDate.toLocaleString('en-US', options)}`;
    }

    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }

    showStatus(message, type) {
        this.statusMessage.textContent = message;
        this.statusMessage.className = type;
        this.statusMessage.style.display = 'block';
        
        setTimeout(() => {
            this.statusMessage.style.display = 'none';
        }, 5000);
    }
}

// Initialize the app when the page loads
const app = new CalendarApp();