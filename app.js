// app.js - The Dynamic Engine

document.addEventListener("DOMContentLoaded", () => {
    initApp();
});

function initApp() {
    renderMainTabs();
    renderAllModules();
    
    // Set the first module as active by default
    if(reviewerData.length > 0) {
        openModule(reviewerData[0].id);
    }
}

function renderMainTabs() {
    const container = document.getElementById('main-tabs-container');
    reviewerData.forEach(mod => {
        const btn = document.createElement('button');
        btn.className = 'tab-link';
        btn.id = `tab-btn-${mod.id}`;
        btn.innerText = mod.title;
        btn.onclick = () => openModule(mod.id);
        container.appendChild(btn);
    });
}

function renderAllModules() {
    const appContainer = document.getElementById('app-container');
    
    reviewerData.forEach(mod => {
        // Create Module Wrapper
        const section = document.createElement('section');
        section.id = mod.id;
        section.className = 'module-content';
        
        // Create Sub-tabs
        section.innerHTML = `
            <nav class="sub-tabs">
                <button class="sub-tab-link active" onclick="openSection('${mod.id}', 'proper')">Reviewer Proper</button>
                <button class="sub-tab-link" onclick="openSection('${mod.id}', 'glossary')">Glossary</button>
                <button class="sub-tab-link" onclick="openSection('${mod.id}', 'flashcards')">Flashcards</button>
                <button class="sub-tab-link" onclick="openSection('${mod.id}', 'quiz')">Assessment</button>
            </nav>
        `;

        // Render Proper
        const properDiv = document.createElement('div');
        properDiv.id = `${mod.id}-proper`;
        properDiv.className = 'section-content active';
        properDiv.innerHTML = mod.proper;
        section.appendChild(properDiv);

        // Render Glossary
        const glossaryDiv = document.createElement('div');
        glossaryDiv.id = `${mod.id}-glossary`;
        glossaryDiv.className = 'section-content';
        let glossaryHTML = '<h2>Glossary</h2><dl class="glossary-list">';
        mod.glossary.forEach(g => {
            glossaryHTML += `<dt>${g.term}</dt><dd>${g.def}</dd>`;
        });
        glossaryHTML += '</dl>';
        glossaryDiv.innerHTML = glossaryHTML;
        section.appendChild(glossaryDiv);

        // Render Flashcards
        const flashcardsDiv = document.createElement('div');
        flashcardsDiv.id = `${mod.id}-flashcards`;
        flashcardsDiv.className = 'section-content';
        let fcHTML = '<h2>Flashcards</h2><div class="flashcard-container">';
        mod.flashcards.forEach(fc => {
            fcHTML += `
                <div class="flashcard" onclick="this.classList.toggle('flipped')">
                    <div class="card-front">${fc.front}</div>
                    <div class="card-back">${fc.back}</div>
                </div>`;
        });
        fcHTML += '</div>';
        flashcardsDiv.innerHTML = fcHTML;
        section.appendChild(flashcardsDiv);

        // Render Quiz
        const quizDiv = document.createElement('div');
        quizDiv.id = `${mod.id}-quiz`;
        quizDiv.className = 'section-content';
        let quizHTML = `<h2>Real-Time Assessment</h2><form id="form-${mod.id}">`;
        mod.quiz.forEach((q, index) => {
            quizHTML += `<div class="question"><p>${index + 1}. ${q.question}</p>`;
            for (const [key, value] of Object.entries(q.options)) {
                quizHTML += `<label><input type="radio" name="q${index}" value="${key}"> ${value}</label>`;
            }
            quizHTML += `</div>`;
        });
        quizHTML += `<button type="button" class="btn-submit" onclick="evaluateQuiz('${mod.id}')">Submit Answers</button>
                     <div class="quiz-result" id="result-${mod.id}"></div></form>`;
        quizDiv.innerHTML = quizHTML;
        section.appendChild(quizDiv);

        appContainer.appendChild(section);
    });
}

// --- Interaction Logic ---

function openModule(moduleId) {
    document.querySelectorAll('.module-content').forEach(el => el.classList.remove('active'));
    document.querySelectorAll('.tab-link').forEach(el => el.classList.remove('active'));
    
    document.getElementById(moduleId).classList.add('active');
    document.getElementById(`tab-btn-${moduleId}`).classList.add('active');
    
    // Reset to "Reviewer Proper" sub-tab when switching modules
    openSection(moduleId, 'proper');
}

function openSection(moduleId, sectionType) {
    const moduleEl = document.getElementById(moduleId);
    moduleEl.querySelectorAll('.section-content').forEach(el => el.classList.remove('active'));
    moduleEl.querySelectorAll('.sub-tab-link').forEach(el => el.classList.remove('active'));
    
    document.getElementById(`${moduleId}-${sectionType}`).classList.add('active');
    
    // Find the button that was clicked to make it active
    const buttons = moduleEl.querySelectorAll('.sub-tab-link');
    if(sectionType === 'proper') buttons[0].classList.add('active');
    if(sectionType === 'glossary') buttons[1].classList.add('active');
    if(sectionType === 'flashcards') buttons[2].classList.add('active');
    if(sectionType === 'quiz') buttons[3].classList.add('active');
}

