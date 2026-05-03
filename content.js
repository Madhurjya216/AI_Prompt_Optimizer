function injectOptimizeButton() {
    if (document.getElementById('ai-prompt-optimizer-btn')) return;

    // A "Universal" selector for 2026 AI interfaces
    const chatInput = document.querySelector('[contenteditable="true"]') || 
                      document.querySelector('textarea') || 
                      document.querySelector('#prompt-textarea');
    
    if (chatInput) {
        // Find the outer-most container so the button sits on top of the whole UI block
        let insertionPoint = chatInput.closest('fieldset') || 
                             chatInput.closest('form') || 
                             chatInput.closest('.relative') || // Common in Tailwind-based UIs like Perplexity
                             chatInput.parentElement;

        const btn = document.createElement('button');
        btn.id = 'ai-prompt-optimizer-btn';
        btn.innerHTML = '✨ Optimize Prompt';
        btn.className = 'my-custom-btn';
        
        insertionPoint.insertAdjacentElement('beforebegin', btn);

        btn.addEventListener('click', async (e) => {
            e.preventDefault();
            e.stopPropagation();
            
            // Perplexity/Claude specific: text is usually inside a prosemirror-content div
            const originalText = chatInput.innerText || chatInput.value;
            
            if (!originalText || originalText.trim().length < 2) {
                return alert("Type your prompt first!");
            }

            btn.innerHTML = '<span>⏳ Optimizing...</span>';
            btn.disabled = true;

            chrome.runtime.sendMessage({ type: 'OPTIMIZE_PROMPT', text: originalText.trim() }, (response) => {
                btn.innerHTML = '✨ Optimize Prompt';
                btn.disabled = false;

                if (response && response.newText) {
                    if (chatInput.tagName === 'TEXTAREA') {
                        chatInput.value = response.newText;
                    } else {
                        chatInput.innerText = response.newText;
                    }
                    
                    // Crucial: Fire multiple events to trick the site's 'Send' button into enabling
                    const events = ['input', 'change', 'keyup', 'keydown'];
                    events.forEach(evt => {
                        chatInput.dispatchEvent(new Event(evt, { bubbles: true }));
                    });
                }
            });
        });
    }
}
setInterval(injectOptimizeButton, 2000);