const fastify = require('fastify')({ logger: true });
const cors = require('@fastify/cors');
const multipart = require('@fastify/multipart');
const dotenv = require('dotenv');
const axios = require('axios');
const path = require('path');
const fs = require('fs');
const pdf = require('pdf-parse');

dotenv.config();

fastify.register(cors, {
    origin: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE'],
    allowedHeaders: ['Content-Type', 'Authorization'],
    credentials: true
});
fastify.register(multipart, {
    limits: {
        fileSize: 10 * 1024 * 1024,
    }
});

const { scoreJob, runAssistant } = require('./aiService');

let userData = {
    resumeText: '',
    applications: []
};

fastify.get('/', async (request, reply) => {
    return {
        message: 'AI Job Tracker Backend is running!',
        api_status: 'ok',
        endpoints: ['/api/health', '/api/jobs', '/api/resume', '/api/applications', '/api/chat']
    };
});

fastify.get('/api/health', async (request, reply) => {
    return { status: 'ok' };
});

fastify.post('/api/resume', async (request, reply) => {
    const data = await request.file();
    if (!data) {
        return reply.code(400).send({ error: 'No file uploaded' });
    }

    const buffer = await data.toBuffer();
    let text = '';

    if (data.mimetype === 'application/pdf') {
        const pdfData = await pdf(buffer);
        text = pdfData.text;
    } else {
        text = buffer.toString();
    }

    userData.resumeText = text;
    return { message: 'Resume uploaded and processed successfully', textLength: text.length };
});

fastify.get('/api/jobs', async (request, reply) => {
    const { role, location } = request.query;

    const APP_ID = process.env.ADZUNA_APP_ID;
    const APP_KEY = process.env.ADZUNA_APP_KEY;

    if (!APP_ID || !APP_KEY) {
        return reply.code(500).send({ error: 'Adzuna API credentials missing' });
    }

    try {
        const url = `https://api.adzuna.com/v1/api/jobs/gb/search/1`;
        const response = await axios.get(url, {
            params: {
                app_id: APP_ID,
                app_key: APP_KEY,
                results_per_page: 20,
                what: role || 'developer',
                where: location,
            }
        });

        const jobPromises = response.data.results.map(async (job) => {
            const aiResult = await scoreJob(job.description, userData.resumeText);
            return {
                id: job.id,
                title: job.title,
                company: job.company.display_name,
                location: job.location.display_name,
                description: job.description,
                type: job.contract_type === 'full_time' ? 'Full-time' : (job.contract_type || 'Full-time'),
                created: job.created,
                redirect_url: job.redirect_url,
                matchScore: aiResult.score,
                explanation: aiResult.explanation
            };
        });

        const jobs = await Promise.all(jobPromises);
        return jobs;
    } catch (error) {
        fastify.log.error(error);
        return reply.code(500).send({ error: 'Failed to fetch jobs' });
    }
});

fastify.post('/api/applications', async (request, reply) => {
    const { jobTitle, company, status, timestamp } = request.body;
    const application = {
        id: Date.now(),
        jobTitle,
        company,
        status: status || 'Applied',
        timestamp: timestamp || new Date().toISOString(),
        timeline: [{ status: 'Applied', date: new Date().toISOString() }]
    };
    userData.applications.push(application);
    return application;
});

fastify.get('/api/applications', async (request, reply) => {
    return userData.applications;
});

fastify.post('/api/chat', async (request, reply) => {
    const { message, filters } = request.body;
    try {
        const response = await runAssistant(message, filters || {});
        return response;
    } catch (error) {
        fastify.log.error(error);
        return reply.code(500).send({ error: 'AI Assistant internal error' });
    }
});

fastify.put('/api/applications/:id', async (request, reply) => {
    const { id } = request.params;
    const { status } = request.body;

    const appIndex = userData.applications.findIndex(a => a.id == id);
    if (appIndex === -1) return reply.code(404).send({ error: 'Application not found' });

    userData.applications[appIndex].status = status;
    userData.applications[appIndex].timeline.push({
        status,
        date: new Date().toISOString()
    });

    return { message: 'Status updated successfully', application: userData.applications[appIndex] };
});


const start = async () => {
    try {
        await fastify.listen({ port: process.env.PORT || 5000, host: '0.0.0.0' });
        console.log(`Server is running on http://localhost:${process.env.PORT || 5000}`);
    } catch (err) {
        fastify.log.error(err);
        process.exit(1);
    }
};

start();
