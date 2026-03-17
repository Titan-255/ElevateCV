// Global State
let resumeData = {
    personal: { name: '', email: '', phone: '', location: '', summary: '' },
    education: [],
    skills: '',
    projects: [],
    experience: [],
    certifications: []
};
let sectionOrder = ['personal', 'education', 'skills', 'projects', 'experience', 'certifications'];

let currentScore = 0;
let unlockedBadges = {
    personal: false,
    education: false,
    skills: false,
    projects: false,
    experience: false
};

const templates = {
    modern: 'template-modern',
    corporate: 'template-corporate',
    creative: 'template-creative'
};

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    // Theme setup
    const themeBtn = document.getElementById('themeToggleBuilder');
    if(themeBtn) {
        themeBtn.addEventListener('click', () => {
            document.body.classList.toggle('dark-mode');
            themeBtn.querySelector('i').classList.toggle('fa-sun');
            themeBtn.querySelector('i').classList.toggle('fa-moon');
        });
    }

    // Template Selector
    document.getElementById('templateSelector').addEventListener('change', (e) => {
        const doc = document.getElementById('resumeDocument');
        doc.className = `resume-document ${e.target.value}`;
        updateResume();
    });

    // Make sections sortable
    const el = document.getElementById('sectionsList');
    if (el) {
        new Sortable(el, {
            animation: 150,
            handle: '.fa-grip-vertical',
            onEnd: function () {
                updateSectionOrder();
                updateResume();
            }
        });
    }

    // Load Resume (if saved)
    fetch('/api/load_resume').then(res => res.json()).then(data => {
        if (data.status === 'success' && data.data) {
            resumeData = data.data;
            populateForms();
            updateResume();
        }
    }).catch(e => console.error(e));

    // Autosave every 10 seconds
    setInterval(() => {
        saveResume(true);
    }, 10000);

    // Initial render
    updateResume();
    
    // PDF Export
    document.getElementById('exportPdfBtn').addEventListener('click', exportPDF);
    document.getElementById('saveBtn').addEventListener('click', () => saveResume(false));
});

// Dynamic Field Management
let idCounter = 0;
function _generateId() { return 'item_' + (++idCounter); }

function addEducation() {
    const id = _generateId();
    const html = `
        <div class="form-group" id="${id}" style="padding:10px; border:1px dashed #ccc; margin-bottom:10px; border-radius:5px;">
            <input type="text" class="form-control mb-1" placeholder="Institution" oninput="updateItem('education', '${id}', 'institution', this.value)" style="margin-bottom:5px;">
            <input type="text" class="form-control mb-1" placeholder="Degree" oninput="updateItem('education', '${id}', 'degree', this.value)" style="margin-bottom:5px;">
            <input type="text" class="form-control mb-1" placeholder="Year" oninput="updateItem('education', '${id}', 'year', this.value)" style="margin-bottom:5px;">
            <button class="remove-btn mt-1" onclick="removeItem('education', '${id}')"><i class="fa-solid fa-trash"></i> Remove</button>
        </div>
    `;
    document.getElementById('edu-container').insertAdjacentHTML('beforeend', html);
    resumeData.education.push({ id, institution: '', degree: '', year: '' });
    updateResume();
}

function addProject() {
    const id = _generateId();
    const html = `
        <div class="form-group" id="${id}" style="padding:10px; border:1px dashed #ccc; margin-bottom:10px; border-radius:5px;">
            <input type="text" class="form-control mb-1" placeholder="Project Title" oninput="updateItem('projects', '${id}', 'title', this.value)" style="margin-bottom:5px;">
            <input type="text" class="form-control mb-1" placeholder="Link" oninput="updateItem('projects', '${id}', 'link', this.value)" style="margin-bottom:5px;">
            <textarea class="form-control mb-1" placeholder="Description" oninput="updateItem('projects', '${id}', 'desc', this.value)" style="margin-bottom:5px;"></textarea>
            <button class="remove-btn mt-1" onclick="removeItem('projects', '${id}')"><i class="fa-solid fa-trash"></i> Remove</button>
        </div>
    `;
    document.getElementById('proj-container').insertAdjacentHTML('beforeend', html);
    resumeData.projects.push({ id, title: '', link: '', desc: '' });
    updateResume();
}

function addExperience() {
    const id = _generateId();
    const html = `
        <div class="form-group" id="${id}" style="padding:10px; border:1px dashed #ccc; margin-bottom:10px; border-radius:5px;">
            <input type="text" class="form-control mb-1" placeholder="Company" oninput="updateItem('experience', '${id}', 'company', this.value)" style="margin-bottom:5px;">
            <input type="text" class="form-control mb-1" placeholder="Role" oninput="updateItem('experience', '${id}', 'role', this.value)" style="margin-bottom:5px;">
            <input type="text" class="form-control mb-1" placeholder="Duration" oninput="updateItem('experience', '${id}', 'duration', this.value)" style="margin-bottom:5px;">
            <textarea class="form-control mb-1" placeholder="Description" oninput="updateItem('experience', '${id}', 'desc', this.value)" style="margin-bottom:5px;"></textarea>
            <button class="remove-btn mt-1" onclick="removeItem('experience', '${id}')"><i class="fa-solid fa-trash"></i> Remove</button>
        </div>
    `;
    document.getElementById('exp-container').insertAdjacentHTML('beforeend', html);
    resumeData.experience.push({ id, company: '', role: '', duration: '', desc: '' });
    updateResume();
}

