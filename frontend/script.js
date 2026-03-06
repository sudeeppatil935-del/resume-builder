// Resume Builder JavaScript

// API Configuration
const API_BASE_URL = '/api';

// Default data
const defaultData = {
    fullName: 'John Anderson',
    jobTitle: 'Senior Software Engineer',
    email: 'john.anderson@email.com',
    phone: '+1 (555) 123-4567',
    location: 'San Francisco, CA',
    summary: 'Experienced software engineer with 8+ years of expertise in full-stack development. Passionate about building scalable applications and leading high-performing teams. Proven track record of delivering complex projects on time and mentoring junior developers.',
    experience: [
        {
            title: 'Senior Software Engineer',
            company: 'TechCorp Inc.',
            date: '2020 - Present',
            description: 'Lead development of microservices architecture serving 1M+ users. Mentored team of 5 engineers and implemented CI/CD pipelines reducing deployment time by 60%.'
        },
        {
            title: 'Software Engineer',
            company: 'StartupXYZ',
            date: '2017 - 2020',
            description: 'Built responsive web applications using React and Node.js. Collaborated with product team to deliver features that increased user engagement by 40%.'
        }
    ],
    education: [
        {
            degree: 'Bachelor of Science in Computer Science',
            school: 'Stanford University',
            date: '2013 - 2017'
        }
    ],
    skills: 'JavaScript, React, Node.js, Python, AWS, Docker, Kubernetes, PostgreSQL, MongoDB, Git, Agile'
};

// State
let currentTemplate = 'classic';
let currentColor = 'teal';
let resumeData = { ...defaultData };
let currentResumeId = null; // Track the current resume ID from backend

// Color definitions
const colors = {
    teal: 'hsl(168, 60%, 40%)',
    navy: 'hsl(220, 60%, 35%)',
    burgundy: 'hsl(345, 60%, 35%)',
    forest: 'hsl(150, 50%, 30%)',
    charcoal: 'hsl(0, 0%, 25%)'
};

// Initialize
async function init() {
    await checkBackendHealth();
    await loadFromBackend();
    setupEventListeners();
    renderResume();
    updateUI();
}

// Check backend health
async function checkBackendHealth() {
    try {
        const response = await fetch(`${API_BASE_URL}/health`);
        const data = await response.json();
        console.log('Backend status:', data);
        showConnectionStatus(true);
    } catch (error) {
        console.error('Backend connection failed:', error);
        showConnectionStatus(false);
        // Fall back to localStorage
        loadFromLocalStorage();
    }
}

// Show connection status indicator
function showConnectionStatus(connected) {
    let statusEl = document.getElementById('connection-status');
    if (!statusEl) {
        statusEl = document.createElement('div');
        statusEl.id = 'connection-status';
        document.body.appendChild(statusEl);
    }
    statusEl.textContent = connected ? '● Connected' : '● Offline';
    statusEl.style.cssText = `
        position: fixed;
        top: 10px;
        right: 10px;
        padding: 6px 12px;
        border-radius: 4px;
        font-size: 12px;
        font-weight: 500;
        z-index: 1000;
        background: ${connected ? '#10b981' : '#ef4444'};
        color: white;
    `;
}

// Setup event listeners
function setupEventListeners() {
    // Form inputs
    document.getElementById('fullName').addEventListener('input', (e) => {
        resumeData.fullName = e.target.value;
        renderResume();
        debouncedSaveToBackend();
    });
    document.getElementById('jobTitle').addEventListener('input', (e) => {
        resumeData.jobTitle = e.target.value;
        renderResume();
        debouncedSaveToBackend();
    });
    document.getElementById('email').addEventListener('input', (e) => {
        resumeData.email = e.target.value;
        renderResume();
        debouncedSaveToBackend();
    });
    document.getElementById('phone').addEventListener('input', (e) => {
        resumeData.phone = e.target.value;
        renderResume();
        debouncedSaveToBackend();
    });
    document.getElementById('location').addEventListener('input', (e) => {
        resumeData.location = e.target.value;
        renderResume();
        debouncedSaveToBackend();
    });
    document.getElementById('summary').addEventListener('input', (e) => {
        resumeData.summary = e.target.value;
        renderResume();
        debouncedSaveToBackend();
    });
    document.getElementById('skills').addEventListener('input', (e) => {
        resumeData.skills = e.target.value;
        renderResume();
        debouncedSaveToBackend();
    });

    // Experience and education inputs (delegated)
    document.getElementById('experience-container').addEventListener('input', (e) => {
        updateExperienceData();
        debouncedSaveToBackend();
    });
    document.getElementById('education-container').addEventListener('input', (e) => {
        updateEducationData();
        debouncedSaveToBackend();
    });
}

