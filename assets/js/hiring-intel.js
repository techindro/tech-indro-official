(function() {
            const PIPELINE_KEY = 'ti_jiva_pipeline';
            const STAGES = ['Saved', 'Applied', 'Screening', 'Interview', 'Offer'];
            let selectedCareerIdx = 1;
            let lastDrawerFocus = null;

            const SKILL_DOMAINS = [
                {
                    domain: 'Languages',
                    skills: [
                        { name: 'Python', re: /\bpython\b/i },
                        { name: 'JavaScript', re: /\b(javascript|es6|js)\b/i },
                        { name: 'TypeScript', re: /\b(typescript|ts)\b/i },
                        { name: 'Java', re: /\bjava\b(?!script)/i },
                        { name: 'Go / C++ / C#', re: /(?:^|[^a-z0-9])(golang|c\+\+|c#|\.net)(?:$|[^a-z0-9])/i },
                        { name: 'SQL', re: /(?:^|[^a-z])sql(?:$|[^a-z])/i }
                    ]
                },
                {
                    domain: 'Frontend & Mobile',
                    skills: [
                        { name: 'React / Next.js', re: /\b(react|reactjs|react\.js|next\.js|nextjs)\b/i },
                        { name: 'Angular / Vue', re: /\b(angular|vue|vuejs|vue\.js)\b/i },
                        { name: 'HTML / CSS', re: /\b(html|html5|css|css3|tailwind|tailwindcss)\b/i },
                        { name: 'Mobile (Flutter / RN / Kotlin)', re: /\b(flutter|react native|android|ios|kotlin|swift)\b/i },
                        { name: 'Accessibility & Perf', re: /\b(accessibility|a11y|lighthouse|core web vitals|redux)\b/i }
                    ]
                },
                {
                    domain: 'Backend & APIs',
                    skills: [
                        { name: 'Node.js / Express', re: /\b(node|nodejs|node\.js|express|nestjs|fastify)\b/i },
                        { name: 'FastAPI / Django / Spring', re: /\b(fastapi|django|flask|spring boot|spring)\b/i },
                        { name: 'REST / GraphQL', re: /\b(rest|restful|graphql|grpc|api)\b/i },
                        { name: 'Queues / Kafka / Redis', re: /\b(websocket|socket\.io|kafka|rabbitmq|bullmq|redis|queue)\b/i }
                    ]
                },
                {
                    domain: 'Data & Analytics',
                    skills: [
                        { name: 'PostgreSQL / MySQL', re: /\b(postgres|postgresql|mysql|mariadb|prisma)\b/i },
                        { name: 'MongoDB', re: /\b(mongodb|mongo|mongoose)\b/i },
                        { name: 'Pandas / Spark / Airflow', re: /\b(pandas|numpy|spark|pyspark|airflow|dbt|etl|snowflake)\b/i },
                        { name: 'Excel / Tableau / Power BI', re: /\b(excel|tableau|power bi|looker|analytics)\b/i }
                    ]
                },
                {
                    domain: 'Cloud & DevOps',
                    skills: [
                        { name: 'Docker / Kubernetes', re: /\b(docker|kubernetes|k8s|helm)\b/i },
                        { name: 'AWS / Azure / GCP', re: /\b(aws|gcp|azure|cloud)\b/i },
                        { name: 'CI-CD / Terraform / Linux', re: /\b(ci\/cd|github actions|jenkins|terraform|linux|ansible)\b/i }
                    ]
                },
                {
                    domain: 'AI / ML & Systems',
                    skills: [
                        { name: 'DSA', re: /\b(dsa|data structures|algorithms|leetcode)\b/i },
                        { name: 'System Design', re: /\b(system design|distributed|microservices|scalability|load balanc)/i },
                        { name: 'LLMs & RAG', re: /\b(llm|llms|rag|langchain|langgraph|openai|gemini|embeddings|pgvector)\b/i },
                        { name: 'PyTorch / ML / NLP', re: /\b(pytorch|tensorflow|scikit-learn|machine learning|deep learning|nlp|opencv)\b/i }
                    ]
                },
                {
                    domain: 'QA & Security',
                    skills: [
                        { name: 'Testing (Playwright / Selenium)', re: /\b(playwright|selenium|cypress|pytest|jest|qa|sdet|automation testing)\b/i },
                        { name: 'Cybersecurity / SOC / AppSec', re: /\b(security|cybersecurity|soc|siem|pentest|owasp|appsec|devsecops)\b/i }
                    ]
                },
                {
                    domain: 'Product & Design',
                    skills: [
                        { name: 'Figma / UI-UX', re: /\b(figma|ui\/ux|wireframe|prototyp|user research|product design)\b/i },
                        { name: 'Product / Agile / Analytics', re: /\b(product management|roadmap|jira|agile|scrum|seo|growth)\b/i }
                    ]
                }
            ];

            const TRANSFERABLE_MAP = {
                'React / Next.js': ['Angular / Vue', 'TypeScript', 'HTML / CSS'],
                'Angular / Vue': ['React / Next.js', 'JavaScript', 'HTML / CSS'],
                'Node.js / Express': ['FastAPI / Django / Spring', 'REST / GraphQL', 'Queues / Kafka / Redis'],
                'FastAPI / Django / Spring': ['Python', 'REST / GraphQL', 'PostgreSQL / MySQL'],
                'Python': ['FastAPI / Django / Spring', 'PyTorch / ML / NLP', 'Pandas / Spark / Airflow'],
                'JavaScript': ['TypeScript', 'React / Next.js', 'Node.js / Express'],
                'TypeScript': ['JavaScript', 'React / Next.js', 'Node.js / Express'],
                'SQL': ['PostgreSQL / MySQL', 'Pandas / Spark / Airflow', 'Excel / Tableau / Power BI'],
                'PostgreSQL / MySQL': ['SQL', 'MongoDB', 'Pandas / Spark / Airflow'],
                'Docker / Kubernetes': ['AWS / Azure / GCP', 'CI-CD / Terraform / Linux'],
                'AWS / Azure / GCP': ['Docker / Kubernetes', 'CI-CD / Terraform / Linux'],
                'System Design': ['DSA', 'Queues / Kafka / Redis'],
                'LLMs & RAG': ['PyTorch / ML / NLP', 'Python'],
                'PyTorch / ML / NLP': ['LLMs & RAG', 'Python', 'Pandas / Spark / Airflow'],
                'Testing (Playwright / Selenium)': ['JavaScript', 'Python', 'CI-CD / Terraform / Linux'],
                'Cybersecurity / SOC / AppSec': ['AWS / Azure / GCP', 'CI-CD / Terraform / Linux']
            };

            const ROLE_BENCHMARKS = {
                'Software Engineer / SDE': {
                    required: ['Python', 'JavaScript', 'Java', 'SQL', 'REST / GraphQL', 'DSA', 'System Design', 'PostgreSQL / MySQL', 'Docker / Kubernetes'],
                    targetSelect: 'Software Engineer / SDE',
                    track: 'placement',
                    family: 'swe'
                },
                'Full-Stack Developer': {
                    required: ['JavaScript', 'TypeScript', 'React / Next.js', 'HTML / CSS', 'Node.js / Express', 'REST / GraphQL', 'PostgreSQL / MySQL', 'Docker / Kubernetes', 'DSA'],
                    targetSelect: 'Full-Stack Developer',
                    track: 'placement',
                    family: 'swe'
                },
                'Frontend Engineer': {
                    required: ['JavaScript', 'TypeScript', 'React / Next.js', 'HTML / CSS', 'Accessibility & Perf', 'REST / GraphQL', 'Testing (Playwright / Selenium)'],
                    targetSelect: 'Frontend Engineer',
                    track: 'placement',
                    family: 'swe'
                },
                'Backend Engineer': {
                    required: ['Python', 'Node.js / Express', 'FastAPI / Django / Spring', 'SQL', 'PostgreSQL / MySQL', 'REST / GraphQL', 'Queues / Kafka / Redis', 'System Design', 'Docker / Kubernetes'],
                    targetSelect: 'Backend Engineer',
                    track: 'dual',
                    family: 'swe'
                },
                'AI / ML & GenAI Engineer': {
                    required: ['Python', 'SQL', 'PyTorch / ML / NLP', 'LLMs & RAG', 'FastAPI / Django / Spring', 'Pandas / Spark / Airflow', 'Docker / Kubernetes', 'AWS / Azure / GCP'],
                    targetSelect: 'AI / ML Engineer',
                    track: 'gate-isro',
                    family: 'ai'
                },
                'Data Analyst / BI': {
                    required: ['SQL', 'Excel / Tableau / Power BI', 'Python', 'Pandas / Spark / Airflow', 'PostgreSQL / MySQL'],
                    targetSelect: 'Data Analyst / BI',
                    track: 'dual',
                    family: 'data'
                },
                'Data Engineer': {
                    required: ['Python', 'SQL', 'PostgreSQL / MySQL', 'Pandas / Spark / Airflow', 'AWS / Azure / GCP', 'Docker / Kubernetes', 'CI-CD / Terraform / Linux'],
                    targetSelect: 'Data Engineer',
                    track: 'dual',
                    family: 'data'
                },
                'DevOps / Cloud / SRE': {
                    required: ['Docker / Kubernetes', 'AWS / Azure / GCP', 'CI-CD / Terraform / Linux', 'Python', 'Queues / Kafka / Redis', 'System Design', 'Cybersecurity / SOC / AppSec'],
                    targetSelect: 'DevOps / Cloud / SRE',
                    track: 'placement',
                    family: 'cloud'
                },
                'QA / Automation (SDET)': {
                    required: ['Testing (Playwright / Selenium)', 'JavaScript', 'Python', 'REST / GraphQL', 'SQL', 'CI-CD / Terraform / Linux'],
                    targetSelect: 'QA / Automation (SDET)',
                    track: 'placement',
                    family: 'qa'
                },
                'Cybersecurity Analyst': {
                    required: ['Cybersecurity / SOC / AppSec', 'CI-CD / Terraform / Linux', 'AWS / Azure / GCP', 'Python', 'SQL', 'REST / GraphQL'],
                    targetSelect: 'Cybersecurity Analyst',
                    track: 'dual',
                    family: 'security'
                },
                'UI / UX & Product': {
                    required: ['Figma / UI-UX', 'Product / Agile / Analytics', 'HTML / CSS', 'Accessibility & Perf', 'SQL'],
                    targetSelect: 'UI / UX Designer',
                    track: 'placement',
                    family: 'product'
                }
            };

            const UPSKILL_LINKS = {
                'System Design': { label: 'System Design Lab', href: 'system-design.html' },
                'Queues / Kafka / Redis': { label: 'System Design Lab', href: 'system-design.html' },
                'Docker / Kubernetes': { label: 'Cloud Programs', href: 'programs.html' },
                'AWS / Azure / GCP': { label: 'Cloud Programs', href: 'programs.html' },
                'Python': { label: 'Python Lab', href: 'shikshak-coding.html' },
                'DSA': { label: 'Code Sandbox', href: 'cyber-playground.html' },
                'LLMs & RAG': { label: 'AI Mentor', href: 'ai-mentor.html' },
                'PyTorch / ML / NLP': { label: 'AI Mentor', href: 'ai-mentor.html' },
                'TypeScript': { label: 'Code Sandbox', href: 'cyber-playground.html' },
                'React / Next.js': { label: 'Code Sandbox', href: 'cyber-playground.html' },
                'Cybersecurity / SOC / AppSec': { label: 'Cyber Playground', href: 'cyber-playground.html' },
                'PostgreSQL / MySQL': { label: 'System Design Lab', href: 'system-design.html' }
            };

            const CAREER_PATH_FAMILIES = {
                swe: [
                    { stage: 'Stage 1', role: 'SDE Intern / Junior Dev', horizon: '0–6 mo', summary: 'Ship real PRs, nail core DSA and one deployed app.', coreSkills: ['JavaScript', 'Python', 'SQL', 'DSA'], milestone: 'Ship a deployed full-stack app with auth and tests.', targetSelect: 'Software Engineer / SDE', track: 'placement' },
                    { stage: 'Stage 2', role: 'Full-Stack / Backend Eng', horizon: '6–18 mo', summary: 'Own APIs, UI flows, databases, and CI checks.', coreSkills: ['TypeScript', 'React / Next.js', 'Node.js / Express', 'PostgreSQL / MySQL', 'REST / GraphQL'], milestone: 'Build a rate-limited REST API with Redis caching and Docker.', targetSelect: 'Full-Stack Developer', track: 'placement' },
                    { stage: 'Stage 3', role: 'Senior Software Engineer', horizon: '2–4 yr', summary: 'Lead services, reliability, performance, and design reviews.', coreSkills: ['System Design', 'Queues / Kafka / Redis', 'Docker / Kubernetes', 'AWS / Azure / GCP'], milestone: 'Write an RFC for scaling a high-throughput service.', targetSelect: 'Backend Engineer', track: 'dual' },
                    { stage: 'Stage 4', role: 'Staff / Tech Lead', horizon: '4+ yr', summary: 'Cross-team architecture, reliability SLAs, and mentoring.', coreSkills: ['System Design', 'AWS / Azure / GCP', 'CI-CD / Terraform / Linux', 'Cybersecurity / SOC / AppSec'], milestone: 'Lead a multi-service migration with zero downtime.', targetSelect: 'DevOps / Cloud / SRE', track: 'dual' }
                ],
                ai: [
                    { stage: 'Stage 1', role: 'ML / Data Intern', horizon: '0–6 mo', summary: 'Clean datasets, train baseline models, and track metrics.', coreSkills: ['Python', 'SQL', 'Pandas / Spark / Airflow'], milestone: 'Publish an evaluation notebook comparing two baselines.', targetSelect: 'Data Analyst / BI', track: 'dual' },
                    { stage: 'Stage 2', role: 'ML / GenAI Engineer', horizon: '6–18 mo', summary: 'Ship RAG pipelines, inference APIs, and eval suites.', coreSkills: ['Python', 'PyTorch / ML / NLP', 'LLMs & RAG', 'FastAPI / Django / Spring'], milestone: 'Deploy a RAG API with latency & citation benchmarks.', targetSelect: 'AI / ML Engineer', track: 'gate-isro' },
                    { stage: 'Stage 3', role: 'Senior Applied AI Eng', horizon: '2–4 yr', summary: 'Optimize model cost, retrieval recall, and serving infra.', coreSkills: ['LLMs & RAG', 'Docker / Kubernetes', 'AWS / Azure / GCP', 'System Design'], milestone: 'Cut inference cost 40% via caching, batching, or routing.', targetSelect: 'AI / ML Engineer', track: 'gate-isro' },
                    { stage: 'Stage 4', role: 'Staff AI Architect', horizon: '4+ yr', summary: 'Platform-level evals, governance, and multi-model systems.', coreSkills: ['System Design', 'AWS / Azure / GCP', 'Queues / Kafka / Redis', 'Cybersecurity / SOC / AppSec'], milestone: 'Design an org-wide model eval and guardrail pipeline.', targetSelect: 'DevOps / Cloud / SRE', track: 'dual' }
                ],
                data: [
                    { stage: 'Stage 1', role: 'Data Analyst', horizon: '0–6 mo', summary: 'Query data cleanly and answer business questions with dashboards.', coreSkills: ['SQL', 'Excel / Tableau / Power BI', 'Python'], milestone: 'Build a KPI dashboard on a real public dataset.', targetSelect: 'Data Analyst / BI', track: 'dual' },
                    { stage: 'Stage 2', role: 'Analytics / Data Engineer', horizon: '6–18 mo', summary: 'Own ETL pipelines, schemas, and data quality checks.', coreSkills: ['SQL', 'Python', 'Pandas / Spark / Airflow', 'PostgreSQL / MySQL'], milestone: 'Schedule an incremental ETL pipeline with data tests.', targetSelect: 'Data Engineer', track: 'dual' },
                    { stage: 'Stage 3', role: 'Senior Data Engineer', horizon: '2–4 yr', summary: 'Design warehouse modeling, streaming, and cloud cost controls.', coreSkills: ['AWS / Azure / GCP', 'Docker / Kubernetes', 'Queues / Kafka / Redis', 'CI-CD / Terraform / Linux'], milestone: 'Migrate batch jobs to partitioned cloud warehouse tables.', targetSelect: 'Data Engineer', track: 'dual' },
                    { stage: 'Stage 4', role: 'Staff Data Architect', horizon: '4+ yr', summary: 'Data platform reliability, governance, and real-time systems.', coreSkills: ['System Design', 'AWS / Azure / GCP', 'Cybersecurity / SOC / AppSec'], milestone: 'Define SLA monitoring and lineage across pipelines.', targetSelect: 'DevOps / Cloud / SRE', track: 'dual' }
                ],
                cloud: [
                    { stage: 'Stage 1', role: 'Cloud / Support Eng', horizon: '0–6 mo', summary: 'Linux basics, networking, containers, and monitoring.', coreSkills: ['CI-CD / Terraform / Linux', 'Docker / Kubernetes', 'Python'], milestone: 'Containerize and deploy a web app with health checks.', targetSelect: 'DevOps / Cloud / SRE', track: 'placement' },
                    { stage: 'Stage 2', role: 'DevOps Engineer', horizon: '6–18 mo', summary: 'Automate CI/CD, IaC, and repeatable cloud releases.', coreSkills: ['AWS / Azure / GCP', 'Docker / Kubernetes', 'CI-CD / Terraform / Linux'], milestone: 'Build a Terraform + GitHub Actions deploy pipeline.', targetSelect: 'DevOps / Cloud / SRE', track: 'placement' },
                    { stage: 'Stage 3', role: 'SRE / Platform Eng', horizon: '2–4 yr', summary: 'SLOs, incident response, autoscaling, and observability.', coreSkills: ['System Design', 'Queues / Kafka / Redis', 'Cybersecurity / SOC / AppSec'], milestone: 'Add dashboards, alerts, and runbooks for a live API.', targetSelect: 'DevOps / Cloud / SRE', track: 'dual' },
                    { stage: 'Stage 4', role: 'Principal Infra Architect', horizon: '4+ yr', summary: 'Multi-region resilience, FinOps, and security posture.', coreSkills: ['AWS / Azure / GCP', 'System Design', 'Cybersecurity / SOC / AppSec'], milestone: 'Author a disaster-recovery & failover architecture.', targetSelect: 'DevOps / Cloud / SRE', track: 'dual' }
                ],
                qa: [
                    { stage: 'Stage 1', role: 'QA Tester', horizon: '0–6 mo', summary: 'Write clear bug repros, test plans, and regression suites.', coreSkills: ['Testing (Playwright / Selenium)', 'SQL'], milestone: 'Document and automate 20 critical-path test cases.', targetSelect: 'QA / Automation (SDET)', track: 'placement' },
                    { stage: 'Stage 2', role: 'Automation Engineer / SDET', horizon: '6–18 mo', summary: 'Build reliable UI + API test suites in CI.', coreSkills: ['Testing (Playwright / Selenium)', 'JavaScript', 'REST / GraphQL', 'CI-CD / Terraform / Linux'], milestone: 'Run headless Playwright + API checks on every PR.', targetSelect: 'QA / Automation (SDET)', track: 'placement' },
                    { stage: 'Stage 3', role: 'Senior SDET', horizon: '2–4 yr', summary: 'Load testing, contract tests, and flaky-test reduction.', coreSkills: ['Python', 'Docker / Kubernetes', 'System Design'], milestone: 'Add load tests catching regressions pre-release.', targetSelect: 'Software Engineer / SDE', track: 'placement' },
                    { stage: 'Stage 4', role: 'QA Architect / Eng Manager', horizon: '4+ yr', summary: 'Release quality culture and shift-left tooling.', coreSkills: ['CI-CD / Terraform / Linux', 'Cybersecurity / SOC / AppSec', 'Product / Agile / Analytics'], milestone: 'Design release gates balancing speed and defect rate.', targetSelect: 'DevOps / Cloud / SRE', track: 'dual' }
                ],
                security: [
                    { stage: 'Stage 1', role: 'SOC Analyst L1', horizon: '0–6 mo', summary: 'Triage alerts, Linux logs, and OWASP fundamentals.', coreSkills: ['Cybersecurity / SOC / AppSec', 'CI-CD / Terraform / Linux'], milestone: 'Complete a log-analysis & OWASP lab writeup.', targetSelect: 'Cybersecurity Analyst', track: 'dual' },
                    { stage: 'Stage 2', role: 'AppSec / Cloud Sec Eng', horizon: '6–18 mo', summary: 'Secure APIs, IAM policies, and CI secret scanning.', coreSkills: ['Cybersecurity / SOC / AppSec', 'AWS / Azure / GCP', 'REST / GraphQL', 'Python'], milestone: 'Harden a sample app against OWASP Top 10 with automated checks.', targetSelect: 'Cybersecurity Analyst', track: 'dual' },
                    { stage: 'Stage 3', role: 'Senior Security Eng', horizon: '2–4 yr', summary: 'Threat modeling, incident response, and DevSecOps.', coreSkills: ['Docker / Kubernetes', 'CI-CD / Terraform / Linux', 'System Design'], milestone: 'Run a threat model and remediation sprint on an API.', targetSelect: 'DevOps / Cloud / SRE', track: 'dual' },
                    { stage: 'Stage 4', role: 'Security Architect', horizon: '4+ yr', summary: 'Zero-trust architecture, compliance, and org defense.', coreSkills: ['AWS / Azure / GCP', 'System Design', 'Cybersecurity / SOC / AppSec'], milestone: 'Design zero-trust service auth and key rotation.', targetSelect: 'DevOps / Cloud / SRE', track: 'dual' }
                ],
                product: [
                    { stage: 'Stage 1', role: 'UI/UX or Product Intern', horizon: '0–6 mo', summary: 'Wireframes, user flows, and structured feature specs.', coreSkills: ['Figma / UI-UX', 'Product / Agile / Analytics'], milestone: 'Publish a redesign case study with usability notes.', targetSelect: 'UI / UX Designer', track: 'placement' },
                    { stage: 'Stage 2', role: 'Product Designer / APM', horizon: '6–18 mo', summary: 'Ship validated designs, PRDs, and funnel metrics.', coreSkills: ['Figma / UI-UX', 'Product / Agile / Analytics', 'SQL'], milestone: 'Ship a feature end-to-end with before/after metrics.', targetSelect: 'Product Manager', track: 'placement' },
                    { stage: 'Stage 3', role: 'Senior Designer / PM', horizon: '2–4 yr', summary: 'Own roadmap tradeoffs, design systems, and experiments.', coreSkills: ['Product / Agile / Analytics', 'Accessibility & Perf', 'HTML / CSS'], milestone: 'Run an A/B experiment and document the decision.', targetSelect: 'Product Manager', track: 'placement' },
                    { stage: 'Stage 4', role: 'Product Lead', horizon: '4+ yr', summary: 'Multi-quarter strategy and cross-functional alignment.', coreSkills: ['Product / Agile / Analytics', 'SQL', 'System Design'], milestone: 'Define quarterly product goals tied to retention.', targetSelect: 'Product Manager', track: 'placement' }
                ]
            };

            function getActiveCareerPaths() {
                const benchSel = document.getElementById('efBenchmarkRole');
                const bench = ROLE_BENCHMARKS[benchSel ? benchSel.value : ''] || ROLE_BENCHMARKS['Software Engineer / SDE'];
                return CAREER_PATH_FAMILIES[bench.family] || CAREER_PATH_FAMILIES.swe;
            }

            window.syncRoleToBenchmark = function(roleVal) {
                const benchSel = document.getElementById('efBenchmarkRole');
                if (!benchSel) return;
                const map = {
                    'AI / ML Engineer': 'AI / ML & GenAI Engineer',
                    'Data Scientist': 'AI / ML & GenAI Engineer',
                    'UI / UX Designer': 'UI / UX & Product',
                    'Product Manager': 'UI / UX & Product',
                    'Marketing / Growth / Sales': 'UI / UX & Product',
                    'Mobile Developer': 'Frontend Engineer',
                    'Embedded / Robotics Engineer': 'Backend Engineer'
                };
                const target = map[roleVal] || roleVal;
                if (Array.from(benchSel.options).some(o => o.value === target)) {
                    benchSel.value = target;
                    window.refreshEightfoldIntelligence();
                }
            };

            function escEf(str) {
                return String(str == null ? '' : str)
                    .replace(/&/g, '&amp;')
                    .replace(/</g, '&lt;')
                    .replace(/>/g, '&gt;')
                    .replace(/"/g, '&quot;')
                    .replace(/'/g, '&#39;');
            }

            function safeUrlEf(url) {
                const raw = String(url || '').trim();
                return /^https?:\/\//i.test(raw) ? raw : '#';
            }

            function notifyEf(msg, type) {
                if (typeof showToast === 'function') {
                    showToast(msg, type || 'info');
                }
            }

            function syncSubnavOffset() {
                const hdr = document.querySelector('header');
                const sub = document.querySelector('.ef-subnav-wrap');
                if (hdr && sub) {
                    sub.style.top = Math.max(0, Math.round(hdr.getBoundingClientRect().height)) + 'px';
                }
            }

            function getAllSkillsMap() {
                const map = {};
                SKILL_DOMAINS.forEach(d => d.skills.forEach(s => { map[s.name] = s; }));
                return map;
            }

            function parseProfileSkills() {
                const resumeEl = document.getElementById('resumeText');
                const matchSkillsEl = document.getElementById('jivaMatchSkills');
                const projectsEl = document.getElementById('jivaMatchProjects');
                const extracted = Array.isArray(window.__efLatestExtractedSkills) ? window.__efLatestExtractedSkills : [];

                const sources = {
                    resume: resumeEl ? resumeEl.value : '',
                    skillsInput: matchSkillsEl ? matchSkillsEl.value : '',
                    projects: projectsEl ? projectsEl.value : '',
                    extractedText: extracted.join(', ')
                };

                const combined = [sources.skillsInput, sources.projects, sources.resume, sources.extractedText].join('\n');
                const detected = {};
                let detectedCount = 0;

                SKILL_DOMAINS.forEach(group => {
                    group.skills.forEach(skill => {
                        const hits =
                            (skill.re.test(sources.skillsInput) ? 1 : 0) +
                            (skill.re.test(sources.projects) ? 1 : 0) +
                            (skill.re.test(sources.resume) ? 1 : 0) +
                            (skill.re.test(sources.extractedText) ? 1 : 0);

                        if (hits > 0) {
                            detectedCount++;
                            // Discrete presence level (no fabricated proficiency percentages)
                            const score = hits >= 2 ? 100 : 50;
                            const label = hits >= 2 ? 'Multiple sources' : 'Mentioned';
                            detected[skill.name] = { name: skill.name, score, label, hits };
                        } else {
                            detected[skill.name] = { name: skill.name, score: 0, label: 'Not found', hits: 0 };
                        }
                    });
                });

                // Count extra free-text comma-separated tags from jivaMatchSkills or JIVA audit not in taxonomy
                const extraTags = [];
                const rawTokens = []
                    .concat((sources.skillsInput || '').split(/[,;|/\n]+/))
                    .concat(extracted)
                    .map(s => s.trim())
                    .filter(s => s.length >= 2 && s.length <= 36);
                const seenLower = new Set(Object.keys(detected).filter(k => detected[k].hits > 0).map(k => k.toLowerCase()));
                const allTax = Object.values(getAllSkillsMap());
                rawTokens.forEach(tok => {
                    const low = tok.toLowerCase();
                    if (seenLower.has(low)) return;
                    if (allTax.some(s => s.re.test(tok))) return;
                    seenLower.add(low);
                    extraTags.push(tok);
                });

                return { detected, detectedCount, totalSkills: detectedCount + extraTags.length, extraTags, hasText: combined.trim().length > 0 };
            }

            function getTransferableFor(missingSkills, detected) {
                const out = [];
                const seen = new Set();
                missingSkills.forEach(miss => {
                    const neighbors = TRANSFERABLE_MAP[miss] || [];
                    neighbors.forEach(adj => {
                        if (detected[adj] && detected[adj].hits > 0 && !seen.has(adj)) {
                            seen.add(adj);
                            out.push({ skill: adj, bridgesTo: miss });
                        }
                    });
                });
                return out;
            }

            function loadPipeline() {
                try {
                    const raw = localStorage.getItem(PIPELINE_KEY);
                    const arr = raw ? JSON.parse(raw) : [];
                    return Array.isArray(arr) ? arr : [];
                } catch (e) {
                    return [];
                }
            }

            function savePipeline(items) {
                try {
                    localStorage.setItem(PIPELINE_KEY, JSON.stringify(items));
                } catch (e) {}
                updatePipelineCounters(items.length);
            }

            function updatePipelineCounters(count) {
                const kpiEl = document.getElementById('efKpiPipeline');
                const navEl = document.getElementById('efNavPipelineCount');
                if (kpiEl) kpiEl.textContent = String(count);
                if (navEl) navEl.textContent = String(count);
            }

            function renderSkillsGraph(profile) {
                const gridEl = document.getElementById('efSkillDomainsGrid');
                const bannerEl = document.getElementById('efGapBanner');
                const benchSel = document.getElementById('efBenchmarkRole');
                if (!gridEl || !bannerEl) return;

                const benchName = benchSel ? benchSel.value : 'Software Engineer / SDE';
                const bench = ROLE_BENCHMARKS[benchName] || ROLE_BENCHMARKS['Software Engineer / SDE'];
                const reqSet = new Set(bench.required);

                gridEl.innerHTML = SKILL_DOMAINS.map(group => {
                    const matchedInDomain = group.skills.filter(s => profile.detected[s.name].hits > 0).length;
                    const rows = group.skills.map(s => {
                        const info = profile.detected[s.name];
                        const isReqGap = info.hits === 0 && reqSet.has(s.name);
                        const barWidth = info.hits > 0 ? info.score : (isReqGap ? 14 : 0);
                        const barCls = isReqGap ? 'ef-bar-fill gap' : 'ef-bar-fill';
                        const statusTxt = info.hits > 0 ? info.label : (isReqGap ? 'Target gap' : 'Optional');
                        return `
                            <div class="ef-skill-bar-row">
                                <div class="ef-skill-bar-label">
                                    <span>${escEf(s.name)}</span>
                                    <span>${escEf(statusTxt)}</span>
                                </div>
                                <div class="ef-bar-track">
                                    <div class="${barCls}" style="width:${barWidth}%;"></div>
                                </div>
                            </div>`;
                    }).join('');
                    return `
                        <div class="ef-domain-box">
                            <div class="ef-domain-title">
                                <span>${escEf(group.domain)}</span>
                                <span style="color:#D95300;">${matchedInDomain}/${group.skills.length}</span>
                            </div>
                            ${rows}
                        </div>`;
                }).join('');

                const covered = bench.required.filter(sk => profile.detected[sk] && profile.detected[sk].hits > 0);
                const missing = bench.required.filter(sk => !profile.detected[sk] || profile.detected[sk].hits === 0);
                const transferable = getTransferableFor(missing, profile.detected);
                const readinessPct = bench.required.length ? Math.round((covered.length / bench.required.length) * 100) : 0;

                const upskillTargets = [];
                const seenHref = new Set();
                missing.forEach(m => {
                    const link = UPSKILL_LINKS[m];
                    if (link && !seenHref.has(link.href)) {
                        seenHref.add(link.href);
                        upskillTargets.push({ skill: m, label: link.label, href: link.href });
                    }
                });

                bannerEl.innerHTML = `
                    <div>
                        <div style="font-size:0.78rem; font-weight:800; color:#0F172A; text-transform:uppercase; letter-spacing:0.04em;">
                            ${escEf(benchName)} &middot; <span style="color:#D95300;">${readinessPct}% covered</span>
                        </div>
                        <div style="font-size:0.76rem; color:#64748B; margin-top:2px;">Signals inferred from resume text, project highlights, and JIVA audit tags.</div>
                        <div class="ef-pill-list">
                            ${covered.length ? covered.map(s => `<span class="ef-chip matched">${escEf(s)}</span>`).join('') : '<span style="font-size:0.8rem;color:#64748B;">Paste your resume or stack above to detect covered skills.</span>'}
                            ${transferable.slice(0, 4).map(t => `<span class="ef-chip transfer" title="Transferable toward ${escEf(t.bridgesTo)}">${escEf(t.skill)} &rarr; ${escEf(t.bridgesTo)}</span>`).join('')}
                        </div>
                    </div>
                    <div>
                        <div style="font-size:0.78rem; font-weight:800; color:#0F172A; text-transform:uppercase; letter-spacing:0.04em;">
                            Priority Gaps (${missing.length})
                        </div>
                        <div style="font-size:0.76rem; color:#64748B; margin-top:2px;">Focus these skills next to unlock stronger role match scores.</div>
                        <div class="ef-pill-list">
                            ${missing.length ? missing.map(s => `<span class="ef-chip missing">${escEf(s)}</span>`).join('') : '<span class="ef-chip matched">All benchmark core skills detected</span>'}
                        </div>
                        ${upskillTargets.length ? `
                            <div class="ef-pill-list" style="margin-top:10px;">
                                ${upskillTargets.slice(0, 3).map(u => `<a href="${escEf(u.href)}" class="ef-chip action">Practice ${escEf(u.label)} &rarr;</a>`).join('')}
                            </div>
                        ` : ''}
                    </div>`;
            }

            function renderCareerPaths(profile) {
                const nodesEl = document.getElementById('efCareerNodes');
                const detailEl = document.getElementById('efCareerDetail');
                if (!nodesEl || !detailEl) return;

                const paths = getActiveCareerPaths();
                if (selectedCareerIdx < 0 || selectedCareerIdx >= paths.length) selectedCareerIdx = 1;

                nodesEl.innerHTML = paths.map((node, idx) => {
                    const hitCount = node.coreSkills.filter(s => profile.detected[s] && profile.detected[s].hits > 0).length;
                    const pct = Math.round((hitCount / node.coreSkills.length) * 100);
                    return `
                        <button type="button" class="ef-path-node ${idx === selectedCareerIdx ? 'active' : ''}" onclick="window.selectEfCareerNode(${idx})">
                            <span class="ef-path-stage">${escEf(node.stage)}</span>
                            <span class="ef-path-role">${escEf(node.role)}</span>
                            <span class="ef-path-meta">${escEf(node.horizon)} &middot; <strong style="color:${pct >= 70 ? '#0F766E' : '#D95300'};">${pct}% ready</strong></span>
                            <div class="ef-bar-track" style="margin-top:4px;">
                                <div class="ef-bar-fill" style="width:${pct}%;"></div>
                            </div>
                        </button>`;
                }).join('');

                const cur = paths[selectedCareerIdx];
                const have = cur.coreSkills.filter(s => profile.detected[s] && profile.detected[s].hits > 0);
                const bridge = cur.coreSkills.filter(s => !profile.detected[s] || profile.detected[s].hits === 0);
                const pct = Math.round((have.length / cur.coreSkills.length) * 100);

                detailEl.innerHTML = `
                    <div style="flex:1; min-width:250px;">
                        <span class="ef-kicker">${escEf(cur.stage)} &middot; ${pct}% Inferred Readiness</span>
                        <h3 style="margin:2px 0 6px; font-size:1.1rem; font-weight:800; color:#0F172A;">${escEf(cur.role)}</h3>
                        <p style="margin:0 0 10px; font-size:0.86rem; color:#334155; line-height:1.5;">${escEf(cur.summary)}</p>
                        <div style="font-size:0.76rem; font-weight:700; color:#475569; margin-bottom:4px;">BRIDGE SKILLS</div>
                        <div class="ef-pill-list" style="margin-top:0; margin-bottom:10px;">
                            ${have.map(s => `<span class="ef-chip matched">${escEf(s)}</span>`).join('')}
                            ${bridge.map(s => `<span class="ef-chip missing">+ ${escEf(s)}</span>`).join('')}
                        </div>
                        <div style="font-size:0.78rem; color:#0E1525; background:#FFFFFF; border:1px solid #FFD4B5; border-radius:8px; padding:9px 11px;">
                            <strong>Next project:</strong> ${escEf(cur.milestone)}
                        </div>
                    </div>
                    <div style="display:flex; flex-direction:column; gap:7px; min-width:190px;">
                        <button type="button" onclick="window.applyEfCareerTarget(${selectedCareerIdx})" style="background:#F26207; color:#FFFFFF; border:none; border-radius:8px; padding:8px 12px; font-size:0.78rem; font-weight:600; cursor:pointer; font-family:inherit;">
                            Use target &amp; load plan
                        </button>
                        <a href="mcp-hub.html" style="text-align:center; background:#FFFFFF; color:#0E1525; border:1px solid #CDD2DA; border-radius:8px; padding:7px 12px; font-size:0.77rem; font-weight:600; text-decoration:none;">
                            Open Pi Agent
                        </a>
                    </div>`;
            }

            function renderPipeline() {
                const container = document.getElementById('efPipelineContainer');
                if (!container) return;
                const items = loadPipeline();
                updatePipelineCounters(items.length);

                if (!items.length) {
                    container.innerHTML = `
                        <div style="text-align:center; padding:26px 16px; background:#F8FAFC; border:1px dashed #CBD5E1; border-radius:12px;">
                            <div style="font-size:0.92rem; font-weight:700; color:#0F172A; margin-bottom:4px;">No roles saved yet</div>
                            <div style="font-size:0.82rem; color:#64748B;">Click <strong>Save</strong> on any role inside Match Explorer or inside the Match Explainability drawer to track applications here.</div>
                        </div>`;
                    return;
                }

                const rows = items.map((item, idx) => {
                    const safeUrl = safeUrlEf(item.url);
                    const hasScore = typeof item.score === 'number' && !Number.isNaN(item.score);
                    const score = hasScore ? Math.max(0, Math.min(100, Math.round(item.score))) : null;
                    const stageOpts = STAGES.map(st => `<option value="${escEf(st)}" ${item.stage === st ? 'selected' : ''}>${escEf(st)}</option>`).join('');
                    return `
                        <tr>
                            <td>
                                <div style="font-weight:700; color:#0F172A;">${escEf(item.title)}</div>
                                <div style="font-size:0.76rem; color:#64748B;">${escEf(item.company)}${item.location ? ' &middot; ' + escEf(item.location) : ''}</div>
                            </td>
                            <td>
                                <span style="font-weight:700; color:${score === null ? '#667085' : (score >= 80 ? '#0F766E' : (score >= 65 ? '#D95300' : '#B45309'))};">${score !== null ? score + '%' : '&mdash;'}</span>
                            </td>
                            <td>
                                <select class="ef-stage-select" aria-label="Application stage" onchange="window.updateEfPipelineStage(${idx}, this.value)">${stageOpts}</select>
                            </td>
                            <td style="min-width:170px;">
                                <input type="text" value="${escEf(item.notes || '')}" placeholder="Add follow-up note..." onchange="window.updateEfPipelineNote(${idx}, this.value)" style="width:100%; padding:6px 9px; border:1px solid #E2E8F0; border-radius:8px; font-size:0.8rem; font-family:inherit;">
                            </td>
                            <td style="white-space:nowrap;">
                                ${safeUrl !== '#' ? `<a href="${escEf(safeUrl)}" target="_blank" rel="noopener noreferrer" style="color:#D95300; font-weight:600; font-size:0.74rem; text-decoration:none; margin-right:9px;">Apply</a>` : ''}
                                <button type="button" onclick="window.removeEfPipelineItem(${idx})" style="background:none; border:none; color:#64748B; font-size:0.78rem; font-weight:700; cursor:pointer; font-family:inherit;">Remove</button>
                            </td>
                        </tr>`;
                }).join('');

                container.innerHTML = `
                    <div style="overflow-x:auto;">
                        <table class="ef-pipeline-table">
                            <thead>
                                <tr>
                                    <th>Role &amp; Company</th>
                                    <th>Match</th>
                                    <th>Stage</th>
                                    <th>Notes</th>
                                    <th>Actions</th>
                                </tr>
                            </thead>
                            <tbody>${rows}</tbody>
                        </table>
                    </div>`;
            }

            window.setEfActiveNav = function(el) {
                document.querySelectorAll('.ef-nav-tab').forEach(t => t.classList.remove('active'));
                if (el) el.classList.add('active');
            };

            window.switchJivaView = function(viewKey, btnEl) {
                const valid = ['resume', 'jobs', 'skills', 'path', 'plan', 'debug', 'pipeline'];
                const view = valid.includes(viewKey) ? viewKey : 'resume';

                const tab = btnEl || document.querySelector(`.ef-nav-tab[data-jiva-view="${view}"]`);
                window.setEfActiveNav(tab);

                const resumeEl = document.getElementById('efViewResume');
                const resultsEl = document.getElementById('decisionResultsSection');
                const agentsEl = document.getElementById('jivaAutonomousAgents');
                const skillsEl = document.getElementById('efSkillsGapSection');
                const pathEl = document.getElementById('efCareerPathSection');
                const pipeEl = document.getElementById('efPipelineSection');

                if (resumeEl) resumeEl.classList.toggle('ef-view-hidden', view !== 'resume');
                if (resultsEl) resultsEl.classList.toggle('ef-view-hidden', view !== 'resume');
                const isAgentView = view === 'jobs' || view === 'plan' || view === 'debug';
                if (agentsEl) agentsEl.classList.toggle('ef-view-hidden', !isAgentView);
                if (skillsEl) skillsEl.classList.toggle('ef-view-hidden', view !== 'skills');
                if (pathEl) pathEl.classList.toggle('ef-view-hidden', view !== 'path');
                if (pipeEl) pipeEl.classList.toggle('ef-view-hidden', view !== 'pipeline');

                if (isAgentView && typeof window.switchJivaAgentTab === 'function') {
                    const map = { jobs: 'jobmatch', plan: 'roadmap', debug: 'debugger' };
                    window.switchJivaAgentTab(map[view], null);
                }

                try {
                    if (history && history.replaceState) {
                        history.replaceState(null, '', view === 'resume' ? location.pathname + location.search : '#' + view);
                    }
                } catch (e) {}
            };

            window.selectEfCareerNode = function(idx) {
                selectedCareerIdx = idx;
                renderCareerPaths(parseProfileSkills());
            };

            window.applyEfCareerTarget = function(idx) {
                const node = getActiveCareerPaths()[idx];
                if (!node) return;
                const roleSel = document.getElementById('targetRole');
                if (roleSel && node.targetSelect) {
                    const matchOpt = Array.from(roleSel.options).find(o => o.value === node.targetSelect);
                    if (matchOpt) roleSel.value = node.targetSelect;
                }
                if (typeof window.switchJivaView === 'function') {
                    window.switchJivaView('plan');
                }
                const trackBtn = document.querySelector(`.jiva-rm-track[data-jiva-track="${node.track}"]`);
                if (typeof window.selectJivaRoadmapTrack === 'function' && trackBtn) {
                    window.selectJivaRoadmapTrack(node.track, trackBtn);
                }
                notifyEf(`Target set to ${node.role}. Plan updated.`, 'info');
            };

            window.refreshEightfoldIntelligence = function() {
                const profile = parseProfileSkills();
                const matches = Array.isArray(window.__efLatestMatchResults) ? window.__efLatestMatchResults : [];

                const kpiMatches = document.getElementById('efKpiMatches');
                const kpiSkills = document.getElementById('efKpiSkills');
                const kpiAvg = document.getElementById('efKpiAvg');

                if (kpiSkills) kpiSkills.textContent = String(profile.totalSkills);

                const scored = matches
                    .map(r => (r && r.match && typeof r.match.matchScore === 'number') ? Math.max(0, Math.min(100, Math.round(r.match.matchScore))) : null)
                    .filter(s => s !== null);

                if (scored.length > 0) {
                    const strongCount = scored.filter(s => s >= 75).length;
                    const avg = Math.round(scored.reduce((a, b) => a + b, 0) / scored.length);
                    if (kpiMatches) kpiMatches.textContent = `${strongCount}/${scored.length}`;
                    if (kpiAvg) kpiAvg.textContent = `${avg}%`;
                } else {
                    if (kpiMatches) kpiMatches.textContent = '--';
                    if (kpiAvg) kpiAvg.textContent = '--%';
                }

                renderSkillsGraph(profile);
                renderCareerPaths(profile);
                renderPipeline();
            };

            window.openEfMatchDrawer = function(encoded) {
                let item;
                try { item = JSON.parse(decodeURIComponent(encoded)); } catch (e) { return; }
                const { job, match } = item || {};
                if (!job) return;

                const drawer = document.getElementById('efMatchDrawer');
                const backdrop = document.getElementById('efDrawerBackdrop');
                const titleEl = document.getElementById('efDrawerTitle');
                const subEl = document.getElementById('efDrawerSub');
                const bodyEl = document.getElementById('efDrawerBody');
                if (!drawer || !backdrop || !bodyEl) return;

                lastDrawerFocus = document.activeElement;

                const rawScore = (match && typeof match.matchScore === 'number') ? match.matchScore : null;
                const score = rawScore !== null ? Math.max(0, Math.min(100, Math.round(rawScore))) : null;
                const circ = 2 * Math.PI * 34;
                const dash = score !== null ? ((score / 100) * circ).toFixed(1) : '0';
                const ringColor = score === null ? '#CDD2DA' : (score >= 80 ? '#0F766E' : (score >= 65 ? '#F26207' : '#D97706'));
                const tier = score === null ? 'Not scored yet' : (score >= 80 ? 'Strong match' : (score >= 65 ? 'Decent match' : 'Low overlap'));

                const profile = parseProfileSkills();
                const matchedSkills = Array.isArray(match && match.matchedSkills) ? match.matchedSkills : [];
                const highlightedProjects = Array.isArray(match && match.highlightedProjects) ? match.highlightedProjects : [];

                // Prefer real backend gapSkills (or missingSkills), falling back to taxonomy inference from job text
                const apiGaps = Array.isArray(match && match.gapSkills)
                    ? match.gapSkills
                    : (Array.isArray(match && match.missingSkills) ? match.missingSkills : []);
                let missingSkills = apiGaps.slice();
                if (!missingSkills.length) {
                    const jobBlob = [job.title, job.description, Array.isArray(job.tags) ? job.tags.join(' ') : job.tags, job.skills].filter(Boolean).join(' ');
                    const matchedLower = new Set(matchedSkills.map(s => String(s).toLowerCase()));
                    SKILL_DOMAINS.forEach(group => {
                        group.skills.forEach(s => {
                            if (s.re.test(jobBlob) && !matchedLower.has(s.name.toLowerCase()) && profile.detected[s.name].hits === 0) {
                                missingSkills.push(s.name);
                            }
                        });
                    });
                }
                const transferable = getTransferableFor(missingSkills, profile.detected);
                const safeUrl = safeUrlEf(job.url);
                const reEncoded = encodeURIComponent(JSON.stringify({ job, match })).replace(/'/g, '%27');

                const upskillHtml = missingSkills
                    .map(s => UPSKILL_LINKS[s] ? `<a href="${escEf(UPSKILL_LINKS[s].href)}" class="ef-chip action">Learn ${escEf(s)} &rarr;</a>` : '')
                    .filter(Boolean)
                    .slice(0, 4)
                    .join('');

                if (titleEl) titleEl.textContent = job.title || 'Role Match Breakdown';
                if (subEl) subEl.textContent = [job.company, job.salary || job.location || 'India'].filter(Boolean).join(' · ');

                bodyEl.innerHTML = `
                    <div class="ef-explain-score-box">
                        <div class="ef-match-ring lg">
                            <svg viewBox="0 0 80 80">
                                <circle cx="40" cy="40" r="34" fill="none" stroke="#E2E8F0" stroke-width="6"></circle>
                                <circle cx="40" cy="40" r="34" fill="none" stroke="${ringColor}" stroke-width="6" stroke-linecap="round" stroke-dasharray="${dash} ${circ.toFixed(1)}"></circle>
                            </svg>
                            <span>${score !== null ? score + '%' : '--'}</span>
                        </div>
                        <div style="flex:1; min-width:0;">
                            <div style="font-size:0.95rem; font-weight:800; color:#0F172A; margin-bottom:4px;">${escEf(tier)}</div>
                            <div style="font-size:0.82rem; color:#334155; line-height:1.45;">${escEf((match && match.reasoning) || 'Add your skills or resume and refresh matches to calculate keyword overlap for this role.')}</div>
                        </div>
                    </div>

                    <div>
                        <div style="font-size:0.75rem; font-weight:800; text-transform:uppercase; letter-spacing:0.04em; color:#0F172A;">Matched Skills</div>
                        <div class="ef-pill-list">
                            ${matchedSkills.length ? matchedSkills.map(s => `<span class="ef-chip matched">${escEf(s)}</span>`).join('') : '<span style="font-size:0.82rem;color:#64748B;">No exact tag overlap returned by matcher.</span>'}
                        </div>
                    </div>

                    ${highlightedProjects.length ? `
                    <div>
                        <div style="font-size:0.75rem; font-weight:800; text-transform:uppercase; letter-spacing:0.04em; color:#0F172A;">Relevant Projects Cited</div>
                        <div class="ef-pill-list">
                            ${highlightedProjects.map(p => `<span class="ef-chip action">${escEf(p)}</span>`).join('')}
                        </div>
                    </div>` : ''}

                    ${transferable.length ? `
                    <div>
                        <div style="font-size:0.75rem; font-weight:800; text-transform:uppercase; letter-spacing:0.04em; color:#0F172A;">Transferable / Adjacent Skills</div>
                        <div class="ef-pill-list">
                            ${transferable.map(t => `<span class="ef-chip transfer">${escEf(t.skill)} &rarr; ${escEf(t.bridgesTo)}</span>`).join('')}
                        </div>
                    </div>` : ''}

                    <div>
                        <div style="font-size:0.68rem; font-weight:700; text-transform:uppercase; letter-spacing:0.04em; color:#0E1525;">Missing skills &mdash; click to simulate</div>
                        <div style="font-size:0.71rem; color:#667085; margin-top:2px;">Adds the skill to your stack and re-runs the real score live.</div>
                        <div class="ef-pill-list">
                            ${missingSkills.length ? missingSkills.map(s => `<button type="button" class="ef-chip sim-btn" data-ef-job="${reEncoded}" data-ef-skill="${escEf(s)}" onclick="window.simulateEfSkillGap(this)">+ ${escEf(s)}</button>`).join('') : '<span class="ef-chip matched">No missing taxonomy keywords</span>'}
                        </div>
                        ${upskillHtml ? `<div class="ef-pill-list" style="margin-top:7px;">${upskillHtml}</div>` : ''}
                    </div>

                    ${match && match.coverLetter ? `
                    <div>
                        <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:4px;">
                            <label for="efDrawerCoverLetter" style="font-size:0.68rem; font-weight:700; text-transform:uppercase; letter-spacing:0.04em; color:#0E1525;">Cover letter</label>
                            <button type="button" onclick="window.copyEfText('efDrawerCoverLetter')" style="background:none; border:none; color:#D95300; font-size:0.73rem; font-weight:600; cursor:pointer; font-family:inherit;">Copy</button>
                        </div>
                        <textarea id="efDrawerCoverLetter" readonly style="width:100%; min-height:96px; border:1px solid #CDD2DA; border-radius:8px; padding:9px; font-size:0.78rem; font-family:inherit; color:#0E1525; line-height:1.45;">${escEf(match.coverLetter)}</textarea>
                    </div>` : ''}

                    ${match && match.referralPitch ? `
                    <div>
                        <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:4px;">
                            <label for="efDrawerReferral" style="font-size:0.68rem; font-weight:700; text-transform:uppercase; letter-spacing:0.04em; color:#0E1525;">Referral note</label>
                            <button type="button" onclick="window.copyEfText('efDrawerReferral')" style="background:none; border:none; color:#D95300; font-size:0.73rem; font-weight:600; cursor:pointer; font-family:inherit;">Copy</button>
                        </div>
                        <textarea id="efDrawerReferral" readonly style="width:100%; min-height:60px; border:1px solid #CDD2DA; border-radius:8px; padding:9px; font-size:0.78rem; font-family:inherit; color:#0E1525; line-height:1.45;">${escEf(match.referralPitch)}</textarea>
                    </div>` : ''}

                    <div style="display:flex; gap:7px; flex-wrap:wrap; padding-top:8px; border-top:1px solid #E4E7EC;">
                        <button type="button" onclick="window.copyEfPiPrompt('${reEncoded}')" style="background:#FFF4EC; color:#C2410C; border:1px solid #FFD4B5; border-radius:8px; padding:8px 11px; font-size:0.76rem; font-weight:600; cursor:pointer; font-family:inherit;">Copy Pi prompt</button>
                        <button type="button" onclick="window.saveJobToEfPipeline('${reEncoded}')" style="flex:1; min-width:96px; background:#FFFFFF; color:#0E1525; border:1px solid #CDD2DA; border-radius:8px; padding:8px 11px; font-size:0.76rem; font-weight:600; cursor:pointer; font-family:inherit;">Save</button>
                        <a href="${escEf(safeUrl)}" target="_blank" rel="noopener noreferrer" style="flex:1; min-width:96px; text-align:center; background:#0E1525; color:#FFFFFF; text-decoration:none; border-radius:8px; padding:8px 11px; font-size:0.76rem; font-weight:600;">Apply</a>
                    </div>
                    <div style="font-size:0.71rem; color:#667085; text-align:center;">
                        Need a pitch deck too? <a href="mcp-hub.html" style="color:#D95300; font-weight:600; text-decoration:none;">Open Pi Agent &rarr;</a>
                    </div>
                `;

                backdrop.classList.add('open');
                drawer.classList.add('open');
                drawer.setAttribute('aria-hidden', 'false');
                document.body.style.overflow = 'hidden';
                const closeBtn = drawer.querySelector('.ef-drawer-close');
                if (closeBtn) closeBtn.focus();
            };

            window.closeEfMatchDrawer = function() {
                const drawer = document.getElementById('efMatchDrawer');
                const backdrop = document.getElementById('efDrawerBackdrop');
                if (drawer) {
                    drawer.classList.remove('open');
                    drawer.setAttribute('aria-hidden', 'true');
                }
                if (backdrop) backdrop.classList.remove('open');
                document.body.style.overflow = '';
                if (lastDrawerFocus && typeof lastDrawerFocus.focus === 'function') {
                    try { lastDrawerFocus.focus(); } catch (e) {}
                }
            };

            window.copyEfText = function(id) {
                const el = document.getElementById(id);
                if (!el) return;
                const val = el.value || '';
                if (navigator.clipboard && navigator.clipboard.writeText) {
                    navigator.clipboard.writeText(val).then(() => notifyEf('Copied to clipboard.', 'info')).catch(() => {
                        el.select();
                        document.execCommand('copy');
                        notifyEf('Copied to clipboard.', 'info');
                    });
                } else {
                    el.select();
                    document.execCommand('copy');
                    notifyEf('Copied to clipboard.', 'info');
                }
            };

            window.saveJobToEfPipeline = function(encoded) {
                let item;
                try { item = JSON.parse(decodeURIComponent(encoded)); } catch (e) { return; }
                const { job, match } = item || {};
                if (!job) return;
                const url = safeUrlEf(job.url);
                const key = url !== '#' ? url : `${job.company || ''}::${job.title || ''}`;
                const list = loadPipeline();
                if (list.some(x => x.key === key)) {
                    notifyEf(`${job.title} is already in your pipeline.`, 'info');
                    return;
                }
                list.unshift({
                    key,
                    title: job.title || 'Untitled Role',
                    company: job.company || 'Company',
                    location: job.salary || job.location || '',
                    url: url !== '#' ? url : '',
                    score: (match && typeof match.matchScore === 'number') ? Math.max(0, Math.min(100, Math.round(match.matchScore))) : null,
                    stage: 'Saved',
                    notes: '',
                    savedAt: new Date().toISOString()
                });
                savePipeline(list);
                renderPipeline();
                notifyEf(`Saved ${job.title} to My Talent Pipeline.`, 'info');
            };

            window.updateEfPipelineStage = function(idx, stage) {
                const list = loadPipeline();
                if (!list[idx] || !STAGES.includes(stage)) return;
                list[idx].stage = stage;
                savePipeline(list);
            };

            window.updateEfPipelineNote = function(idx, note) {
                const list = loadPipeline();
                if (!list[idx]) return;
                list[idx].notes = String(note || '').slice(0, 300);
                savePipeline(list);
            };

            window.removeEfPipelineItem = function(idx) {
                const list = loadPipeline();
                if (!list[idx]) return;
                list.splice(idx, 1);
                savePipeline(list);
                renderPipeline();
            };

            window.clearEfPipeline = function() {
                if (!loadPipeline().length) return;
                savePipeline([]);
                renderPipeline();
                notifyEf('Pipeline cleared.', 'info');
            };

            window.simulateEfSkillGap = async function(btnEl) {
                if (!btnEl) return;
                const skill = btnEl.getAttribute('data-ef-skill') || '';
                const encoded = btnEl.getAttribute('data-ef-job') || '';
                let item;
                try { item = JSON.parse(decodeURIComponent(encoded)); } catch (e) { return; }
                const job = item && item.job;
                if (!job || !skill) return;

                const skillsEl = document.getElementById('jivaMatchSkills');
                if (skillsEl) {
                    const cur = skillsEl.value.split(',').map(s => s.trim()).filter(Boolean);
                    if (!cur.some(s => s.toLowerCase() === skill.toLowerCase())) {
                        cur.push(skill);
                        skillsEl.value = cur.join(', ');
                    }
                }
                btnEl.disabled = true;
                btnEl.textContent = 'Rescoring...';

                try {
                    const csrfMatch = document.cookie.match(/(^|;\s*)techIndroCsrf=([^;]+)/);
                    let csrf = csrfMatch ? decodeURIComponent(csrfMatch[2]) : '';
                    if (!csrf) {
                        const cr = await fetch('/api/csrf-token', { credentials: 'include' });
                        const cd = await cr.json();
                        csrf = cd.csrfToken || '';
                    }
                    const mr = await fetch('/api/agents/job-match', {
                        method: 'POST',
                        credentials: 'include',
                        headers: { 'Content-Type': 'application/json', 'X-CSRF-Token': csrf },
                        body: JSON.stringify({
                            job,
                            candidateProfile: {
                                name: (document.getElementById('candidateName')?.value || '').trim(),
                                skills: skillsEl ? skillsEl.value.trim() : skill,
                                projects: (document.getElementById('jivaMatchProjects')?.value || '').trim()
                            }
                        })
                    });
                    const md = await mr.json();
                    if (mr.ok && md && md.match) {
                        const updated = encodeURIComponent(JSON.stringify({ job, match: md.match })).replace(/'/g, '%27');
                        window.openEfMatchDrawer(updated);
                        if (typeof window.loadJivaAgentJobs === 'function') window.loadJivaAgentJobs();
                        notifyEf(`Added "${skill}" and rescored.`, 'info');
                    } else {
                        btnEl.disabled = false;
                        btnEl.textContent = '+ ' + skill;
                        notifyEf((md && md.error) || 'Could not rescore right now.', 'warn');
                    }
                } catch (e) {
                    btnEl.disabled = false;
                    btnEl.textContent = '+ ' + skill;
                    notifyEf('Could not rescore right now.', 'warn');
                }
            };

            window.copyEfPiPrompt = function(encoded) {
                let item;
                try { item = JSON.parse(decodeURIComponent(encoded)); } catch (e) { return; }
                const job = item && item.job;
                if (!job) return;
                const skills = (document.getElementById('jivaMatchSkills')?.value || '').trim();
                const prompt = `Draft a short cold email, LinkedIn referral note, and 3-slide pitch deck for ${job.title || 'this role'} at ${job.company || 'the company'}.${skills ? ` My skills: ${skills}.` : ''}`;
                if (navigator.clipboard && navigator.clipboard.writeText) {
                    navigator.clipboard.writeText(prompt).then(() => notifyEf('Prompt copied. Paste it in Pi Agent.', 'info')).catch(() => notifyEf('Copy failed — open Pi Agent manually.', 'warn'));
                } else {
                    notifyEf('Clipboard unavailable — open Pi Agent manually.', 'warn');
                }
            };

            window.exportEfPipelineCsv = function() {
                const items = loadPipeline();
                if (!items.length) {
                    notifyEf('Save a role first before exporting CSV.', 'info');
                    return;
                }
                const csvCell = (val) => {
                    let s = String(val == null ? '' : val).replace(/\r?\n/g, ' ');
                    if (/^[=+\-@\t\r]/.test(s)) s = "'" + s;
                    return '"' + s.replace(/"/g, '""') + '"';
                };
                const header = ['Title', 'Company', 'Location', 'Match %', 'Stage', 'Notes', 'URL', 'Saved At'];
                const lines = [header.map(csvCell).join(',')];
                items.forEach(it => {
                    lines.push([
                        it.title, it.company, it.location,
                        typeof it.score === 'number' ? it.score : '',
                        it.stage, it.notes, it.url, it.savedAt
                    ].map(csvCell).join(','));
                });
                const blob = new Blob([lines.join('\n')], { type: 'text/csv;charset=utf-8;' });
                const url = URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.href = url;
                a.download = 'jiva-saved-roles.csv';
                document.body.appendChild(a);
                a.click();
                a.remove();
                setTimeout(() => URL.revokeObjectURL(url), 1000);
                notifyEf(`Exported ${items.length} role(s) to CSV.`, 'info');
            };

            function debounce(fn, ms) {
                let timer;
                return function() {
                    clearTimeout(timer);
                    timer = setTimeout(fn, ms);
                };
            }

            window.addEventListener('keydown', function(e) {
                if (e.key === 'Escape') {
                    const drawer = document.getElementById('efMatchDrawer');
                    if (drawer && drawer.classList.contains('open')) window.closeEfMatchDrawer();
                }
            });

            window.addEventListener('resize', debounce(syncSubnavOffset, 120));

            window.addEventListener('DOMContentLoaded', function() {
                syncSubnavOffset();
                const hashView = (location.hash || '').replace('#', '').toLowerCase();
                if (['resume', 'jobs', 'skills', 'path', 'plan', 'debug', 'pipeline'].includes(hashView)) {
                    window.switchJivaView(hashView);
                } else {
                    window.switchJivaView('resume');
                }
                const debouncedRefresh = debounce(window.refreshEightfoldIntelligence, 200);
                ['resumeText', 'jivaMatchSkills', 'jivaMatchProjects'].forEach(id => {
                    const el = document.getElementById(id);
                    if (el) el.addEventListener('input', debouncedRefresh);
                });
                window.refreshEightfoldIntelligence();
            });
        })();