function addCertification() {
    const id = _generateId();
    const html = `
        <div class="form-group" id="${id}" style="padding:10px; border:1px dashed #ccc; margin-bottom:10px; border-radius:5px;">
            <input type="text" class="form-control mb-1" placeholder="Certification Title" oninput="updateItem('certifications', '${id}', 'title', this.value)" style="margin-bottom:5px;">
            <input type="text" class="form-control mb-1" placeholder="Issuer" oninput="updateItem('certifications', '${id}', 'issuer', this.value)" style="margin-bottom:5px;">
            <button class="remove-btn mt-1" onclick="removeItem('certifications', '${id}')"><i class="fa-solid fa-trash"></i> Remove</button>
        </div>
    `;
    document.getElementById('cert-container').insertAdjacentHTML('beforeend', html);
    resumeData.certifications.push({ id, title: '', issuer: '' });
    updateResume();
}

window.updateItem = function(section, id, field, value) {
    const item = resumeData[section].find(i => i.id === id);
    if(item) {
        item[field] = value;
        updateResume();
    }
}

window.removeItem = function(section, id) {
    document.getElementById(id).remove();
    resumeData[section] = resumeData[section].filter(i => i.id !== id);
    updateResume();
}

function populateForms() {
    // Basic population - for simplicity assumed new inputs if loaded
}

function updateSectionOrder() {
    const el = document.getElementById('sectionsList');
    const cards = el.querySelectorAll('.section-card');
    sectionOrder = [];
    cards.forEach(card => {
        sectionOrder.push(card.dataset.section);
    });
}

// Core Update Sequence
window.updateResume = function() {
    // 1. gather static form data
    resumeData.personal.name = document.getElementById('pi-name').value;
    resumeData.personal.email = document.getElementById('pi-email').value;
    resumeData.personal.phone = document.getElementById('pi-phone').value;
    resumeData.personal.location = document.getElementById('pi-location').value;
    resumeData.personal.summary = document.getElementById('pi-summary').value;
    resumeData.skills = document.getElementById('skills-input').value;

    // 2. render template
    renderResumeHTML();

    // 3. fetch score from API and handle gamification
    fetch('/api/resume_score', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(resumeData)
    })
    .then(r => r.json())
    .then(data => {
        if(data.status === 'success') {
            updateGamification(data.score, data.rating);
        }
    }).catch(e => console.error(e));
};

function renderResumeHTML() {
    const doc = document.getElementById('resumeDocument');
    let html = '';

    // Render in visual order matching sidebar
    sectionOrder.forEach(sec => {
        if(sec === 'personal') {
            const p = resumeData.personal;
            if(!p.name && !p.email) return;
            html += `<div class="doc-header">
                        <h1>${p.name || 'Your Name'}</h1>
                        <div class="contact-info">
                            ${p.email ? `<span><i class="fa-solid fa-envelope"></i> ${p.email}</span>` : ''}
                            ${p.phone ? `<span><i class="fa-solid fa-phone"></i> ${p.phone}</span>` : ''}
                            ${p.location ? `<span><i class="fa-solid fa-location-dot"></i> ${p.location}</span>` : ''}
                        </div>
                        ${p.summary ? `<p>${p.summary}</p>` : ''}
                     </div>`;
        }
        else if(sec === 'education' && resumeData.education.length > 0) {
            html += `<div class="doc-section"><h2>Education</h2>`;
            resumeData.education.forEach(e => {
                if(e.institution || e.degree) {
                    html += `<div>
                                <span class="item-title">${e.institution}</span>
                                <span class="item-date">${e.year}</span>
                                <div class="item-subtitle">${e.degree}</div>
                             </div>`;
                }
            });
            html += `</div>`;
        }
        else if(sec === 'skills' && resumeData.skills.trim()) {
            html += `<div class="doc-section">
                        <h2>Skills</h2>
                        <p>${resumeData.skills}</p>
                     </div>`;
        }
        else if(sec === 'projects' && resumeData.projects.length > 0) {
            html += `<div class="doc-section"><h2>Projects</h2>`;
            resumeData.projects.forEach(p => {
                if(p.title) {
                    html += `<div style="margin-bottom:10px;">
                                <span class="item-title">${p.title}</span> 
                                ${p.link ? `<span class="item-subtitle"> - <a href="#" style="color:inherit;">${p.link}</a></span>` : ''}
                                <div><small>${p.desc}</small></div>
                             </div>`;
                }
            });
            html += `</div>`;
        }
        else if(sec === 'experience' && resumeData.experience.length > 0) {
            html += `<div class="doc-section"><h2>Work Experience</h2>`;
            resumeData.experience.forEach(e => {
                if(e.company || e.role) {
                    html += `<div style="margin-bottom:10px;">
                                <span class="item-title">${e.role}</span> at <span style="font-weight:600;">${e.company}</span>
                                <span class="item-date">${e.duration}</span>
                                <div><small>${e.desc}</small></div>
                             </div>`;
                }
            });
            html += `</div>`;
        }
        else if(sec === 'certifications' && resumeData.certifications.length > 0) {
            html += `<div class="doc-section"><h2>Certifications</h2>`;
            resumeData.certifications.forEach(c => {
                if(c.title) {
                    html += `<div>
                                <span class="item-title">${c.title}</span>
                                <span class="item-subtitle"> - ${c.issuer}</span>
                             </div>`;
                }
            });
            html += `</div>`;
        }
    });

    if(html === '') {
        html = '<div style="text-align:center; color:#ccc; padding-top:100px;"><h2>Live Preview</h2><p>Start typing on the left to see magic happen!</p></div>';
    }

    doc.innerHTML = html;
}