// Update experience data from DOM
function updateExperienceData() {
    const items = document.querySelectorAll('.experience-item');
    resumeData.experience = Array.from(items).map(item => ({
        title: item.querySelector('.exp-title').value,
        company: item.querySelector('.exp-company').value,
        date: item.querySelector('.exp-date').value,
        description: item.querySelector('.exp-desc').value
    }));
    renderResume();
}

// Update education data from DOM
function updateEducationData() {
    const items = document.querySelectorAll('.education-item');
    resumeData.education = Array.from(items).map(item => ({
        degree: item.querySelector('.edu-degree').value,
        school: item.querySelector('.edu-school').value,
        date: item.querySelector('.edu-date').value
    }));
    renderResume();
}

// Add experience field
function addExperience() {
    const container = document.getElementById('experience-container');
    const item = document.createElement('div');
    item.className = 'experience-item';
    item.innerHTML = `
        <input type="text" class="exp-title" placeholder="Job Title">
        <input type="text" class="exp-company" placeholder="Company">
        <input type="text" class="exp-date" placeholder="Date Range">
        <textarea class="exp-desc" rows="3" placeholder="Job description..."></textarea>
        <button type="button" class="btn-remove" onclick="removeExperience(this)">Remove</button>
    `;
    container.appendChild(item);
    
    // Add remove button to existing items if not present
    document.querySelectorAll('.experience-item').forEach((el, index) => {
        if (index < document.querySelectorAll('.experience-item').length - 1 && !el.querySelector('.btn-remove')) {
            const removeBtn = document.createElement('button');
            removeBtn.type = 'button';
            removeBtn.className = 'btn-remove';
            removeBtn.textContent = 'Remove';
            removeBtn.onclick = function() { removeExperience(this); };
            el.appendChild(removeBtn);
        }
    });
}

// Remove experience field
function removeExperience(btn) {
    btn.parentElement.remove();
    updateExperienceData();
}

// Add education field
function addEducation() {
    const container = document.getElementById('education-container');
    const item = document.createElement('div');
    item.className = 'education-item';
    item.innerHTML = `
        <input type="text" class="edu-degree" placeholder="Degree">
        <input type="text" class="edu-school" placeholder="School">
        <input type="text" class="edu-date" placeholder="Graduation Year">
        <button type="button" class="btn-remove" onclick="removeEducation(this)">Remove</button>
    `;
    container.appendChild(item);
    
    // Add remove button to existing items if not present
    document.querySelectorAll('.education-item').forEach((el, index) => {
        if (index < document.querySelectorAll('.education-item').length - 1 && !el.querySelector('.btn-remove')) {
            const removeBtn = document.createElement('button');
            removeBtn.type = 'button';
            removeBtn.className = 'btn-remove';
            removeBtn.textContent = 'Remove';
            removeBtn.onclick = function() { removeEducation(this); };
            el.appendChild(removeBtn);
        }
    });
}

// Remove education field
function removeEducation(btn) {
    btn.parentElement.remove();
    updateEducationData();
}

// Select template
async function selectTemplate(template) {
    currentTemplate = template;
    
    // Update UI
    document.querySelectorAll('.template-card').forEach(card => {
        card.classList.remove('active');
    });
    document.querySelector(`[data-template="${template}"]`).classList.add('active');
    
    // Update preview class
    const preview = document.getElementById('resume-preview');
    preview.className = `resume-preview template-${template}`;
    
    // Re-render
    renderResume();
    
    // Save to backend if we have a resume ID
    if (currentResumeId) {
        await saveTemplateToBackend();
    }
    saveToLocalStorage();
}

