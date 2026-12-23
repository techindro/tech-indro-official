/**
 * Shared Student Outreach, Referral & Presentation Tool Builders
 * Written in a direct, human style suitable for students emailing founders, engineers, and recruiters.
 */

function cleanText(val, fallback) {
    const s = String(val == null ? '' : val).trim();
    return s || fallback;
}

function buildColdEmail(args = {}) {
    const studentName = cleanText(args.studentName, 'Rohan');
    const targetRole = cleanText(args.targetRole, 'Backend Engineering Intern');
    const company = cleanText(args.company, 'your team');
    const recipientName = cleanText(args.recipientName, '');
    const recipientRole = cleanText(args.recipientRole, 'Founder / Hiring Lead');
    const skills = cleanText(args.skills, 'Python, React, Node.js, and SQL');
    const project = cleanText(args.projectHighlight, 'a working full-stack web app with REST APIs');
    const portfolioUrl = cleanText(args.portfolioUrl, '[Add GitHub or Live Demo Link]');

    const greeting = recipientName ? `Hi ${recipientName},` : `Hi ${company} team,`;
    const isFounder = /founder|ceo|cto|co-founder/i.test(recipientRole);

    const subject = isFounder
        ? `${targetRole} at ${company} - ${studentName}`
        : `Application for ${targetRole} (${studentName})`;

    const body = [
        greeting,
        '',
        isFounder
            ? `I am ${studentName}, an engineering student working mostly with ${skills}. I saw what ${company} is building and wanted to reach out directly for a ${targetRole} opportunity.`
            : `I am ${studentName}, and I am writing to apply for the ${targetRole} role at ${company}. My core stack is ${skills}.`,
        '',
        `Over the past few weeks, I built ${project} (${portfolioUrl}), focusing on clean backend logic, fast API responses, and fixing real edge cases.`,
        '',
        `If your team has room for a ${targetRole} right now, I would appreciate 10 minutes to walk you through my work. I have included my project link below and can send over my resume right away.`,
        '',
        'Thanks,',
        studentName,
        `GitHub / Demo: ${portfolioUrl}`
    ].join('\n');

    return {
        tool: 'draft_cold_email',
        recipientRole,
        company,
        targetRole,
        subject,
        body,
        followUpAfterDays: 4,
        followUpBody: `Hi ${recipientName || 'there'},\n\nFollowing up quickly on my email from a few days back regarding the ${targetRole} role at ${company}. Happy to share a short 2-minute walkthrough of ${project} if it helps.\n\nThanks,\n${studentName}`,
        bestPractices: [
            'Keep cold emails under 120 words so busy founders can read them on their phone.',
            'Send between Tuesday and Thursday, 9:00 AM to 11:30 AM IST.',
            'Share one working GitHub repo or live link instead of listing long buzzwords.'
        ]
    };
}

function buildLinkedInReferral(args = {}) {
    const studentName = cleanText(args.studentName, 'Ananya');
    const targetRole = cleanText(args.targetRole, 'SDE Intern');
    const company = cleanText(args.company, 'your company');
    const recipientName = cleanText(args.recipientName, 'there');
    const recipientType = cleanText(args.recipientType, 'Software Engineer');
    const projectHighlight = cleanText(args.projectHighlight, 'a Node.js + React project with Redis caching');
    const jobLink = cleanText(args.jobLink, '[Paste Job ID or Career URL]');

    let connectionNote = `Hi ${recipientName}, I'm ${studentName}. I've been applying for the ${targetRole} opening at ${company} after building ${projectHighlight.slice(0, 60)}. Would be great to connect with you.`;
    if (connectionNote.length > 295) {
        connectionNote = `Hi ${recipientName}, I'm ${studentName}, applying for ${targetRole} at ${company} after building ${projectHighlight.slice(0, 50)}. Would appreciate connecting with you.`;
    }
    if (connectionNote.length > 295) {
        connectionNote = connectionNote.slice(0, 292) + '...';
    }

    const referralDm = [
        `Hi ${recipientName}, thanks for accepting my request.`,
        '',
        `I saw the ${targetRole} opening at ${company} (${jobLink}). I recently built ${projectHighlight} and my stack matches what the role asks for.`,
        '',
        `If my work looks like a fit, could you please refer me or let me know what your team looks for? Here is my 1-page resume: [Paste Public Google Drive PDF Link]`,
        '',
        `Thanks for your time,`,
        studentName
    ].join('\n');

    const followUpDm = `Hi ${recipientName}, hope your week is going well. Just checking in once on my referral request for ${targetRole} at ${company} (${jobLink}). Totally fine if your schedule is packed.`;

    return {
        tool: 'draft_linkedin_referral',
        recipientType,
        company,
        targetRole,
        connectionNote,
        connectionNoteLength: connectionNote.length,
        referralDm,
        followUpDm,
        checklist: [
            'Make sure your Google Drive resume link has "Anyone with link can view" turned ON.',
            'Include the exact Job ID or career link so the employee does not have to search for it.',
            'Message 3 to 5 engineers or college alumni on that team instead of relying on a single person.'
        ]
    };
}

