const express = require('express');
const cors = require('cors');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());

// In-memory storage for resumes (replace with database in production)
let resumes = {};

// Routes

// Health check
app.get('/api/health', (req, res) => {
    res.json({ status: 'OK', message: 'Resume Builder API is running' });
});

// Get all resumes
app.get('/api/resumes', (req, res) => {
    res.json(Object.values(resumes));
});

// Get a specific resume by ID
app.get('/api/resumes/:id', (req, res) => {
    const resume = resumes[req.params.id];
    if (!resume) {
        return res.status(404).json({ error: 'Resume not found' });
    }
    res.json(resume);
});

// Create a new resume
app.post('/api/resumes', (req, res) => {
    const id = Date.now().toString();
    const newResume = {
        id,
        ...req.body,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
    };
    resumes[id] = newResume;
    res.status(201).json(newResume);
});

// Update a resume
app.put('/api/resumes/:id', (req, res) => {
    const resume = resumes[req.params.id];
    if (!resume) {
        return res.status(404).json({ error: 'Resume not found' });
    }
    resumes[req.params.id] = {
        ...resume,
        ...req.body,
        id: req.params.id,
        updatedAt: new Date().toISOString()
    };
    res.json(resumes[req.params.id]);
});

// Delete a resume
app.delete('/api/resumes/:id', (req, res) => {
    const resume = resumes[req.params.id];
    if (!resume) {
        return res.status(404).json({ error: 'Resume not found' });
    }
    delete resumes[req.params.id];
    res.json({ message: 'Resume deleted successfully' });
});

// Save template preference
app.post('/api/resumes/:id/template', (req, res) => {
    const { template, color } = req.body;
    const resume = resumes[req.params.id];
    if (!resume) {
        return res.status(404).json({ error: 'Resume not found' });
    }
    resume.template = template;
    resume.color = color;
    resume.updatedAt = new Date().toISOString();
    res.json(resume);
});

// Start server
app.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
});