// Select color
async function selectColor(color) {
    currentColor = color;
    
    // Update UI
    document.querySelectorAll('.color-circle').forEach(circle => {
        circle.classList.remove('active');
    });
    document.querySelector(`[data-color="${color}"]`).classList.add('active');
    
    // Update CSS variable
    document.documentElement.setAttribute('data-color-theme', color);
    
    // Save to backend if we have a resume ID
    if (currentResumeId) {
        await saveTemplateToBackend();
    }
    saveToLocalStorage();
}

// Render resume based on template
function renderResume() {
    const preview = document.getElementById('resume-preview');
    
    switch (currentTemplate) {
        case 'classic':
            preview.innerHTML = renderClassicTemplate();
            break;
        case 'modern':
            preview.innerHTML = renderModernTemplate();
            break;
        case 'minimal':
            preview.innerHTML = renderMinimalTemplate();
            break;
    }
}

// Classic Template Renderer
function renderClassicTemplate() {
    const skillsList = resumeData.skills ? resumeData.skills.split(',').map(s => s.trim()).filter(s => s) : [];
    
    return `
        <div class="r-header">
            <div class="r-name">${escapeHtml(resumeData.fullName || 'Your Name')}</div>
            <div class="r-title">${escapeHtml(resumeData.jobTitle || 'Job Title')}</div>
        </div>
        <div class="r-contact">
            ${escapeHtml(resumeData.email || '')} ${resumeData.email && resumeData.phone ? '•' : ''} 
            ${escapeHtml(resumeData.phone || '')} ${(resumeData.email || resumeData.phone) && resumeData.location ? '•' : ''} 
            ${escapeHtml(resumeData.location || '')}
        </div>
        
        ${resumeData.summary ? `
        <div class="r-section">
            <div class="r-section-title">Professional Summary</div>
            <div class="r-summary">${escapeHtml(resumeData.summary)}</div>
        </div>
        ` : ''}
        
        ${resumeData.experience && resumeData.experience.length > 0 && resumeData.experience[0].title ? `
        <div class="r-section">
            <div class="r-section-title">Experience</div>
            ${resumeData.experience.map(exp => exp.title ? `
                <div class="r-experience-item">
                    <div class="r-job-header">
                        <div>
                            <div class="r-job-title">${escapeHtml(exp.title)}</div>
                            <div class="r-company">${escapeHtml(exp.company)}</div>
                        </div>
                        <div class="r-date">${escapeHtml(exp.date)}</div>
                    </div>
                    <div class="r-job-desc">${escapeHtml(exp.description)}</div>
                </div>
            ` : '').join('')}
        </div>
        ` : ''}
        
        ${resumeData.education && resumeData.education.length > 0 && resumeData.education[0].degree ? `
        <div class="r-section">
            <div class="r-section-title">Education</div>
            ${resumeData.education.map(edu => edu.degree ? `
                <div class="r-education-item">
                    <div class="r-edu-header">
                        <div>
                            <div class="r-degree">${escapeHtml(edu.degree)}</div>
                            <div class="r-school">${escapeHtml(edu.school)}</div>
                        </div>
                        <div class="r-date">${escapeHtml(edu.date)}</div>
                    </div>
                </div>
            ` : '').join('')}
        </div>
        ` : ''}
        
        ${skillsList.length > 0 ? `
        <div class="r-section">
            <div class="r-section-title">Skills</div>
            <div class="r-skills">${skillsList.join(' • ')}</div>
        </div>
        ` : ''}
    `;
}