function evaluateQuiz(moduleId) {
    const modData = reviewerData.find(m => m.id === moduleId);
    const form = document.getElementById(`form-${moduleId}`);
    const resultDiv = document.getElementById(`result-${moduleId}`);
    
    let score = 0;
    let total = modData.quiz.length;

    // Remove any previous feedback messages and style resets
    form.querySelectorAll('.feedback-text').forEach(el => el.remove());
    form.querySelectorAll('label').forEach(label => {
        label.style.color = "";
        label.style.fontWeight = "normal";
    });

    // Loop through each question block to calculate scores and display visual logs
    modData.quiz.forEach((q, index) => {
        const questionBlocks = form.querySelectorAll('.question');
        const questionBlock = questionBlocks[index];
        const selected = form.querySelector(`input[name="q${index}"]:checked`);
        
        const feedbackSpan = document.createElement('span');
        feedbackSpan.className = 'feedback-text';
        feedbackSpan.style.display = 'block';
        feedbackSpan.style.marginTop = '10px';
        feedbackSpan.style.padding = '8px 12px';
        feedbackSpan.style.borderRadius = '4px';
        feedbackSpan.style.fontWeight = 'bold';
        feedbackSpan.style.fontSize = '0.95em';

        // Find the label matching the mathematically correct option and format it Green
        const correctRadio = questionBlock.querySelector(`input[value="${q.answer}"]`);
        if (correctRadio) {
            const correctLabel = correctRadio.parentElement;
            correctLabel.style.color = '#10b981';
            correctLabel.style.fontWeight = 'bold';
        }

        // Process answer selection matrices
        if (selected) {
            if (selected.value === q.answer) {
                score++;
                feedbackSpan.innerHTML = '✅ Correct!';
                feedbackSpan.style.backgroundColor = 'rgba(16, 185, 129, 0.1)';
                feedbackSpan.style.color = '#10b981';
                feedbackSpan.style.border = '1px solid rgba(16, 185, 129, 0.3)';
            } else {
                // Highlight user's wrong answer label in Red
                const wrongLabel = selected.parentElement;
                wrongLabel.style.color = '#ef4444';
                wrongLabel.style.fontWeight = 'bold';
                
                const correctLetter = q.answer.toUpperCase();
                const correctText = q.options[q.answer];
                feedbackSpan.innerHTML = `❌ Incorrect! (Correct Answer is <strong>${correctLetter}: ${correctText}</strong>)`;
                feedbackSpan.style.backgroundColor = 'rgba(239, 68, 68, 0.1)';
                feedbackSpan.style.color = '#ef4444';
                feedbackSpan.style.border = '1px solid rgba(239, 68, 68, 0.3)';
            }
        } else {
            // Address any unanswered queries
            const correctLetter = q.answer.toUpperCase();
            const correctText = q.options[q.answer];
            feedbackSpan.innerHTML = `⚠️ Unanswered! (Correct Answer is <strong>${correctLetter}: ${correctText}</strong>)`;
            feedbackSpan.style.backgroundColor = 'rgba(245, 158, 11, 0.1)';
            feedbackSpan.style.color = '#f59e0b';
            feedbackSpan.style.border = '1px solid rgba(245, 158, 11, 0.3)';
        }

        questionBlock.appendChild(feedbackSpan);
    });

    // Render summary feedback card layout block
    const percentage = (score / total) * 100;
    if (percentage === 100) {
        resultDiv.innerHTML = `
            <div style="background: rgba(16, 185, 129, 0.15); border: 2px solid #10b981; padding: 20px; border-radius: 8px; margin-top: 20px; text-align: center;">
                <h3 style="color: #10b981; margin: 0 0 5px 0; font-size: 1.4em;">🎉 Perfect Score!</h3>
                <p style="color: #fff; margin: 0; font-size: 1.1em;">You scored <strong>${score}/${total}</strong> (${percentage}%). Mastery achieved!</p>
            </div>`;
    } else {
        resultDiv.innerHTML = `
            <div style="background: rgba(37, 99, 235, 0.15); border: 2px solid #2563eb; padding: 20px; border-radius: 8px; margin-top: 20px; text-align: center;">
                <h3 style="color: #3b82f6; margin: 0 0 5px 0; font-size: 1.4em;">Review Complete</h3>
                <p style="color: #fff; margin: 0; font-size: 1.1em;">You scored <strong>${score}/${total}</strong> (${percentage.toFixed(1)}%). Check out the highlights above to fix your mistakes!</p>
            </div>`;
    }
    
    // Programmatic auto-scroll focus execution adjustment
    resultDiv.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}