// Gamification Logic
function updateGamification(score, rating) {
    const bar = document.getElementById('progressBar');
    const text = document.getElementById('scoreText');
    const badge = document.getElementById('levelBadge');
    
    // Smooth width transition
    bar.style.width = score + '%';
    text.innerText = `${score}% Complete - ${rating}`;

    let level = 1;
    if(score >= 30) level = 2;
    if(score >= 45) level = 3;
    if(score >= 65) level = 4;
    if(score >= 85) level = 5;
    if(score >= 100) level = 6;
    
    // Only celebrate on Level Up!
    const currentLvlInt = parseInt(badge.innerText.replace('Level ', ''));
    if(level > currentLvlInt) {
        triggerLevelUp(`Level ${level} Unlocked!`);
    }
    
    badge.innerText = `Level ${level}`;

    // Update Badges & Tips
    let badgesToCheck = {
        personal: { id: 'badge-profile', achieved: resumeData.personal.name !== '' && resumeData.personal.email !== '', msg: 'Profile Starter - Good job!' },
        education: { id: 'badge-edu', achieved: resumeData.education.length > 0, msg: 'Education Added!' },
        skills: { id: 'badge-skills', achieved: resumeData.skills.length > 5, msg: 'Skill Master!' },
        projects: { id: 'badge-projects', achieved: resumeData.projects.length > 0, msg: 'Project Builder!' },
        experience: { id: 'badge-exp', achieved: resumeData.experience.length > 0, msg: 'Experience Pro!' },
    };

    let tip = "Tip: Add your personal info to get started.";
    let missingSections = [];

    for(let key in badgesToCheck) {
        const b = badgesToCheck[key];
        const el = document.getElementById(b.id);
        if(b.achieved) {
            if(!unlockedBadges[key]) {
                unlockedBadges[key] = true;
                el.classList.add('unlocked');
                triggerLevelUp(`Badge Unlocked: ${b.msg}`);
            }
        } else {
            missingSections.push(key);
            el.classList.remove('unlocked');
            unlockedBadges[key] = false;
        }
    }

    if(missingSections.length > 0) {
        tip = `Tip: Adding ${missingSections[0]} increases your resume score.`;
    } else {
        tip = "Great job! Your resume looks awesome!";
    }
    
    document.getElementById('tipText').innerText = tip;
}

function triggerLevelUp(message) {
    // Confetti
    confetti({
        particleCount: 100,
        spread: 70,
        origin: { y: 0.6 },
        colors: ['#ff4081', '#d500f9', '#FFD166']
    });

    const modal = document.getElementById('levelUpModal');
    document.getElementById('levelUpText').innerText = message;
    modal.style.display = 'flex';
}

window.closeModal = function() {
    document.getElementById('levelUpModal').style.display = 'none';
};

function saveResume(isAutoSave) {
    fetch('/api/save_resume', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(resumeData)
    })
    .then(r => r.json())
    .then(data => {
        if(isAutoSave) {
            const toast = document.getElementById('autosaveToast');
            toast.style.display = 'block';
            setTimeout(() => { toast.style.display = 'none'; }, 2000);
        } else {
            alert('Resume saved successfully!');
        }
    }).catch(e => console.error(e));
}

function exportPDF() {
    const element = document.getElementById('resumeDocument');
    const opt = {
        margin:       0,
        filename:     'my_resume.pdf',
        image:        { type: 'jpeg', quality: 0.98 },
        html2canvas:  { scale: 2 },
        jsPDF:        { unit: 'mm', format: 'a4', orientation: 'portrait' }
    };
    html2pdf().set(opt).from(element).save();
}