// Modern Template Renderer
function renderModernTemplate() {
    const skillsList = resumeData.skills ? resumeData.skills.split(',').map(s => s.trim()).filter(s => s) : [];
    
    return `
        <div class="r-sidebar">
            <div class="r-name">${escapeHtml(resumeData.fullName || 'Your Name')}</div>
            <div class="r-title">${escapeHtml(resumeData.jobTitle || 'Job Title')}</div>
            
            <div class="r-sidebar-section">
                <div class="r-sidebar-title">Contact</div>
                ${resumeData.email ? `<div class="r-contact-item">${escapeHtml(resumeData.email)}</div>` : ''}
                ${resumeData.phone ? `<div class="r-contact-item">${escapeHtml(resumeData.phone)}</div>` : ''}
                ${resumeData.location ? `<div class="r-contact-item">${escapeHtml(resumeData.location)}</div>` : ''}
            </div>
            
            ${skillsList.length > 0 ? `
            <div class="r-sidebar-section">
                <div class="r-sidebar-title">Skills</div>
                <div>
                    ${skillsList.map(skill => `<span class="r-skill-tag">${escapeHtml(skill)}</span>`).join('')}
                </div>
            </div>
            ` : ''}
        </div>
        
        <div class="r-main">
            ${resumeData.summary ? `
            <div class="r-section">
                <div class="r-section-title">Profile</div>
                <div class="r-summary">${escapeHtml(resumeData.summary)}</div>
            </div>
            ` : ''}
            
            ${resumeData.experience && resumeData.experience.length > 0 && resumeData.experience[0].title ? `
            <div class="r-section">
                <div class="r-section-title">Experience</div>
                ${resumeData.experience.map(exp => exp.title ? `
                    <div class="r-experience-item">
                        <div class="r-job-title">${escapeHtml(exp.title)}</div>
                        <div class="r-company-school">${escapeHtml(exp.company)}</div>
                        <div class="r-date">${escapeHtml(exp.date)}</div>
                        <div class="r-job-desc">${escapeHtml(exp.description)}</div>
                    </div>
                ` : '').join('')}
            </div>
            ` : ''}
            
            ${resumeData.education && resumeData.education.length > 0 && resumeData.education[0].degree ? `
            <div class="r-section">
                <div class="r-section-title">Education</div>
                ${resumeData.education.map(edu => edu.degree ? `
                    <div class="r-education-item">
                        <div class="r-degree">${escapeHtml(edu.degree)}</div>
                        <div class="r-company-school">${escapeHtml(edu.school)}</div>
                        <div class="r-date">${escapeHtml(edu.date)}</div>
                    </div>
                ` : '').join('')}
            </div>
            ` : ''}
        </div>
    `;
}

// Minimal Template Renderer
function renderMinimalTemplate() {
    const skillsList = resumeData.skills ? resumeData.skills.split(',').map(s => s.trim()).filter(s => s) : [];
    
    return `
        <div class="r-header">
            <div class="r-name">${escapeHtml(resumeData.fullName || 'Your Name')}</div>
            <div class="r-title">${escapeHtml(resumeData.jobTitle || 'Job Title')}</div>
            <div class="r-contact">
                ${resumeData.email ? `<span>${escapeHtml(resumeData.email)}</span>` : ''}
                ${resumeData.phone ? `<span>${escapeHtml(resumeData.phone)}</span>` : ''}
                ${resumeData.location ? `<span>${escapeHtml(resumeData.location)}</span>` : ''}
            </div>
        </div>
        
        ${resumeData.summary ? `
        <div class="r-section">
            <div class="r-section-title">About</div>
            <div class="r-summary">${escapeHtml(resumeData.summary)}</div>
        </div>
        ` : ''}
        
        ${resumeData.experience && resumeData.experience.length > 0 && resumeData.experience[0].title ? `
        <div class="r-section">
            <div class="r-section-title">Experience</div>
            ${resumeData.experience.map(exp => exp.title ? `
                <div class="r-experience-item">
                    <div class="r-job-header">
                        <div>
                            <div class="r-job-title">${escapeHtml(exp.title)}</div>
                            <div class="r-company">${escapeHtml(exp.company)}</div>
                        </div>
                        <div class="r-date">${escapeHtml(exp.date)}</div>
                    </div>
                    <div class="r-job-desc">${escapeHtml(exp.description)}</div>
                </div>
            ` : '').join('')}
        </div>
        ` : ''}
        
        ${resumeData.education && resumeData.education.length > 0 && resumeData.education[0].degree ? `
        <div class="r-section">
            <div class="r-section-title">Education</div>
            ${resumeData.education.map(edu => edu.degree ? `
                <div class="r-education-item">
                    <div class="r-edu-header">
                        <div>
                            <div class="r-degree">${escapeHtml(edu.degree)}</div>
                            <div class="r-school">${escapeHtml(edu.school)}</div>
                        </div>
                        <div class="r-date">${escapeHtml(edu.date)}</div>
                    </div>
                </div>
            ` : '').join('')}
        </div>
        ` : ''}
        
        ${skillsList.length > 0 ? `
        <div class="r-section">
            <div class="r-section-title">Skills</div>
            <div class="r-skills">
                ${skillsList.map(skill => `<span class="r-skill-item">${escapeHtml(skill)}</span>`).join('<span class="r-skill-item">•</span>')}
            </div>
        </div>
        ` : ''}
    `;
}

