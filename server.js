// server.js
const express = require('express');
const cors = require('cors');
const { GoogleGenerativeAI } = require('@google/generative-ai');
require('dotenv').config();

const app = express();
const port = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());

// Initialize Google Generative AI
const genAI = new GoogleGenerativeAI(process.env.GOOGLE_API_KEY);

// Brainstorm endpoint
app.post('/api/brainstorm', async (req, res) => {
  try {
    const { prompt } = req.body;
    
    if (!prompt) {
      return res.status(400).json({ error: 'Prompt is required' });
    }

    // For demonstration, we'll use a simple prompt
    // In a real application, you would craft a more sophisticated prompt
    const fullPrompt = `Generate 3 creative ideas based on the following: ${prompt}. 
    Each idea should include a title and a description. 
    Format the response as JSON: {ideas: [{id: 1, title: "Idea title", description: "Idea description"}]}`;

    const model = genAI.getGenerativeModel({ model: "gemini-pro" });
    const result = await model.generateContent(fullPrompt);
    const response = await result.response;
    const text = response.text();
    
    // Extract JSON from the response
    const jsonMatch = text.match(/\{[\s\S]*\}/);
    if (jsonMatch) {
      const ideasData = JSON.parse(jsonMatch[0]);
      return res.json(ideasData.ideas);
    } else {
      // Fallback if JSON parsing fails
      const ideas = text.split('\n').filter(line => line.trim().length > 0);
      const formattedIdeas = ideas.map((idea, index) => ({
        id: Date.now() + index,
        title: idea.substring(0, 50) + '...',
        description: idea
      }));
      return res.json(formattedIdeas);
    }
  } catch (error) {
    console.error('Error generating ideas:', error);
    res.status(500).json({ error: 'Failed to generate ideas' });
  }
});

// Google OAuth endpoints (simplified)
app.get('/auth/google', (req, res) => {
  // Redirect to Google OAuth page
  const authUrl = `https://accounts.google.com/o/oauth2/v2/auth?client_id=${process.env.GOOGLE_CLIENT_ID}&redirect_uri=${process.env.GOOGLE_REDIRECT_URI}&response_type=code&scope=profile email https://www.googleapis.com/auth/drive.readonly https://www.googleapis.com/auth/calendar.events https://www.googleapis.com/auth/gmail.readonly`;
  res.redirect(authUrl);
});

app.get('/auth/google/callback', async (req, res) => {
  // Handle Google OAuth callback
  const { code } = req.query;
  
  try {
    // Exchange code for tokens
    // Save tokens to database or session
    // Redirect to frontend with success message
    res.redirect(`${process.env.FRONTEND_URL}?auth=success`);
  } catch (error) {
    console.error('OAuth error:', error);
    res.redirect(`${process.env.FRONTEND_URL}?auth=error`);
  }
});

// Save idea endpoint
app.post('/api/ideas/save', (req, res) => {
  // In a real app, this would save to a database
  const { idea } = req.body;
  // Save logic here
  res.json({ success: true, message: 'Idea saved successfully' });
});

app.listen(port, () => {
  console.log(`Server running on port ${port}`);
});