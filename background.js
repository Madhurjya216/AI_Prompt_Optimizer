// background.js
const API_KEY = "API_KEY_HERE";

chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
    if (request.type === 'OPTIMIZE_PROMPT') {
        optimizeWithAI(request.text)
            .then(newText => sendResponse({ newText }))
            .catch(err => sendResponse({ error: err.message }));
        return true; 
    }
});

async function optimizeWithAI(userText) {
    // We use the v1beta endpoint which is most stable for free keys
    const API_URL = `https://generativelanguage.googleapis.com/v1beta/models/gemini-3-flash-preview:generateContent?key=${API_KEY}`;
    
    const payload = {
        contents: [{
            parts: [{
                text: "You are a prompt expert. Rewrite this prompt to be better, more detailed, and clear. Return ONLY the improved text: " + userText
            }]
        }]
    };

    const response = await fetch(API_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
    });

    const data = await response.json();

    if (data.error) {
        console.error("Google API Error Details:", data.error);
        throw new Error(data.error.message);
    }

    // This is the specific path to get the text out of Gemini's response
    return data.candidates[0].content.parts[0].text.trim();
}