// Escape HTML to prevent XSS
function escapeHtml(text) {
    if (!text) return '';
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// Download PDF
async function downloadPDF() {
    // First save to backend
    await saveToBackend();
    showToast();
}

// ==================== API FUNCTIONS ====================

// Load resume from backend
async function loadFromBackend() {
    try {
        // Try to get the most recent resume
        const response = await fetch(`${API_BASE_URL}/resumes`);
        if (!response.ok) throw new Error('Failed to fetch resumes');
        
        const resumes = await response.json();
        
        if (resumes.length > 0) {
            // Use the most recent resume
            const latestResume = resumes[resumes.length - 1];
            currentResumeId = latestResume.id;
            
            // Update state
            if (latestResume.template) currentTemplate = latestResume.template;
            if (latestResume.color) currentColor = latestResume.color;
            if (latestResume.fullName) {
                resumeData = {
                    fullName: latestResume.fullName || '',
                    jobTitle: latestResume.jobTitle || '',
                    email: latestResume.email || '',
                    phone: latestResume.phone || '',
                    location: latestResume.location || '',
                    summary: latestResume.summary || '',
                    experience: latestResume.experience || [],
                    education: latestResume.education || [],
                    skills: latestResume.skills || ''
                };
                populateForm();
            }
            console.log('Loaded resume from backend:', currentResumeId);
        } else {
            // No resumes on backend, load from localStorage
            loadFromLocalStorage();
        }
    } catch (error) {
        console.error('Error loading from backend:', error);
        loadFromLocalStorage();
    }
}

// Save resume to backend
async function saveToBackend() {
    try {
        const payload = {
            ...resumeData,
            template: currentTemplate,
            color: currentColor
        };
        
        let response;
        if (currentResumeId) {
            // Update existing resume
            response = await fetch(`${API_BASE_URL}/resumes/${currentResumeId}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload)
            });
        } else {
            // Create new resume
            response = await fetch(`${API_BASE_URL}/resumes`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload)
            });
        }
        
        if (!response.ok) throw new Error('Failed to save resume');
        
        const data = await response.json();
        currentResumeId = data.id;
        console.log('Saved resume to backend:', currentResumeId);
        showSaveStatus('Saved to cloud');
        return data;
    } catch (error) {
        console.error('Error saving to backend:', error);
        showSaveStatus('Saved locally (offline)');
        saveToLocalStorage();
        throw error;
    }
}

// Save template preference to backend
async function saveTemplateToBackend() {
    try {
        const response = await fetch(`${API_BASE_URL}/resumes/${currentResumeId}/template`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ template: currentTemplate, color: currentColor })
        });
        
        if (!response.ok) throw new Error('Failed to save template');
        console.log('Saved template preference to backend');
    } catch (error) {
        console.error('Error saving template:', error);
    }
}

// Show save status
function showSaveStatus(message) {
    let statusEl = document.getElementById('save-status');
    if (!statusEl) {
        statusEl = document.createElement('div');
        statusEl.id = 'save-status';
        document.querySelector('.preview-panel').prepend(statusEl);
    }
    statusEl.textContent = message;
    statusEl.style.cssText = `
        text-align: center;
        font-size: 12px;
        color: #666;
        margin-bottom: 10px;
        padding: 4px 8px;
        background: #f3f4f6;
        border-radius: 4px;
    `;
    
    setTimeout(() => {
        statusEl.style.display = 'none';
    }, 2000);
}

// Auto-save to backend (debounced)
let saveTimeout;
function debouncedSaveToBackend() {
    clearTimeout(saveTimeout);
    saveTimeout = setTimeout(() => {
        saveToBackend();
    }, 1000); // Save 1 second after last change
}

// Show toast notification
function showToast() {
    const toast = document.getElementById('toast');
    toast.classList.add('show');
    setTimeout(() => {
        toast.classList.remove('show');
    }, 3000);
}

// Save to localStorage
function saveToLocalStorage() {
    const data = {
        template: currentTemplate,
        color: currentColor,
        resumeData: resumeData
    };
    localStorage.setItem('resumeBuilderData', JSON.stringify(data));
}

// Load from localStorage
function loadFromLocalStorage() {
    const saved = localStorage.getItem('resumeBuilderData');
    if (saved) {
        try {
            const data = JSON.parse(saved);
            currentTemplate = data.template || 'classic';
            currentColor = data.color || 'teal';
            if (data.resumeData) {
                resumeData = data.resumeData;
                populateForm();
            }
        } catch (e) {
            console.error('Error loading from localStorage:', e);
        }
    }
}

// Populate form with loaded data
function populateForm() {
    document.getElementById('fullName').value = resumeData.fullName || '';
    document.getElementById('jobTitle').value = resumeData.jobTitle || '';
    document.getElementById('email').value = resumeData.email || '';
    document.getElementById('phone').value = resumeData.phone || '';
    document.getElementById('location').value = resumeData.location || '';
    document.getElementById('summary').value = resumeData.summary || '';
    document.getElementById('skills').value = resumeData.skills || '';
    
    // Populate experience
    const expContainer = document.getElementById('experience-container');
    expContainer.innerHTML = '';
    if (resumeData.experience && resumeData.experience.length > 0) {
        resumeData.experience.forEach((exp, index) => {
            const item = document.createElement('div');
            item.className = 'experience-item';
            item.innerHTML = `
                <input type="text" class="exp-title" placeholder="Job Title" value="${escapeHtml(exp.title || '')}">
                <input type="text" class="exp-company" placeholder="Company" value="${escapeHtml(exp.company || '')}">
                <input type="text" class="exp-date" placeholder="Date Range" value="${escapeHtml(exp.date || '')}">
                <textarea class="exp-desc" rows="3" placeholder="Job description...">${escapeHtml(exp.description || '')}</textarea>
                ${index > 0 ? '<button type="button" class="btn-remove" onclick="removeExperience(this)">Remove</button>' : ''}
            `;
            expContainer.appendChild(item);
        });
    } else {
        addExperience();
    }
    
    // Populate education
    const eduContainer = document.getElementById('education-container');
    eduContainer.innerHTML = '';
    if (resumeData.education && resumeData.education.length > 0) {
        resumeData.education.forEach((edu, index) => {
            const item = document.createElement('div');
            item.className = 'education-item';
            item.innerHTML = `
                <input type="text" class="edu-degree" placeholder="Degree" value="${escapeHtml(edu.degree || '')}">
                <input type="text" class="edu-school" placeholder="School" value="${escapeHtml(edu.school || '')}">
                <input type="text" class="edu-date" placeholder="Graduation Year" value="${escapeHtml(edu.date || '')}">
                ${index > 0 ? '<button type="button" class="btn-remove" onclick="removeEducation(this)">Remove</button>' : ''}
            `;
            eduContainer.appendChild(item);
        });
    } else {
        addEducation();
    }
}

// Update UI based on current state
function updateUI() {
    // Set template
    document.querySelectorAll('.template-card').forEach(card => {
        card.classList.remove('active');
    });
    document.querySelector(`[data-template="${currentTemplate}"]`).classList.add('active');
    
    const preview = document.getElementById('resume-preview');
    preview.className = `resume-preview template-${currentTemplate}`;
    
    // Set color
    document.querySelectorAll('.color-circle').forEach(circle => {
        circle.classList.remove('active');
    });
    document.querySelector(`[data-color="${currentColor}"]`).classList.add('active');
    document.documentElement.setAttribute('data-color-theme', currentColor);
}

// Create new resume
async function createNewResume() {
    // Reset to default data
    resumeData = { ...defaultData };
    currentResumeId = null;
    currentTemplate = 'classic';
    currentColor = 'teal';
    
    // Reset form
    populateForm();
    
    // Reset UI
    updateUI();
    renderResume();
    
    // Clear localStorage for fresh start
    localStorage.removeItem('resumeBuilderData');
    
    showToast('New resume created');
}

// Initialize on load
document.addEventListener('DOMContentLoaded', init);