function buildPresentationDeck(args = {}) {
    const topic = cleanText(args.topic, 'Student Technical Project');
    const audience = cleanText(args.audience, 'Review Panel');
    const requestedCount = Number(args.slideCount);
    const slideCount = Number.isFinite(requestedCount) ? Math.min(10, Math.max(5, requestedCount)) : 7;

    const baseSlides = [
        {
            slideNumber: 1,
            title: topic,
            subtitle: `Prepared for ${audience}`,
            bullets: [
                'What problem this project solves in one simple line',
                'Who uses it and why existing options fall short',
                'Team members, tech stack, and demo link'
            ],
            speakerNotes: `Start directly: explain what ${topic} does in 15 seconds without reading the slide word for word.`
        },
        {
            slideNumber: 2,
            title: 'The Core Problem',
            subtitle: 'Where users currently lose time or get stuck',
            bullets: [
                'Manual steps take too long and produce inconsistent results',
                'Important details get missed across disconnected tools',
                'Students and small teams need a fast, low-effort option'
            ],
            speakerNotes: 'Share one concrete example of the problem from your own experience.'
        },
        {
            slideNumber: 3,
            title: 'How Our Solution Works',
            subtitle: `Practical approach behind ${topic}`,
            bullets: [
                'Simple input form with clear defaults and instant preview',
                'Handles formatting, checks, and edge cases automatically',
                'Works smoothly on both phone browsers and laptops'
            ],
            speakerNotes: 'Show what changed for the user before vs after using your project.'
        },
        {
            slideNumber: 4,
            title: 'Architecture & Tech Stack',
            subtitle: 'How the frontend, backend, and storage fit together',
            bullets: [
                'Frontend: Clean HTML/CSS/JS with fast client-side export',
                'Backend: Node.js + Express APIs with input checks and fallbacks',
                'Data Layer: Lightweight JSON/PostgreSQL persistence with caching'
            ],
            speakerNotes: 'Walk through a single user request from button click to server response.'
        },
        {
            slideNumber: 5,
            title: 'Live Walkthrough',
            subtitle: 'Three main actions in the working demo',
            bullets: [
                'Enter basic details like role, topic, or project summary',
                'Review and edit the generated output directly on screen',
                'Copy, open in Gmail/LinkedIn, or export files in one click'
            ],
            speakerNotes: 'Switch to your live app tab or screenshots here for 45 seconds.'
        },
        {
            slideNumber: 6,
            title: 'Results & Testing',
            subtitle: 'What we measured while testing the build',
            bullets: [
                'Cuts drafting and slide prep down to a couple of minutes',
                'Verified syntax, error handling, and mobile layout behavior',
                'Handles offline/rate-limit fallbacks cleanly without crashing'
            ],
            speakerNotes: 'Mention real numbers or edge cases you fixed during testing.'
        },
        {
            slideNumber: 7,
            title: 'Next Steps & Q&A',
            subtitle: 'Upcoming improvements and contact info',
            bullets: [
                'Add saved templates based on user history',
                'Support direct team sharing and custom themes',
                'Open for feedback and questions'
            ],
            speakerNotes: 'Thank the panel and keep your live demo ready for follow-up questions.'
        },
        {
            slideNumber: 8,
            title: 'Who Benefits Most',
            subtitle: 'Primary student and early-career use cases',
            bullets: [
                'College students applying for first internships',
                'Hackathon teams preparing quick project pitches',
                'Graduates reaching out directly to startup teams'
            ],
            speakerNotes: 'Keep this focused on real users you spoke with or tested with.'
        },
        {
            slideNumber: 9,
            title: 'Reliability & Safety Checks',
            subtitle: 'Avoiding broken outputs and spam',
            bullets: [
                'Input validation and HTML escaping on every field',
                'Backup templates ready whenever external APIs slow down',
                'Users review and send every message themselves'
            ],
            speakerNotes: 'Explain why keeping the user in control avoids mistakes.'
        },
        {
            slideNumber: 10,
            title: 'Thank You',
            subtitle: 'GitHub repo, live demo & contact details',
            bullets: [
                'Live app link & source repository',
                'Built by the project team',
                'Ready for your questions'
            ],
            speakerNotes: 'Leave this slide visible during Q&A.'
        }
    ];

    return {
        tool: 'build_presentation_deck',
        topic,
        audience,
        slideCount,
        slides: baseSlides.slice(0, slideCount)
    };
}

function buildOutreachPlaybook(args = {}) {
    const goal = cleanText(args.goal, 'referral').toLowerCase();
    const guides = {
        referral: {
            title: 'How to Ask Engineers and Founders for Referrals',
            steps: [
                '1. Find the exact Job ID or career link first. Never ask someone to look up openings for you.',
                '2. Search LinkedIn for 3 to 5 software engineers or college alumni currently working in that company.',
                '3. Send a short connection note (under 300 characters) mentioning the role and one project you built.',
                '4. After they accept, send a 4-line message with the Job ID, one relevant project, and a public Google Drive PDF link to your resume.',
                '5. Send one polite follow-up after 3 to 4 days if you do not hear back, then move on respectfully.'
            ]
        },
        cold_email: {
            title: 'How to Write Cold Emails That Get Replies',
            steps: [
                '1. Email founders, CTOs, or team leads directly at startups—small teams actually check those emails.',
                '2. Keep the subject line plain and clear, like "Backend Intern at [Company] - [Your Name]".',
                '3. Show proof in line two: drop a real GitHub link or live project URL instead of claiming you are a fast learner.',
                '4. End with a small ask, such as a quick 10-minute chat or feedback on your work.',
                '5. Send between Tuesday and Thursday morning (9:00 to 11:30 AM IST) and follow up once 4 days later.'
            ]
        },
        founder_dm: {
            title: 'Reaching Out to Startup Founders Properly',
            steps: [
                '1. Actually sign up and test their product for 10 minutes before messaging.',
                '2. Mention one specific detail you liked or one small bug/improvement you noticed.',
                '3. Keep the note under 90 words with one clickable link to your GitHub or demo.',
                '4. Avoid generic lines like "Sir any internship available?" with zero context.'
            ]
        },
        ppt: {
            title: 'Structuring Clean Project & Hackathon Presentations',
            steps: [
                '1. Stick to 7 clear slides: Title -> Problem -> Solution -> Tech Stack -> Live Demo -> Results -> Next Steps.',
                '2. Put at most 3 short bullet points per slide and speak the explanation out loud.',
                '3. Keep one slide dedicated to a simple architecture flow and real test results.',
                '4. Download the .pptx file, check font spacing once, and practice your 2-minute demo handoff.'
            ]
        }
    };

    const selected = guides[goal] || guides.referral;
    return {
        tool: 'outreach_playbook',
        goal,
        ...selected,
        allGuides: Object.keys(guides)
    };
}

module.exports = {
    buildColdEmail,
    buildLinkedInReferral,
    buildPresentationDeck,
    buildOutreachPlaybook
};
