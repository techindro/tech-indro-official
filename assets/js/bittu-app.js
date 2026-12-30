// --- 1. Sound Synthesizer (Web Audio API) ---
        let soundEnabled = true;
        let audioCtx = null;

        function getAudioContext() {
            if (!audioCtx) {
                const AudioCtx = window.AudioContext || window.webkitAudioContext;
                if (AudioCtx) audioCtx = new AudioCtx();
            }
            if (audioCtx && audioCtx.state === 'suspended') {
                audioCtx.resume();
            }
            return audioCtx;
        }

        function playTone(freq, type, duration, delay = 0) {
            if (!soundEnabled) return;
            try {
                const ctx = getAudioContext();
                if (!ctx) return;
                const osc = ctx.createOscillator();
                const gain = ctx.createGain();
                osc.type = type;
                osc.frequency.setValueAtTime(freq, ctx.currentTime + delay);
                gain.gain.setValueAtTime(0.18, ctx.currentTime + delay);
                gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + delay + duration);
                osc.connect(gain);
                gain.connect(ctx.destination);
                osc.start(ctx.currentTime + delay);
                osc.stop(ctx.currentTime + delay + duration);
            } catch (e) {}
        }

        function playSuccessSound() {
            playTone(523.25, 'triangle', 0.15, 0);
            playTone(659.25, 'triangle', 0.15, 0.1);
            playTone(783.99, 'triangle', 0.18, 0.2);
            playTone(1046.50, 'sine', 0.35, 0.3);
        }

        function playWrongSound() {
            playTone(240, 'sawtooth', 0.18, 0);
            playTone(180, 'sawtooth', 0.28, 0.12);
        }

        function playFanfareSound() {
            playTone(523.25, 'triangle', 0.15, 0);
            playTone(659.25, 'triangle', 0.15, 0.12);
            playTone(783.99, 'triangle', 0.15, 0.24);
            playTone(1046.50, 'sine', 0.45, 0.36);
            playTone(1318.51, 'sine', 0.6, 0.55);
        }

        function toggleSound() {
            soundEnabled = !soundEnabled;
            const icon = document.getElementById('soundIcon');
            if (icon) {
                icon.setAttribute('data-lucide', soundEnabled ? 'volume-2' : 'volume-x');
                if (window.lucide) lucide.createIcons();
            }
        }

        // --- 2. Mascot System & Voice ---
        const MASCOTS = {
            motu: {
                id: 'motu',
                name: 'Bittu',
                role: 'chai Lover & Coding Hero',
                avatar: 'assets/bittu-character.jpg',
                pitch: 1.05,
                rate: 0.95,
                quotes: [
                    "Khaali pet mere dimaag ki batti nahi jalti! chai khao aur code banao!",
                    "Wah Chittu! Kya mast program banaya hai, Ek cup Chai to banti hai !",
                    "Mera dimaag chal gaya! Ekdum correct answer!",
                    "Daily streak banaye rakho aur Bittu ke sath coding master bano!"
                ]
            },
            patlu: {
                id: 'patlu',
                name: 'Chittu',
                role: 'Logic & Algorithm Mastermind',
                avatar: 'assets/chittu-character.jpg',
                pitch: 1.25,
                rate: 1.0,
                quotes: [
                    "Idea! Coding problem ka smart algorithm mil gaya!",
                    "Bittu, code hamesha dimaag aur logic se chalta hai, chai se nahi!",
                    "Shabaash! Perfect syntax, time complexity O(1)!",
                    "Clean code is poetry. Har bug ka solution Chittu ke paas hai!"
                ]
            },
            john: {
                id: 'john',
                name: 'Rocky Bhaiya',
                role: 'Ultimate Bug Buster & Don',
                avatar: 'assets/rocky-bhaiya.jpg',
                pitch: 0.82,
                rate: 0.9,
                quotes: [
                    "John banega sabse bada Coder Don! Ha ha ha!",
                    "Mere hote huye koi syntax error chhu nahi sakta!",
                    "O number 1, number 2! Dekho kaisa zabardast code likha hai!",
                    "Turkpur ka sabse shaana programmer hu main!"
                ]
            },
            chingam: {
                id: 'chingam',
                name: 'Hawa Singh',
                role: 'Law & Syntax Enforcement Officer',
                avatar: 'assets/hawa-singh.jpg',
                pitch: 0.95,
                rate: 1.05,
                quotes: [
                    "Hawa Singh ke chakkal se bachna yamraj ke bas ka bhi nahi hai!",
                    "Kanoon aur Syntax todne walo ko Hawa Singh seedha jail bhejega!",
                    "Kamaal kar ditta! Ekdum bullet-speed me code solve kar ditta!",
                    "Thaaen! Ek goli me saare bugs dher kar diye!"
                ]
            },
            professor: {
                name: 'Professor Bug',
                role: 'AI & Debugging Scientist',
                avatar: 'assets/professor-bug.jpg',
                pitch: 1.0,
                rate: 1.0,
                quotes: [
                    "Har bug ek naya experiment hai, chalo ise root-cause se fix karein!",
                    "Algorithm aur AI logic dono ekdum crystal clear hone chahiye!",
                    "Eureka! Tumhara code bilkul O(1) perfection se chal raha hai!",
                    "Debugging hi asli engineering hai — keep building!"
                ]
            }
        };

        let currentMascotKey = localStorage.getItem('bittu_mascot') || 'motu';
        if (!MASCOTS[currentMascotKey]) currentMascotKey = 'motu';
        let isUserPro = localStorage.getItem('bittu_is_pro') === 'true';

        function updateMascotUI() {
            const m = MASCOTS[currentMascotKey] || MASCOTS.motu;
            const img = document.getElementById('sidebarMascotImg');
            if (img) img.src = m.avatar;
            const name = document.getElementById('sidebarMascotName');
            if (name) name.innerText = m.name;
            const role = document.getElementById('sidebarMascotRole');
            if (role) role.innerText = m.role;
            const quoteEl = document.getElementById('mascotQuote');
            if (quoteEl) {
                const randomQ = m.quotes[Math.floor(Math.random() * m.quotes.length)];
                quoteEl.innerText = `"${randomQ}"`;
            }
            document.querySelectorAll('.mascot-choice-card').forEach(c => {
                c.classList.remove('selected');
                const onclickAttr = c.getAttribute('onclick') || '';
                if (onclickAttr.includes(`'${currentMascotKey}'`)) {
                    c.classList.add('selected');
                }
            });
        }

        function triggerMascotCheer() {
            playSuccessSound();
            const quoteEl = document.getElementById('mascotQuote');
            const m = MASCOTS[currentMascotKey] || MASCOTS.motu;
            const randomQ = m.quotes[Math.floor(Math.random() * m.quotes.length)];
            if (quoteEl) quoteEl.innerText = `"${randomQ}"`;
            if (window.confetti) {
                confetti({ particleCount: 30, spread: 60, origin: { x: 0.85, y: 0.4 } });
            }
        }

        function speakMascotQuote() {
            if ('speechSynthesis' in window) {
                window.speechSynthesis.cancel();
                const m = MASCOTS[currentMascotKey] || MASCOTS.motu;
                const quoteText = document.getElementById('mascotQuote').innerText;
                const cleanText = quoteText.replace(/["\uD800-\uDFFF].*/g, '').trim();
                const utter = new SpeechSynthesisUtterance(cleanText);
                utter.rate = m.rate || 0.95;
                utter.pitch = m.pitch || 1.1;
                const femaleVoice = typeof window.getTechIndroFemaleVoice === 'function' ?
                    window.getTechIndroFemaleVoice('hi-IN') : null;
                if (femaleVoice) utter.voice = femaleVoice;
                window.speechSynthesis.speak(utter);
            }
        }

        function openCompanionModal() { document.getElementById('companionModal').classList.add('active'); }
        function closeCompanionModal() { document.getElementById('companionModal').classList.remove('active'); }

        function pickMascot(key) {
            currentMascotKey = key;
            localStorage.setItem('bittu_mascot', key);
            document.querySelectorAll('.mascot-choice-card').forEach(c => c.classList.remove('selected'));
            if (event && event.currentTarget) {
                event.currentTarget.classList.add('selected');
            }
            updateMascotUI();
        }

        // --- 3. MULTI-UNIT CURRICULUM DATA (UNIT 1 FREE, REST PAID) ---
        const COURSES = {
    "python": {
        "id": "python",
        "name": "Python",
        "icon": "<i data-lucide=\"terminal\" style=\"width: 18px; height: 18px; color: #0284c7;\"></i>",
        "units": [
            {
                "unitNumber": 1,
                "isPaid": false,
                "title": "Unit 1: Python Basics & Screen Output",
                "desc": "Master print(), text display, comments, and strings with Bittu & Chittu!",
                "guide": "<h4>Unit 1: Python Basics</h4><p>Use <code>print(\"Text\")</code> to display information. Comments start with <code>#</code>.</p>",
                "lessons": [
                    {
                        "id": "py-u1-1",
                        "title": "Say Hello to Python",
                        "type": "arrange",
                        "prompt": "Arrange the code blocks to print \"Hello World\" in Python:",
                        "dialogText": "Bittu says: Khaali pet dimaag nahi chalta, let us take the first coding step!",
                        "codeSnippet": null,
                        "blocks": [
                            "print(",
                            "\"Hello World\"",
                            ")",
                            "echo",
                            "console.log"
                        ],
                        "correctOrder": [
                            "print(",
                            "\"Hello World\"",
                            ")"
                        ],
                        "explanation": "In Python, print() is the built-in function to display text on screen."
                    },
                    {
                        "id": "py-u1-2",
                        "title": "Printing Integers",
                        "type": "fill_blank",
                        "prompt": "Complete the statement to print number 100 without quotes:",
                        "dialogText": "Chittu displays the number of chai baked by Bittu:",
                        "codeSnippet": "print(_____)",
                        "options": [
                            "100",
                            "\"100\"",
                            "int(null)",
                            "print"
                        ],
                        "correctAnswer": "100",
                        "explanation": "Numbers in Python do not require quotes. Raw numbers like 100 are treated as integers."
                    },
                    {
                        "id": "py-u1-3",
                        "title": "Single-Line Comments",
                        "type": "choice",
                        "prompt": "Which symbol is used to write a single-line comment in Python?",
                        "dialogText": "Hawa Singh adds secret police notes that Python ignores during execution:",
                        "codeSnippet": "# This is a note for developers\nprint(\"Patrol active\")",
                        "options": [
                            "# (Hash)",
                            "// (Double Slash)",
                            "/* (Block)",
                            "<!-- (HTML)"
                        ],
                        "correctAnswer": "# (Hash)",
                        "explanation": "Python uses the \"#\" hash symbol for single-line comments."
                    },
                    {
                        "id": "py-u1-4",
                        "title": "String Concatenation",
                        "type": "arrange",
                        "prompt": "Assemble code to join and print \"Bittu \" and \"Chittu\":",
                        "dialogText": "Bring the two best friends together using the string concatenation operator (+):",
                        "codeSnippet": null,
                        "blocks": [
                            "print(",
                            "\"Bittu \"",
                            "+ \"Chittu\"",
                            ")",
                            "join("
                        ],
                        "correctOrder": [
                            "print(",
                            "\"Bittu \"",
                            "+ \"Chittu\"",
                            ")"
                        ],
                        "explanation": "The + operator concatenates strings end-to-end."
                    },
                    {
                        "id": "py-u1-5",
                        "title": "Print Separator Parameter",
                        "type": "fill_blank",
                        "prompt": "Complete the separator parameter to print items separated by a comma & space:",
                        "dialogText": "Dr. Jhatka separates test ingredients on a single line:",
                        "codeSnippet": "print(\"chai\", \"Chutney\", sep=\"_____\")",
                        "options": [
                            ", ",
                            "---",
                            "nl",
                            "tab"
                        ],
                        "correctAnswer": ", ",
                        "explanation": "The sep parameter defines the character sequence inserted between printed arguments."
                    },
                    {
                        "id": "py-u1-6",
                        "title": "Newline Escape Sequence",
                        "type": "choice",
                        "prompt": "Which escape character sequence creates a new line in printed output?",
                        "dialogText": "Bittu prints item names on separate lines:",
                        "codeSnippet": "print(\"chai\\nJalebi\")",
                        "options": [
                            "\\n",
                            "\\t",
                            "\\r",
                            "\\b"
                        ],
                        "correctAnswer": "\\n",
                        "explanation": "\\n represents a newline character in string literals."
                    },
                    {
                        "id": "py-u1-7",
                        "title": "Print End Parameter",
                        "type": "fill_blank",
                        "prompt": "Parameter used to keep subsequent print() calls on the same line:",
                        "dialogText": "Chittu joins multiple calculations smoothly:",
                        "codeSnippet": "print(\"Furfuri\", _____=\" \")",
                        "options": [
                            "end",
                            "stop",
                            "sep",
                            "finish"
                        ],
                        "correctAnswer": "end",
                        "explanation": "By default print ends with \\n; passing end=\" \" replaces the trailing newline with a space."
                    },
                    {
                        "id": "py-u1-8",
                        "title": "Arithmetic in Print",
                        "type": "arrange",
                        "prompt": "Arrange the code to print the arithmetic sum of 10 and 5:",
                        "dialogText": "Bittu calculates party food totals right inside print():",
                        "codeSnippet": null,
                        "blocks": [
                            "print(",
                            "10 + 5",
                            ")",
                            "math.eval",
                            "=\"15\""
                        ],
                        "correctOrder": [
                            "print(",
                            "10 + 5",
                            ")"
                        ],
                        "explanation": "Expressions inside print() evaluate first; 10 + 5 computes to 15."
                    },
                    {
                        "id": "py-u1-9",
                        "title": "String Repetition",
                        "type": "choice",
                        "prompt": "What will be the output of print(\"5\" * 3) in Python?",
                        "dialogText": "Notice carefully: \"5\" is a string, not an integer!",
                        "codeSnippet": "print(\"5\" * 3)",
                        "options": [
                            "\"555\"",
                            "15",
                            "Error",
                            "53"
                        ],
                        "correctAnswer": "\"555\"",
                        "explanation": "Multiplying a string repeats it. \"5\" * 3 results in \"555\"."
                    },
                    {
                        "id": "py-u1-10",
                        "title": "Unit 1 Boss Challenge",
                        "type": "fill_blank",
                        "prompt": "Complete the core function call to print \"Mission Complete!\":",
                        "dialogText": "Rocky Bhaiya admits defeat if you nail this final starter command!",
                        "codeSnippet": "_____(\"Mission Complete!\")",
                        "options": [
                            "print",
                            "echo",
                            "display",
                            "write"
                        ],
                        "correctAnswer": "print",
                        "explanation": "print() is Python's universal screen output command."
                    }
                ]
            },
            {
                "unitNumber": 2,
                "isPaid": true,
                "title": "Unit 2: Variables, Types & Typecasting",
                "desc": "Master integers, floats, strings, booleans, and type conversion.",
                "guide": "<h4>Unit 2: Variables & Types</h4><p>Variables store values. Use <code>type()</code> to inspect and <code>int()</code>, <code>str()</code> to cast.</p>",
                "lessons": [
                    {
                        "id": "py-u2-1",
                        "title": "Assigning a String Variable",
                        "type": "fill_blank",
                        "prompt": "Complete the variable declaration to assign Bittu to hero:",
                        "dialogText": "Store the hero's name in memory:",
                        "codeSnippet": "_____ = \"Bittu\"",
                        "options": [
                            "hero",
                            "print()",
                            "123",
                            "def"
                        ],
                        "correctAnswer": "hero",
                        "explanation": "Variable names start with letters or underscores."
                    },
                    {
                        "id": "py-u2-2",
                        "title": "Floating-Point Numbers",
                        "type": "choice",
                        "prompt": "What data type represents decimal numbers like 15.50 in Python?",
                        "dialogText": "Track chai prices with decimal accuracy:",
                        "codeSnippet": "price = 15.50",
                        "options": [
                            "float",
                            "int",
                            "decimal_type",
                            "str"
                        ],
                        "correctAnswer": "float",
                        "explanation": "In Python, real numbers with fractional decimal points are floats."
                    },
                    {
                        "id": "py-u2-3",
                        "title": "Checking Types with type()",
                        "type": "fill_blank",
                        "prompt": "Built-in function to inspect the type of any variable or object:",
                        "dialogText": "Dr. Jhatka analyzes the data structure under his microscope:",
                        "codeSnippet": "print(_____(price))",
                        "options": [
                            "type",
                            "typeof",
                            "is_type",
                            "check"
                        ],
                        "correctAnswer": "type",
                        "explanation": "type(obj) returns the class type of the object."
                    },
                    {
                        "id": "py-u2-4",
                        "title": "Casting String to Integer",
                        "type": "arrange",
                        "prompt": "Assemble code to convert string \"25\" into an integer and assign to qty:",
                        "dialogText": "Convert user text input into a computable integer quantity:",
                        "codeSnippet": null,
                        "blocks": [
                            "qty = ",
                            "int(",
                            "\"25\"",
                            ")",
                            "parse_int"
                        ],
                        "correctOrder": [
                            "qty = ",
                            "int(",
                            "\"25\"",
                            ")"
                        ],
                        "explanation": "int(\"25\") parses the string \"25\" into numerical integer 25."
                    },
                    {
                        "id": "py-u2-5",
                        "title": "Variable Naming Rules",
                        "type": "choice",
                        "prompt": "Which of the following is a legal variable identifier in Python?",
                        "dialogText": "Hawa Singh tickets illegal variable names!",
                        "codeSnippet": "Option A: 2chai\nOption B: _chai_count\nOption C: my-chai",
                        "options": [
                            "_chai_count",
                            "2chai",
                            "my-chai",
                            "for"
                        ],
                        "correctAnswer": "_chai_count",
                        "explanation": "Variable names cannot start with numbers and cannot contain hyphens or reserved keywords."
                    },
                    {
                        "id": "py-u2-6",
                        "title": "Boolean Truth Values",
                        "type": "fill_blank",
                        "prompt": "Keyword representing boolean true (case-sensitive) in Python:",
                        "dialogText": "Bittu is always hungry:",
                        "codeSnippet": "is_hungry = _____",
                        "options": [
                            "True",
                            "true",
                            "TRUE",
                            "1_bool"
                        ],
                        "correctAnswer": "True",
                        "explanation": "In Python, booleans are capitalized: True and False."
                    },
                    {
                        "id": "py-u2-7",
                        "title": "Multiple Variable Assignment",
                        "type": "arrange",
                        "prompt": "Assemble Python multiple variable assignment unpacking 5 into a and 10 into b:",
                        "dialogText": "Assign two values in a single clean Pythonic statement:",
                        "codeSnippet": null,
                        "blocks": [
                            "a, b = ",
                            "5, 10",
                            "a = 5 = b",
                            "unpack"
                        ],
                        "correctOrder": [
                            "a, b = ",
                            "5, 10"
                        ],
                        "explanation": "Python supports simultaneous tuple unpacking: a, b = 5, 10."
                    },
                    {
                        "id": "py-u2-8",
                        "title": "Integer to String Casting",
                        "type": "choice",
                        "prompt": "What will str(100) return in Python?",
                        "dialogText": "Convert number 100 so it can concatenate with text labels:",
                        "codeSnippet": "label = \"Total: \" + str(100)",
                        "options": [
                            "\"100\"",
                            "100",
                            "100.0",
                            "Error"
                        ],
                        "correctAnswer": "\"100\"",
                        "explanation": "str(100) turns the integer 100 into string \"100\"."
                    },
                    {
                        "id": "py-u2-9",
                        "title": "Keyboard User Input",
                        "type": "fill_blank",
                        "prompt": "Function used to read string input from keyboard prompt in console:",
                        "dialogText": "Ask the user how many chai they would like to order:",
                        "codeSnippet": "user_reply = _____(\"Your choice: \")",
                        "options": [
                            "input",
                            "scan",
                            "read",
                            "prompt"
                        ],
                        "correctAnswer": "input",
                        "explanation": "input() pauses execution and captures text entered by the user."
                    },
                    {
                        "id": "py-u2-10",
                        "title": "Float Truncation with int()",
                        "type": "choice",
                        "prompt": "What value does int(7.99) evaluate to in Python?",
                        "dialogText": "Chittu tests whether int() rounds or truncates decimal values:",
                        "codeSnippet": "val = int(7.99)\nprint(val)",
                        "options": [
                            "7 (Truncates toward zero)",
                            "8 (Rounds up)",
                            "7.99",
                            "ValueError"
                        ],
                        "correctAnswer": "7 (Truncates toward zero)",
                        "explanation": "int() strips off the decimal part without rounding, yielding 7."
                    }
                ]
            },
            {
                "unitNumber": 3,
                "isPaid": true,
                "title": "Unit 3: Operators & Mathematical Logic",
                "desc": "Master modulo, exponentiation, floor division, comparisons & boolean algebra.",
                "guide": "<h4>Unit 3: Operators</h4><p><code>%</code> finds remainders, <code>**</code> is power, <code>//</code> is integer division, and <code>and/or/not</code> combine booleans.</p>",
                "lessons": [
                    {
                        "id": "py-u3-1",
                        "title": "Modulo Remainder Operator",
                        "type": "choice",
                        "prompt": "Which operator calculates the remainder after integer division?",
                        "dialogText": "Distribute 11 chai evenly among 3 friends and find remainder:",
                        "codeSnippet": "remainder = 11 % 3",
                        "options": [
                            "% (Modulo)",
                            "// (Floor)",
                            "/",
                            "mod"
                        ],
                        "correctAnswer": "% (Modulo)",
                        "explanation": "11 % 3 gives 2 because 3 * 3 = 9 with 2 remaining."
                    },
                    {
                        "id": "py-u3-2",
                        "title": "Exponentiation (Power) Operator",
                        "type": "fill_blank",
                        "prompt": "Operator used to compute 2 to the power 3 (2³ = 8):",
                        "dialogText": "Dr. Jhatka computes geometric energy growth:",
                        "codeSnippet": "power = 2 _____ 3",
                        "options": [
                            "**",
                            "^",
                            "pow",
                            "^^"
                        ],
                        "correctAnswer": "**",
                        "explanation": "Python uses ** for exponentiation (e.g., 2 ** 3 = 8)."
                    },
                    {
                        "id": "py-u3-3",
                        "title": "Floor Division Operator",
                        "type": "choice",
                        "prompt": "What is the evaluated output of 17 // 3 in Python?",
                        "dialogText": "Calculate integer quotient discarding the fractional part:",
                        "codeSnippet": "print(17 // 3)",
                        "options": [
                            "5",
                            "5.6667",
                            "2",
                            "6"
                        ],
                        "correctAnswer": "5",
                        "explanation": "// performs floor division and returns integer 5."
                    },
                    {
                        "id": "py-u3-4",
                        "title": "Equality Comparison Operator",
                        "type": "fill_blank",
                        "prompt": "Operator used to test if two values are equal:",
                        "dialogText": "Check if Bittu has consumed his target chai quota:",
                        "codeSnippet": "if chai _____ 10:",
                        "options": [
                            "==",
                            "=",
                            "equals",
                            "==="
                        ],
                        "correctAnswer": "==",
                        "explanation": "== tests equality; a single = is for assignment."
                    },
                    {
                        "id": "py-u3-5",
                        "title": "Not Equal Comparison",
                        "type": "choice",
                        "prompt": "Which operator evaluates to True if two operands are NOT equal?",
                        "dialogText": "Hawa Singh checks if plate count is not zero:",
                        "codeSnippet": "if count != 0:",
                        "options": [
                            "!=",
                            "<>",
                            "not =",
                            "!=="
                        ],
                        "correctAnswer": "!=",
                        "explanation": "!= is the standard not-equal comparison operator."
                    },
                    {
                        "id": "py-u3-6",
                        "title": "Logical AND Operator",
                        "type": "fill_blank",
                        "prompt": "Keyword operator requiring BOTH conditions to be True:",
                        "dialogText": "Bittu orders only if he is hungry AND has money:",
                        "codeSnippet": "if is_hungry _____ has_money:",
                        "options": [
                            "and",
                            "&&",
                            "both",
                            "&"
                        ],
                        "correctAnswer": "and",
                        "explanation": "Python uses readable English keyword \"and\" for boolean conjunction."
                    },
                    {
                        "id": "py-u3-7",
                        "title": "Logical OR Operator",
                        "type": "choice",
                        "prompt": "Which operator evaluates to True if AT LEAST ONE condition is True?",
                        "dialogText": "Chittu codes a safety trigger for Dr. Jhatka's flying car:",
                        "codeSnippet": "if emergency_switch or battery_low:",
                        "options": [
                            "or",
                            "||",
                            "any",
                            "|"
                        ],
                        "correctAnswer": "or",
                        "explanation": "\"or\" returns True if either operand is True."
                    },
                    {
                        "id": "py-u3-8",
                        "title": "Logical NOT Operator",
                        "type": "fill_blank",
                        "prompt": "Keyword operator that inverts a boolean from True to False:",
                        "dialogText": "If it is NOT raining, let us go outside:",
                        "codeSnippet": "if _____ is_raining:",
                        "options": [
                            "not",
                            "!",
                            "negate",
                            "~"
                        ],
                        "correctAnswer": "not",
                        "explanation": "\"not True\" is False, and \"not False\" is True."
                    },
                    {
                        "id": "py-u3-9",
                        "title": "Augmented Addition Assignment",
                        "type": "arrange",
                        "prompt": "Assemble code to increment the variable score by 5:",
                        "dialogText": "Award 5 bonus points to Bittu:",
                        "codeSnippet": null,
                        "blocks": [
                            "score ",
                            "+= ",
                            "5",
                            "++score",
                            "plus 5"
                        ],
                        "correctOrder": [
                            "score ",
                            "+= ",
                            "5"
                        ],
                        "explanation": "score += 5 is equivalent to score = score + 5."
                    },
                    {
                        "id": "py-u3-10",
                        "title": "Operator Precedence (PEMDAS)",
                        "type": "choice",
                        "prompt": "What is the result of 10 + 2 * 3 in Python?",
                        "dialogText": "Remember: Multiplication has higher precedence than addition!",
                        "codeSnippet": "result = 10 + 2 * 3",
                        "options": [
                            "16 (2 * 3 = 6, 10 + 6 = 16)",
                            "36 ((10 + 2) * 3)",
                            "23",
                            "60"
                        ],
                        "correctAnswer": "16 (2 * 3 = 6, 10 + 6 = 16)",
                        "explanation": "Multiplication * precedes addition +, so 2 * 3 is 6, + 10 = 16."
                    }
                ]
            },
            {
                "unitNumber": 4,
                "isPaid": true,
                "title": "Unit 4: Conditionals & Decision Making",
                "desc": "Master if, elif, else, nested logic, membership operators, and truthiness.",
                "guide": "<h4>Unit 4: Conditionals</h4><p>Use <code>if</code>, <code>elif</code>, and <code>else</code> to branch logic. Python blocks are indented by 4 spaces.</p>",
                "lessons": [
                    {
                        "id": "py-u4-1",
                        "title": "Basic IF Statement",
                        "type": "fill_blank",
                        "prompt": "Keyword to initiate conditional decision execution:",
                        "dialogText": "If Bittu has 0 energy, ring the warning bell:",
                        "codeSnippet": "_____ energy == 0:\n    alert_patlu()",
                        "options": [
                            "if",
                            "when",
                            "check",
                            "case"
                        ],
                        "correctAnswer": "if",
                        "explanation": "All conditionals in Python begin with the \"if\" statement."
                    },
                    {
                        "id": "py-u4-2",
                        "title": "Indentation Standard",
                        "type": "choice",
                        "prompt": "What defines a block of code under an if statement in Python?",
                        "dialogText": "Chittu explains why Python is clean and elegant:",
                        "codeSnippet": "if is_hungry:\n    eat_chai()",
                        "options": [
                            "Consistent Indentation (4 spaces)",
                            "{ Curly Brackets }",
                            "BEGIN / END",
                            "Semicolons ;"
                        ],
                        "correctAnswer": "Consistent Indentation (4 spaces)",
                        "explanation": "Python uses indentation levels instead of curly brackets."
                    },
                    {
                        "id": "py-u4-3",
                        "title": "The ELSE Fallback",
                        "type": "fill_blank",
                        "prompt": "Keyword used for the fallback branch when condition is False:",
                        "dialogText": "Execute alternative code path:",
                        "codeSnippet": "if hunger:\n    eat()\n_____:\n    code()",
                        "options": [
                            "else",
                            "otherwise",
                            "fallback",
                            "default"
                        ],
                        "correctAnswer": "else",
                        "explanation": "\"else:\" executes when the preceding if condition evaluates to False."
                    },
                    {
                        "id": "py-u4-4",
                        "title": "The ELIF Ladder",
                        "type": "fill_blank",
                        "prompt": "Keyword used for \"else if\" multi-condition branching in Python:",
                        "dialogText": "Evaluate multiple grade boundaries:",
                        "codeSnippet": "if score >= 90:\n    rank = \"A\"\n_____ score >= 75:\n    rank = \"B\"",
                        "options": [
                            "elif",
                            "else if",
                            "elseif",
                            "switch"
                        ],
                        "correctAnswer": "elif",
                        "explanation": "\"elif\" is the contracted keyword for \"else if\" in Python."
                    },
                    {
                        "id": "py-u4-5",
                        "title": "Chained Comparison",
                        "type": "choice",
                        "prompt": "How do you cleanly test if x is between 10 and 50 in Python?",
                        "dialogText": "Python allows direct algebraic chained comparisons:",
                        "codeSnippet": "if 10 <= x <= 50:",
                        "options": [
                            "10 <= x <= 50",
                            "x between 10 and 50",
                            "10 <= x & <= 50",
                            "is_between(x, 10, 50)"
                        ],
                        "correctAnswer": "10 <= x <= 50",
                        "explanation": "10 <= x <= 50 is idiomatic Python equivalent to (10 <= x and x <= 50)."
                    },
                    {
                        "id": "py-u4-6",
                        "title": "Membership Operator (in)",
                        "type": "choice",
                        "prompt": "Which operator checks if an item exists inside a list or string?",
                        "dialogText": "Check if \"chai\" is on the restaurant menu:",
                        "codeSnippet": "if \"chai\" in menu:",
                        "options": [
                            "in",
                            "has",
                            "contains",
                            "exists"
                        ],
                        "correctAnswer": "in",
                        "explanation": "The \"in\" keyword checks membership in any iterable container."
                    },
                    {
                        "id": "py-u4-7",
                        "title": "Non-Membership (not in)",
                        "type": "fill_blank",
                        "prompt": "Complete condition to verify bug is absent from code:",
                        "dialogText": "Hawa Singh ensures Turkpur is bug-free:",
                        "codeSnippet": "if \"bug\" _____ code:",
                        "options": [
                            "not in",
                            "absent",
                            "without",
                            "no in"
                        ],
                        "correctAnswer": "not in",
                        "explanation": "\"not in\" returns True if item is not found in sequence."
                    },
                    {
                        "id": "py-u4-8",
                        "title": "Ternary Inline Conditional",
                        "type": "arrange",
                        "prompt": "Assemble Python ternary one-line expression for status:",
                        "dialogText": "Compact inline if-else syntax in Python:",
                        "codeSnippet": null,
                        "blocks": [
                            "status = \"Full\" ",
                            "if chai > 5 ",
                            "else \"Hungry\""
                        ],
                        "correctOrder": [
                            "status = \"Full\" ",
                            "if chai > 5 ",
                            "else \"Hungry\""
                        ],
                        "explanation": "Syntax: <val_if_true> if <condition> else <val_if_false>."
                    },
                    {
                        "id": "py-u4-9",
                        "title": "Truthy and Falsy Values",
                        "type": "choice",
                        "prompt": "Which of the following evaluates to False (Falsy) in Python?",
                        "dialogText": "Dr. Jhatka tests empty containers in boolean context:",
                        "codeSnippet": "if []:\n    print(\"Won't run\")",
                        "options": [
                            "Empty list [] and 0",
                            "\"0\" (String)",
                            "[0]",
                            "True"
                        ],
                        "correctAnswer": "Empty list [] and 0",
                        "explanation": "In Python, 0, None, False, empty strings \"\", and empty lists [] are Falsy."
                    },
                    {
                        "id": "py-u4-10",
                        "title": "Hawa Singh Speed Trap Logic",
                        "type": "fill_blank",
                        "prompt": "Complete condition to catch drivers speeding over 60 km/h:",
                        "dialogText": "Hawa Singh draws his whistle!",
                        "codeSnippet": "if speed _____ 60:\n    issue_challan()",
                        "options": [
                            ">",
                            "<",
                            "==",
                            "="
                        ],
                        "correctAnswer": ">",
                        "explanation": "> checks if speed strictly exceeds 60."
                    }
                ]
            },
            {
                "unitNumber": 5,
                "isPaid": true,
                "title": "Unit 5: Loops & Iterations",
                "desc": "Master for loops, while loops, range(), break, continue, and accumulators.",
                "guide": "<h4>Unit 5: Loops</h4><p>Use <code>for i in range(n)</code> for counted loops and <code>while</code> for conditional repetition.</p>",
                "lessons": [
                    {
                        "id": "py-u5-1",
                        "title": "The FOR Loop",
                        "type": "fill_blank",
                        "prompt": "Keyword to initiate a counted loop over an iterable sequence:",
                        "dialogText": "Bittu counts his chai one by one:",
                        "codeSnippet": "_____ i in range(5):\n    eat_chai()",
                        "options": [
                            "for",
                            "loop",
                            "repeat",
                            "each"
                        ],
                        "correctAnswer": "for",
                        "explanation": "The \"for\" loop iterates over items of any sequence or range."
                    },
                    {
                        "id": "py-u5-2",
                        "title": "Understanding range(n)",
                        "type": "choice",
                        "prompt": "What numbers are generated by range(5) in Python?",
                        "dialogText": "Remember: Python ranges start at 0 and stop before the target!",
                        "codeSnippet": "for i in range(5):",
                        "options": [
                            "0, 1, 2, 3, 4",
                            "1, 2, 3, 4, 5",
                            "0, 1, 2, 3, 4, 5",
                            "1 to 5"
                        ],
                        "correctAnswer": "0, 1, 2, 3, 4",
                        "explanation": "range(5) generates 5 integers starting at 0 up to 4 (exclusive of 5)."
                    },
                    {
                        "id": "py-u5-3",
                        "title": "Range with Start & Stop",
                        "type": "fill_blank",
                        "prompt": "Complete range to generate numbers from 2 up to 8 (stopping before 8):",
                        "dialogText": "Chittu counts party rounds from round 2 to 7:",
                        "codeSnippet": "for round in range(2, _____):",
                        "options": [
                            "8",
                            "7",
                            "9",
                            "6"
                        ],
                        "correctAnswer": "8",
                        "explanation": "range(start, stop) stops at stop - 1, so range(2, 8) produces 2..7."
                    },
                    {
                        "id": "py-u5-4",
                        "title": "Range with Step Parameter",
                        "type": "choice",
                        "prompt": "What numbers will list(range(1, 10, 2)) produce in Python?",
                        "dialogText": "Step by 2 to generate odd numbers:",
                        "codeSnippet": "odds = list(range(1, 10, 2))",
                        "options": [
                            "[1, 3, 5, 7, 9]",
                            "[1, 2, 3, 4, 5]",
                            "[2, 4, 6, 8, 10]",
                            "[1, 10, 2]"
                        ],
                        "correctAnswer": "[1, 3, 5, 7, 9]",
                        "explanation": "The 3rd argument is the step increment: 1, 3, 5, 7, 9."
                    },
                    {
                        "id": "py-u5-5",
                        "title": "The WHILE Loop",
                        "type": "fill_blank",
                        "prompt": "Keyword for a loop that continues while a condition remains True:",
                        "dialogText": "Keep training until energy drops to zero:",
                        "codeSnippet": "_____ energy > 0:\n    energy -= 1",
                        "options": [
                            "while",
                            "until",
                            "loop",
                            "during"
                        ],
                        "correctAnswer": "while",
                        "explanation": "A while loop executes repeatedly as long as condition evaluates to True."
                    },
                    {
                        "id": "py-u5-6",
                        "title": "Terminating Loops with BREAK",
                        "type": "choice",
                        "prompt": "Which statement immediately exits and terminates the enclosing loop?",
                        "dialogText": "Rocky Bhaiya sees the police and breaks out of the loop immediately!",
                        "codeSnippet": "if police_arrived:\n    break",
                        "options": [
                            "break",
                            "exit",
                            "stop",
                            "pass"
                        ],
                        "correctAnswer": "break",
                        "explanation": "break halts the loop and jumps to the code following the loop."
                    },
                    {
                        "id": "py-u5-7",
                        "title": "Skipping with CONTINUE",
                        "type": "fill_blank",
                        "prompt": "Statement used to skip remainder of current iteration and jump to next:",
                        "dialogText": "Skip burnt chai and continue frying:",
                        "codeSnippet": "if is_burnt:\n    _____",
                        "options": [
                            "continue",
                            "skip",
                            "next",
                            "pass"
                        ],
                        "correctAnswer": "continue",
                        "explanation": "continue skips the rest of the loop body for the current cycle."
                    },
                    {
                        "id": "py-u5-8",
                        "title": "Accumulator Pattern",
                        "type": "arrange",
                        "prompt": "Assemble code to sum numbers 1 to 5 into total:",
                        "dialogText": "Chittu writes an accumulator algorithm:",
                        "codeSnippet": null,
                        "blocks": [
                            "total = 0\n",
                            "for num in range(1, 6):\n",
                            "    total += num"
                        ],
                        "correctOrder": [
                            "total = 0\n",
                            "for num in range(1, 6):\n",
                            "    total += num"
                        ],
                        "explanation": "Initialize total = 0, loop through range, accumulate with +=."
                    },
                    {
                        "id": "py-u5-9",
                        "title": "Infinite Loop Danger",
                        "type": "choice",
                        "prompt": "Which code creates an infinite loop if no break statement exists?",
                        "dialogText": "Watch out! Prevent programs from freezing CPU cores:",
                        "codeSnippet": "A: while True:\nB: for i in range(10):\nC: while False:",
                        "options": [
                            "A: while True:",
                            "B: for i in range(10):",
                            "C: while False:"
                        ],
                        "correctAnswer": "A: while True:",
                        "explanation": "while True never becomes False on its own, running forever until broken."
                    },
                    {
                        "id": "py-u5-10",
                        "title": "Loop ELSE Clause",
                        "type": "choice",
                        "prompt": "When does the \"else\" block attached to a for loop execute?",
                        "dialogText": "Chittu reveals an advanced Python loop feature:",
                        "codeSnippet": "for x in items:\n    pass\nelse:\n    print(\"Done\")",
                        "options": [
                            "When loop finishes naturally without encountering a break",
                            "Only if the list was empty",
                            "On every single iteration",
                            "Never"
                        ],
                        "correctAnswer": "When loop finishes naturally without encountering a break",
                        "explanation": "A loop else block runs only if the loop completes without being broken."
                    }
                ]
            },
            {
                "unitNumber": 6,
                "isPaid": true,
                "title": "Unit 6: Functions & Reusable Code",
                "desc": "Master def, return values, parameters, docstrings, scope, and lambda functions.",
                "guide": "<h4>Unit 6: Functions</h4><p>Define functions with <code>def func(param):</code> and return values with <code>return</code>.</p>",
                "lessons": [
                    {
                        "id": "py-u6-1",
                        "title": "Defining a Function",
                        "type": "fill_blank",
                        "prompt": "Keyword used to define a new function in Python:",
                        "dialogText": "Dr. Jhatka packages his secret formula into a reusable module:",
                        "codeSnippet": "_____ calculate_energy(chai):\n    return chai * 100",
                        "options": [
                            "def",
                            "function",
                            "fn",
                            "func"
                        ],
                        "correctAnswer": "def",
                        "explanation": "\"def\" (define) begins every function header in Python."
                    },
                    {
                        "id": "py-u6-2",
                        "title": "Function Invocation",
                        "type": "arrange",
                        "prompt": "Assemble code to define greet() and invoke/call it:",
                        "dialogText": "Declare the function and execute it:",
                        "codeSnippet": null,
                        "blocks": [
                            "def greet():\n",
                            "    print(\"Namaste Turkpur!\")\n",
                            "greet()"
                        ],
                        "correctOrder": [
                            "def greet():\n",
                            "    print(\"Namaste Turkpur!\")\n",
                            "greet()"
                        ],
                        "explanation": "Define greet() with parentheses, then call it with greet()."
                    },
                    {
                        "id": "py-u6-3",
                        "title": "Returning Output",
                        "type": "fill_blank",
                        "prompt": "Keyword to pass a calculated value back to the caller:",
                        "dialogText": "Bittu calculates the total bill and returns the number:",
                        "codeSnippet": "def add(a, b):\n    _____ a + b",
                        "options": [
                            "return",
                            "send",
                            "output",
                            "give"
                        ],
                        "correctAnswer": "return",
                        "explanation": "return terminates the function and provides the result."
                    },
                    {
                        "id": "py-u6-4",
                        "title": "Default Parameter Values",
                        "type": "choice",
                        "prompt": "Which function header gives parameter count a default value of 5?",
                        "dialogText": "If no chai quantity is specified, deliver 5 by default:",
                        "codeSnippet": "def order_chai(count=5):",
                        "options": [
                            "def order_chai(count=5):",
                            "def order_chai(count : 5):",
                            "def order_chai(default count 5):",
                            "def order_chai(count == 5):"
                        ],
                        "correctAnswer": "def order_chai(count=5):",
                        "explanation": "parameter=value in the signature provides a default fallback value."
                    },
                    {
                        "id": "py-u6-5",
                        "title": "Implicit None Return",
                        "type": "choice",
                        "prompt": "What does a Python function return if it lacks an explicit return statement?",
                        "dialogText": "Chittu inspects the default return value in memory:",
                        "codeSnippet": "def do_nothing():\n    x = 10\nres = do_nothing()",
                        "options": [
                            "None",
                            "0",
                            "False",
                            "undefined"
                        ],
                        "correctAnswer": "None",
                        "explanation": "Functions without a return statement implicitly return None."
                    },
                    {
                        "id": "py-u6-6",
                        "title": "Function Docstrings",
                        "type": "fill_blank",
                        "prompt": "Triple quote symbol used to write multiline documentation inside functions:",
                        "dialogText": "Document how Dr. Jhatka's invention works:",
                        "codeSnippet": "def fly():\n    _____Takes off vertically_____",
                        "options": [
                            "\"\"\"",
                            "///",
                            "###",
                            "***"
                        ],
                        "correctAnswer": "\"\"\"",
                        "explanation": "Triple quotes \"\"\"Docstring\"\"\" document function purpose and parameters."
                    },
                    {
                        "id": "py-u6-7",
                        "title": "Variable Scope (Local vs Global)",
                        "type": "choice",
                        "prompt": "Can a variable created inside a function be accessed outside that function?",
                        "dialogText": "Hawa Singh checks jurisdiction of local variables:",
                        "codeSnippet": "def test():\n    secret = 42\nprint(secret)",
                        "options": [
                            "No, causes NameError because it has local scope",
                            "Yes, all Python variables are global",
                            "Only if printed immediately",
                            "Only in Python 3.12"
                        ],
                        "correctAnswer": "No, causes NameError because it has local scope",
                        "explanation": "Variables created inside functions have local scope and expire after return."
                    },
                    {
                        "id": "py-u6-8",
                        "title": "Modifying Globals with global",
                        "type": "fill_blank",
                        "prompt": "Keyword required to modify a global variable from inside a function:",
                        "dialogText": "Update Turkpur total treasury balance from inside a function:",
                        "codeSnippet": "def update_treasury():\n    _____ treasury\n    treasury += 100",
                        "options": [
                            "global",
                            "public",
                            "outer",
                            "root"
                        ],
                        "correctAnswer": "global",
                        "explanation": "The \"global\" keyword declares intention to bind to module-level variables."
                    },
                    {
                        "id": "py-u6-9",
                        "title": "Anonymous Lambda Functions",
                        "type": "arrange",
                        "prompt": "Assemble a compact one-line lambda function that doubles a number x:",
                        "dialogText": "Chittu writes high-order anonymous functions:",
                        "codeSnippet": null,
                        "blocks": [
                            "double = ",
                            "lambda x: ",
                            "x * 2",
                            "def anonymous"
                        ],
                        "correctOrder": [
                            "double = ",
                            "lambda x: ",
                            "x * 2"
                        ],
                        "explanation": "lambda arguments: expression creates inline anonymous functions."
                    },
                    {
                        "id": "py-u6-10",
                        "title": "Arbitrary Arguments (*args)",
                        "type": "choice",
                        "prompt": "What does *args in a function signature allow you to accept?",
                        "dialogText": "Bittu orders any number of food items at once:",
                        "codeSnippet": "def feast(*items):\n    for food in items:\n        eat(food)",
                        "options": [
                            "Any arbitrary number of positional arguments as a tuple",
                            "Only keyword arguments",
                            "Exactly 2 arguments",
                            "Only integer arguments"
                        ],
                        "correctAnswer": "Any arbitrary number of positional arguments as a tuple",
                        "explanation": "*args packs variable positional arguments into a tuple."
                    }
                ]
            },
            {
                "unitNumber": 7,
                "isPaid": true,
                "title": "Unit 7: Data Structures - Lists, Dicts & Tuples",
                "desc": "Master list indexing, slicing, comprehensions, dictionaries, and tuple immutability.",
                "guide": "<h4>Unit 7: Data Structures</h4><p>Lists <code>[1, 2]</code> are ordered & mutable; Dicts <code>{\"k\": \"v\"}</code> store key-values.</p>",
                "lessons": [
                    {
                        "id": "py-u7-1",
                        "title": "Creating a Python List",
                        "type": "arrange",
                        "prompt": "Assemble a list containing \"chai\", \"jalebi\", and \"kachori\":",
                        "dialogText": "Organize Bittu's favorite snacks into an ordered list:",
                        "codeSnippet": null,
                        "blocks": [
                            "snacks = [",
                            "\"chai\", ",
                            "\"jalebi\", ",
                            "\"kachori\"",
                            "]"
                        ],
                        "correctOrder": [
                            "snacks = [",
                            "\"chai\", ",
                            "\"jalebi\", ",
                            "\"kachori\"",
                            "]"
                        ],
                        "explanation": "Square brackets [ ... ] define ordered, mutable lists in Python."
                    },
                    {
                        "id": "py-u7-2",
                        "title": "Zero-Based Indexing",
                        "type": "choice",
                        "prompt": "What index accesses the first element of any list in Python?",
                        "dialogText": "Grab the first snack on the plate:",
                        "codeSnippet": "first_snack = snacks[0]",
                        "options": [
                            "0",
                            "1",
                            "-0",
                            "FIRST"
                        ],
                        "correctAnswer": "0",
                        "explanation": "Python uses 0-based indexing: index 0 is the first element."
                    },
                    {
                        "id": "py-u7-3",
                        "title": "Negative Indexing",
                        "type": "fill_blank",
                        "prompt": "Index used to access the very last element of a list directly:",
                        "dialogText": "Inspect the last item without calculating total length:",
                        "codeSnippet": "last_item = snacks[_____]",
                        "options": [
                            "-1",
                            "0",
                            "last",
                            "end"
                        ],
                        "correctAnswer": "-1",
                        "explanation": "Negative indexing starts from the end; -1 is the last item."
                    },
                    {
                        "id": "py-u7-4",
                        "title": "Appending to a List",
                        "type": "fill_blank",
                        "prompt": "List method that appends an item to the end of the list:",
                        "dialogText": "Bittu orders one more plate of chai:",
                        "codeSnippet": "snacks._____(\"gulab_jamun\")",
                        "options": [
                            "append",
                            "push",
                            "add",
                            "insert_last"
                        ],
                        "correctAnswer": "append",
                        "explanation": ".append(item) adds an element to the end of the list in O(1) time."
                    },
                    {
                        "id": "py-u7-5",
                        "title": "List Slicing [start:stop]",
                        "type": "choice",
                        "prompt": "What does items[1:3] return from [\"A\", \"B\", \"C\", \"D\"]?",
                        "dialogText": "Slice out a sub-portion of the snack list with Chittu:",
                        "codeSnippet": "items = [\"A\", \"B\", \"C\", \"D\"]\nprint(items[1:3])",
                        "options": [
                            "[\"B\", \"C\"] (Indices 1 and 2, excludes 3)",
                            "[\"A\", \"B\", \"C\"]",
                            "[\"B\", \"C\", \"D\"]",
                            "[\"A\", \"B\"]"
                        ],
                        "correctAnswer": "[\"B\", \"C\"] (Indices 1 and 2, excludes 3)",
                        "explanation": "Slicing [start:stop] takes elements from start up to stop - 1."
                    },
                    {
                        "id": "py-u7-6",
                        "title": "List Comprehension",
                        "type": "arrange",
                        "prompt": "Assemble a list comprehension doubling every number in [1, 2, 3]:",
                        "dialogText": "Write powerful, concise Pythonic list transformations:",
                        "codeSnippet": null,
                        "blocks": [
                            "doubled = [",
                            "x * 2 ",
                            "for x in nums",
                            "]"
                        ],
                        "correctOrder": [
                            "doubled = [",
                            "x * 2 ",
                            "for x in nums",
                            "]"
                        ],
                        "explanation": "[expression for item in iterable] is a list comprehension."
                    },
                    {
                        "id": "py-u7-7",
                        "title": "Dictionary Key-Value Pairs",
                        "type": "choice",
                        "prompt": "How are keys and values separated in a Python dictionary?",
                        "dialogText": "Store hero profiles with Chittu:",
                        "codeSnippet": "hero = {\"name\": \"Bittu\", \"favorite\": \"chai\"}",
                        "options": [
                            ": (Colon)",
                            "= (Equals)",
                            "-> (Arrow)",
                            "- (Hyphen)"
                        ],
                        "correctAnswer": ": (Colon)",
                        "explanation": "Dictionaries map keys to values using colons {key: value}."
                    },
                    {
                        "id": "py-u7-8",
                        "title": "Safe Lookup with dict.get()",
                        "type": "fill_blank",
                        "prompt": "Dictionary method that safely retrieves a key without crashing on KeyError:",
                        "dialogText": "Prevent crashes when looking up unknown traits of Rocky Bhaiya:",
                        "codeSnippet": "power = hero._____(\"stamina\", \"Normal\")",
                        "options": [
                            "get",
                            "fetch",
                            "find",
                            "lookup"
                        ],
                        "correctAnswer": "get",
                        "explanation": "dict.get(key, default) returns the default value if key does not exist."
                    },
                    {
                        "id": "py-u7-9",
                        "title": "Tuple Immutability",
                        "type": "choice",
                        "prompt": "What happens if you try to modify an element of a tuple (e.g. coords[0] = 5)?",
                        "dialogText": "Dr. Jhatka locks GPS coordinates in a tuple so no one can tamper with them:",
                        "codeSnippet": "coords = (10, 20)\ncoords[0] = 5",
                        "options": [
                            "TypeError: tuple object does not support item assignment",
                            "It silently updates",
                            "It creates a new list",
                            "It deletes the element"
                        ],
                        "correctAnswer": "TypeError: tuple object does not support item assignment",
                        "explanation": "Tuples are immutable; their elements cannot be changed once created."
                    },
                    {
                        "id": "py-u7-10",
                        "title": "Container Length with len()",
                        "type": "fill_blank",
                        "prompt": "Built-in function to count the number of elements in any list, tuple, or dict:",
                        "dialogText": "Count total food items prepared in the bakery:",
                        "codeSnippet": "total_items = _____([10, 20, 30, 40])",
                        "options": [
                            "len",
                            "count",
                            "size",
                            "length"
                        ],
                        "correctAnswer": "len",
                        "explanation": "len(container) returns the total number of items."
                    }
                ]
            },
            {
                "unitNumber": 8,
                "isPaid": true,
                "title": "Unit 8: NumPy Arrays & Vectorized Math",
                "desc": "Master np.array, shapes, broadcasting, matrix arithmetic, and high-performance computing.",
                "guide": "<h4>Unit 8: NumPy Arrays</h4><p><code>import numpy as np</code> provides fast C-based n-dimensional arrays and vectorized operations.</p>",
                "lessons": [
                    {
                        "id": "py-u8-1",
                        "title": "Importing NumPy",
                        "type": "fill_blank",
                        "prompt": "Standard universal industry alias used when importing NumPy in Python:",
                        "dialogText": "Dr. Jhatka initializes his high-speed numerical calculation engine:",
                        "codeSnippet": "import numpy as _____",
                        "options": [
                            "np",
                            "numpy",
                            "num",
                            "n"
                        ],
                        "correctAnswer": "np",
                        "explanation": "\"np\" is the globally recognized standard abbreviation for NumPy."
                    },
                    {
                        "id": "py-u8-2",
                        "title": "Creating a 1D NumPy Array",
                        "type": "arrange",
                        "prompt": "Assemble code to convert Python list [10, 20, 30] into a NumPy array:",
                        "dialogText": "Convert normal lists into ultra-fast numerical vectors:",
                        "codeSnippet": null,
                        "blocks": [
                            "arr = ",
                            "np.array(",
                            "[10, 20, 30]",
                            ")",
                            "list("
                        ],
                        "correctOrder": [
                            "arr = ",
                            "np.array(",
                            "[10, 20, 30]",
                            ")"
                        ],
                        "explanation": "np.array(list) constructs an ndarray."
                    },
                    {
                        "id": "py-u8-3",
                        "title": "Array Shape & Dimensions",
                        "type": "choice",
                        "prompt": "What attribute reveals the tuple dimensions (rows, columns) of a NumPy array?",
                        "dialogText": "Chittu measures the size of Turkpur map data:",
                        "codeSnippet": "grid = np.zeros((2, 3))\nprint(grid.shape)",
                        "options": [
                            ".shape",
                            ".size",
                            ".dim",
                            ".length"
                        ],
                        "correctAnswer": ".shape",
                        "explanation": "The .shape attribute returns a tuple of array dimensions like (2, 3)."
                    },
                    {
                        "id": "py-u8-4",
                        "title": "Vectorized Broadcasting",
                        "type": "choice",
                        "prompt": "What is the output of np.array([1, 2, 3]) + 10 in NumPy?",
                        "dialogText": "Notice how scalar arithmetic applies to every single element without writing a loop!",
                        "codeSnippet": "arr = np.array([1, 2, 3])\nprint(arr + 10)",
                        "options": [
                            "[11, 12, 13]",
                            "[1, 2, 3, 10]",
                            "Error: cannot add int to array",
                            "[10, 20, 30]"
                        ],
                        "correctAnswer": "[11, 12, 13]",
                        "explanation": "NumPy broadcasting applies the addition to every element automatically."
                    },
                    {
                        "id": "py-u8-5",
                        "title": "Creating Zero Matrices",
                        "type": "fill_blank",
                        "prompt": "NumPy function to generate a 3x3 matrix initialized with zeros:",
                        "dialogText": "Allocate clean zero memory for rocket trajectory calculations:",
                        "codeSnippet": "matrix = np._____((3, 3))",
                        "options": [
                            "zeros",
                            "empty",
                            "blank",
                            "nulls"
                        ],
                        "correctAnswer": "zeros",
                        "explanation": "np.zeros(shape) generates an array filled with 0.0 floats."
                    },
                    {
                        "id": "py-u8-6",
                        "title": "Evenly Spaced Ranges (np.arange)",
                        "type": "fill_blank",
                        "prompt": "NumPy function to create array of values from 0 up to 10 with step 2:",
                        "dialogText": "Generate calibration test intervals:",
                        "codeSnippet": "intervals = np._____(0, 10, 2)",
                        "options": [
                            "arange",
                            "range",
                            "linspace",
                            "step_array"
                        ],
                        "correctAnswer": "arange",
                        "explanation": "np.arange(start, stop, step) returns evenly spaced ndarray values."
                    },
                    {
                        "id": "py-u8-7",
                        "title": "Array Data Type (.dtype)",
                        "type": "choice",
                        "prompt": "Which attribute tells you the specific binary data type of elements in a NumPy array?",
                        "dialogText": "Dr. Jhatka verifies if numbers are int64, float32, or float64:",
                        "codeSnippet": "arr = np.array([1.5, 2.5])\nprint(arr.dtype)",
                        "options": [
                            ".dtype",
                            ".type",
                            ".data_format",
                            ".type_of"
                        ],
                        "correctAnswer": ".dtype",
                        "explanation": ".dtype returns the internal homogeneous data type of array elements."
                    },
                    {
                        "id": "py-u8-8",
                        "title": "Matrix Dot Product",
                        "type": "fill_blank",
                        "prompt": "NumPy function to calculate matrix multiplication dot product:",
                        "dialogText": "Multiply transformation matrices with Chittu:",
                        "codeSnippet": "product = np._____(matrix_a, matrix_b)",
                        "options": [
                            "dot",
                            "mult",
                            "cross",
                            "times"
                        ],
                        "correctAnswer": "dot",
                        "explanation": "np.dot(A, B) or A @ B computes the dot product of two matrices."
                    },
                    {
                        "id": "py-u8-9",
                        "title": "Reshaping Arrays (.reshape)",
                        "type": "choice",
                        "prompt": "How do you reorganize a 1D array of 6 numbers into 2 rows and 3 columns?",
                        "dialogText": "Reformat sensor signals into a 2D image matrix:",
                        "codeSnippet": "arr = np.array([1, 2, 3, 4, 5, 6])\ngrid = arr.reshape(2, 3)",
                        "options": [
                            "arr.reshape(2, 3)",
                            "arr.resize(6)",
                            "arr.to_matrix(2, 3)",
                            "np.split(arr, 2)"
                        ],
                        "correctAnswer": "arr.reshape(2, 3)",
                        "explanation": "arr.reshape(rows, cols) reorganizes data without changing values."
                    },
                    {
                        "id": "py-u8-10",
                        "title": "Why NumPy Beats Python Lists",
                        "type": "choice",
                        "prompt": "Why is NumPy up to 50x faster than standard Python lists for data processing?",
                        "dialogText": "The secret of high-performance scientific Python:",
                        "codeSnippet": "np_speed > py_list_speed",
                        "options": [
                            "Contiguous C-memory arrays, vectorized CPU SIMD instructions & zero Python type checking overhead",
                            "Because it runs on a secret satellite server",
                            "Because it skips math calculations",
                            "Because it deletes numbers after reading"
                        ],
                        "correctAnswer": "Contiguous C-memory arrays, vectorized CPU SIMD instructions & zero Python type checking overhead",
                        "explanation": "NumPy stores raw memory in contiguous C arrays and utilizes optimized SIMD hardware vectorization."
                    }
                ]
            },
            {
                "unitNumber": 9,
                "isPaid": true,
                "title": "Unit 9: Pandas DataFrames & Data Cleaning",
                "desc": "Master pd.read_csv, DataFrame filtering, missing NaN values, fillna(), dropna(), and GroupBy.",
                "guide": "<h4>Unit 9: Pandas</h4><p><code>import pandas as pd</code> gives you SQL/Excel-style tabular DataFrames for real-world data science.</p>",
                "lessons": [
                    {
                        "id": "py-u9-1",
                        "title": "Importing Pandas",
                        "type": "fill_blank",
                        "prompt": "Standard universal industry import alias for Pandas:",
                        "dialogText": "Initialize the premier data science manipulation library in Python:",
                        "codeSnippet": "import pandas as _____",
                        "options": [
                            "pd",
                            "pandas",
                            "p",
                            "pan"
                        ],
                        "correctAnswer": "pd",
                        "explanation": "\"pd\" is the universal industry standard alias for Pandas."
                    },
                    {
                        "id": "py-u9-2",
                        "title": "Reading CSV Datasets",
                        "type": "fill_blank",
                        "prompt": "Pandas function to read a comma-separated values (CSV) file into a DataFrame:",
                        "dialogText": "Hawa Singh loads criminal records of Rocky Bhaiya into Pandas:",
                        "codeSnippet": "df = pd._____(\"records.csv\")",
                        "options": [
                            "read_csv",
                            "load_csv",
                            "open_csv",
                            "get_csv"
                        ],
                        "correctAnswer": "read_csv",
                        "explanation": "pd.read_csv(\"file.csv\") loads tabular data into a DataFrame."
                    },
                    {
                        "id": "py-u9-3",
                        "title": "Previewing Rows with .head()",
                        "type": "choice",
                        "prompt": "Which method displays the first 5 rows of a DataFrame by default?",
                        "dialogText": "Take a quick glance at the top of your dataset with Chittu:",
                        "codeSnippet": "print(df.head())",
                        "options": [
                            "df.head()",
                            "df.top()",
                            "df.first(5)",
                            "df.peek()"
                        ],
                        "correctAnswer": "df.head()",
                        "explanation": "df.head(n) returns the first n rows (5 by default)."
                    },
                    {
                        "id": "py-u9-4",
                        "title": "Descriptive Statistics (.describe)",
                        "type": "fill_blank",
                        "prompt": "Method that automatically calculates count, mean, std, min, 25%, 50%, 75%, and max:",
                        "dialogText": "Generate full statistical summary of bakery sales in 1 line:",
                        "codeSnippet": "stats = df._____()",
                        "options": [
                            "describe",
                            "summary",
                            "stats",
                            "info"
                        ],
                        "correctAnswer": "describe",
                        "explanation": "df.describe() computes descriptive statistics for all numeric columns."
                    },
                    {
                        "id": "py-u9-5",
                        "title": "Selecting a Single Column",
                        "type": "choice",
                        "prompt": "How do you extract the \"revenue\" column from DataFrame df as a Pandas Series?",
                        "dialogText": "Isolate daily revenue numbers for analysis:",
                        "codeSnippet": "rev_series = df[\"revenue\"]",
                        "options": [
                            "df[\"revenue\"]",
                            "df.get_column(\"revenue\")",
                            "df.select(\"revenue\")",
                            "df->revenue"
                        ],
                        "correctAnswer": "df[\"revenue\"]",
                        "explanation": "df[\"column_name\"] accesses that column as a 1D Pandas Series."
                    },
                    {
                        "id": "py-u9-6",
                        "title": "Conditional Row Filtering",
                        "type": "arrange",
                        "prompt": "Assemble code to filter all rows where chai sales exceed 100:",
                        "dialogText": "Filter the best-selling days using a boolean conditional mask:",
                        "codeSnippet": null,
                        "blocks": [
                            "best_days = ",
                            "df[",
                            "df[\"sales\"] > 100",
                            "]"
                        ],
                        "correctOrder": [
                            "best_days = ",
                            "df[",
                            "df[\"sales\"] > 100",
                            "]"
                        ],
                        "explanation": "df[df[\"col\"] > val] creates a boolean mask that filters rows."
                    },
                    {
                        "id": "py-u9-7",
                        "title": "Detecting Null Values",
                        "type": "fill_blank",
                        "prompt": "Method to detect missing/NaN values across all columns:",
                        "dialogText": "Find where data is missing in the dataset before training models:",
                        "codeSnippet": "missing_totals = df.____().sum()",
                        "options": [
                            "isnull",
                            "is_empty",
                            "has_nan",
                            "clean"
                        ],
                        "correctAnswer": "isnull",
                        "explanation": "df.isnull().sum() counts null/NaN entries in each column."
                    },
                    {
                        "id": "py-u9-8",
                        "title": "Dropping Null Rows (.dropna)",
                        "type": "choice",
                        "prompt": "Which method deletes all rows that contain at least one missing NaN value?",
                        "dialogText": "Purge corrupt or incomplete survey entries with Hawa Singh:",
                        "codeSnippet": "clean_df = df.dropna()",
                        "options": [
                            "df.dropna()",
                            "df.remove_nulls()",
                            "df.delete_nan()",
                            "df.clean()"
                        ],
                        "correctAnswer": "df.dropna()",
                        "explanation": "df.dropna() drops rows with missing data."
                    },
                    {
                        "id": "py-u9-9",
                        "title": "Imputing Missing Values (.fillna)",
                        "type": "fill_blank",
                        "prompt": "Method used to replace missing NaN values with the calculated mean:",
                        "dialogText": "Do not throw away valuable data! Impute missing numbers intelligently with Chittu:",
                        "codeSnippet": "df[\"price\"] = df[\"price\"]._____(avg_price)",
                        "options": [
                            "fillna",
                            "replace_na",
                            "impute",
                            "set_null"
                        ],
                        "correctAnswer": "fillna",
                        "explanation": ".fillna(value) fills any missing NaN values with the given replacement."
                    },
                    {
                        "id": "py-u9-10",
                        "title": "GroupBy Aggregation",
                        "type": "choice",
                        "prompt": "How do you calculate total sales grouped by store branch in Pandas?",
                        "dialogText": "Find which Turkpur branch sells the most chai:",
                        "codeSnippet": "df.groupby(\"branch\")[\"sales\"].sum()",
                        "options": [
                            "df.groupby(\"branch\")[\"sales\"].sum()",
                            "df.group_by(\"branch\").aggregate(\"sales\")",
                            "df.split(\"branch\").sum()",
                            "select sum(sales) group by branch"
                        ],
                        "correctAnswer": "df.groupby(\"branch\")[\"sales\"].sum()",
                        "explanation": "df.groupby(\"col1\")[\"col2\"].sum() groups records and computes the sum."
                    }
                ]
            },
            {
                "unitNumber": 10,
                "isPaid": true,
                "title": "Unit 10: Visualization, EDA & AI/ML",
                "desc": "Master Matplotlib plots, correlation heatmaps, Scikit-learn ML, Decision Trees & GenAI LLMs.",
                "guide": "<h4>Unit 10: Visualization & AI/ML</h4><p>Plot with <code>plt.plot()</code>, train models with <code>model.fit()</code>, and prompt LLMs with <code>\"system\"</code> roles.</p>",
                "lessons": [
                    {
                        "id": "py-u10-1",
                        "title": "Importing Matplotlib Pyplot",
                        "type": "fill_blank",
                        "prompt": "Standard alias used when importing matplotlib.pyplot in Python:",
                        "dialogText": "Turn raw numbers into stunning visual charts with Chittu:",
                        "codeSnippet": "import matplotlib.pyplot as _____",
                        "options": [
                            "plt",
                            "plot",
                            "mpl",
                            "chart"
                        ],
                        "correctAnswer": "plt",
                        "explanation": "\"plt\" is the universal industry standard alias for matplotlib.pyplot."
                    },
                    {
                        "id": "py-u10-2",
                        "title": "Plotting a Bar Chart",
                        "type": "fill_blank",
                        "prompt": "Matplotlib function to render a categorical vertical bar chart:",
                        "dialogText": "Compare weekly chai flavors visually:",
                        "codeSnippet": "plt.____(flavors, sales)\nplt.show()",
                        "options": [
                            "bar",
                            "chart",
                            "bar_plot",
                            "column"
                        ],
                        "correctAnswer": "bar",
                        "explanation": "plt.bar(x, y) renders vertical bar charts; plt.plot(x, y) renders line graphs."
                    },
                    {
                        "id": "py-u10-3",
                        "title": "Displaying the Plot (.show)",
                        "type": "fill_blank",
                        "prompt": "Final command required to render the plot figure onto the screen:",
                        "dialogText": "Show the completed chart window to Bittu & Chittu!",
                        "codeSnippet": "plt.title(\"Weekly Trends\")\nplt._____()",
                        "options": [
                            "show",
                            "render",
                            "display",
                            "open"
                        ],
                        "correctAnswer": "show",
                        "explanation": "plt.show() displays the current active matplotlib figure."
                    },
                    {
                        "id": "py-u10-4",
                        "title": "Correlation Matrix (.corr)",
                        "type": "fill_blank",
                        "prompt": "Pandas method that generates correlation matrix between all numeric features (-1 to +1):",
                        "dialogText": "Find out if high spice level correlates with higher chai demand:",
                        "codeSnippet": "corr_matrix = df.____()",
                        "options": [
                            "corr",
                            "correlation",
                            "relate",
                            "cov"
                        ],
                        "correctAnswer": "corr",
                        "explanation": "df.corr() calculates Pearson correlation coefficients between numeric columns."
                    },
                    {
                        "id": "py-u10-5",
                        "title": "Train-Test Data Splitting",
                        "type": "choice",
                        "prompt": "Why do machine learning engineers split datasets into Training (80%) and Testing (20%)?",
                        "dialogText": "Chittu explains the Golden Rule of Artificial Intelligence:",
                        "codeSnippet": "X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2)",
                        "options": [
                            "To evaluate model performance on unseen data and prevent overfitting",
                            "To make training run 5 times faster on CPU",
                            "Because Python RAM cannot hold 100% of data at once",
                            "To delete 20% of errors"
                        ],
                        "correctAnswer": "To evaluate model performance on unseen data and prevent overfitting",
                        "explanation": "Testing on unseen data proves whether the model actually learned patterns rather than memorizing!"
                    },
                    {
                        "id": "py-u10-6",
                        "title": "Importing train_test_split",
                        "type": "arrange",
                        "prompt": "Assemble code to import train_test_split from scikit-learn:",
                        "dialogText": "Dr. Jhatka sets up his machine learning experiment workbench:",
                        "codeSnippet": null,
                        "blocks": [
                            "from sklearn.model_selection import ",
                            "train_test_split",
                            "import ml_split"
                        ],
                        "correctOrder": [
                            "from sklearn.model_selection import ",
                            "train_test_split"
                        ],
                        "explanation": "train_test_split lives inside the sklearn.model_selection module."
                    },
                    {
                        "id": "py-u10-7",
                        "title": "Training Linear Regression",
                        "type": "arrange",
                        "prompt": "Assemble the 3-step scikit-learn workflow (Instantiate, Fit, Predict):",
                        "dialogText": "Predict tomorrow's chai sales with Machine Learning!",
                        "codeSnippet": null,
                        "blocks": [
                            "model = LinearRegression()\n",
                            "model.fit(X_train, y_train)\n",
                            "preds = model.predict(X_test)"
                        ],
                        "correctOrder": [
                            "model = LinearRegression()\n",
                            "model.fit(X_train, y_train)\n",
                            "preds = model.predict(X_test)"
                        ],
                        "explanation": "1. Create model, 2. call .fit() to learn parameters, 3. call .predict() to infer on new data."
                    },
                    {
                        "id": "py-u10-8",
                        "title": "Classification with Decision Trees",
                        "type": "fill_blank",
                        "prompt": "Method used on a trained classifier to predict labels for new test inputs:",
                        "dialogText": "Hawa Singh uses a Decision Tree to classify crime suspects:",
                        "codeSnippet": "tree = DecisionTreeClassifier()\ntree.fit(X_train, y_train)\nresults = tree._____(X_test)",
                        "options": [
                            "predict",
                            "classify",
                            "run",
                            "guess"
                        ],
                        "correctAnswer": "predict",
                        "explanation": "All scikit-learn estimators use .predict(X) for making predictions."
                    },
                    {
                        "id": "py-u10-9",
                        "title": "Neural Network Activation Functions",
                        "type": "choice",
                        "prompt": "Why do Artificial Neural Networks (Deep Learning) use activation functions like ReLU?",
                        "dialogText": "Chittu reveals how Artificial Brains solve complex non-linear problems:",
                        "codeSnippet": "output = relu(weights * inputs + bias)",
                        "options": [
                            "To introduce non-linearity so networks can learn complex patterns beyond simple lines",
                            "To cool down the GPU fans during matrix multiplication",
                            "To erase weights from computer memory",
                            "To round numbers to integers"
                        ],
                        "correctAnswer": "To introduce non-linearity so networks can learn complex patterns beyond simple lines",
                        "explanation": "Without non-linear activation functions like ReLU, stacked neural layers collapse into a single linear equation!"
                    },
                    {
                        "id": "py-u10-10",
                        "title": "GenAI & LLM System Prompt Persona",
                        "type": "fill_blank",
                        "prompt": "The role assigned to an LLM message to define its persona, instructions, and rules:",
                        "dialogText": "Build an autonomous Bittu & Chittu conversational AI coding mentor!",
                        "codeSnippet": "messages = [\n    {\"role\": \"_____\", \"content\": \"You are Bittu, friendly coding teacher\"},\n    {\"role\": \"user\", \"content\": \"Teach me Python loops!\"}\n]",
                        "options": [
                            "system",
                            "bot",
                            "admin",
                            "root"
                        ],
                        "correctAnswer": "system",
                        "explanation": "The \"system\" message establishes foundational instructions and persona constraints for modern LLMs."
                    }
                ]
            }
        ]
    },
    "datascience": {
        "id": "datascience",
        "name": "Data Science (Pandas)",
        "icon": "<i data-lucide=\"bar-chart-2\" style=\"width: 18px; height: 18px; color: #10b981;\"></i>",
        "units": [
            {
                "unitNumber": 1,
                "isPaid": false,
                "title": "Unit 1: Data Science Foundations & Python Ecosystem",
                "desc": "Master the Python Data Science stack: Jupyter, NumPy, Pandas, and data lifecycles with Bittu & Chittu!",
                "guide": "<h4>Unit 1: Data Science Stack</h4><p>Data Science combines Python libraries: <code>numpy</code> for matrices, <code>pandas</code> for dataframes, and <code>matplotlib</code> for charts.</p>",
                "lessons": [
                    {
                        "id": "ds-u1-1",
                        "title": "Importing NumPy as np",
                        "type": "arrange",
                        "prompt": "Assemble the standard industry convention for importing NumPy:",
                        "dialogText": "Chittu prepares data analysis environment:",
                        "codeSnippet": null,
                        "blocks": [
                            "import numpy",
                            "as np",
                            "import math",
                            "use numpy",
                            "require"
                        ],
                        "correctOrder": [
                            "import numpy",
                            "as np"
                        ],
                        "explanation": "import numpy as np is the universal standard convention in Python data science."
                    },
                    {
                        "id": "ds-u1-2",
                        "title": "Importing Pandas as pd",
                        "type": "fill_blank",
                        "prompt": "Import the pandas library with alias pd:",
                        "dialogText": "Bittu prepares customer spreadsheet analysis:",
                        "codeSnippet": "import pandas as _____;",
                        "options": [
                            "pd",
                            "pandas",
                            "p",
                            "df"
                        ],
                        "correctAnswer": "pd",
                        "explanation": "import pandas as pd is the standard alias used across the industry."
                    },
                    {
                        "id": "ds-u1-3",
                        "title": "Data Science Lifecycle",
                        "type": "choice",
                        "prompt": "What are the core stages of the Data Science lifecycle?",
                        "dialogText": "Dr. Jhatka explains empirical research methodology:",
                        "codeSnippet": "Data Pipeline Stages",
                        "options": [
                            "Collection -> Cleaning -> Exploration -> Modeling -> Insights",
                            "Coding -> Testing -> Deployment",
                            "Design -> CSS -> HTML",
                            "Hardware assembly only"
                        ],
                        "correctAnswer": "Collection -> Cleaning -> Exploration -> Modeling -> Insights",
                        "explanation": "Data science progresses from raw data collection through cleaning, EDA, and predictive modeling."
                    },
                    {
                        "id": "ds-u1-4",
                        "title": "Jupyter Notebook Cell Types",
                        "type": "choice",
                        "prompt": "What are the two primary cell types in a Jupyter notebook?",
                        "dialogText": "Chittu structures data science research notebook:",
                        "codeSnippet": "Code vs Markdown",
                        "options": [
                            "Code cells (for executable Python) and Markdown cells (for formatted notes & explanations)",
                            "HTML cells and Java cells",
                            "Output cells only",
                            "Video cells"
                        ],
                        "correctAnswer": "Code cells (for executable Python) and Markdown cells (for formatted notes & explanations)",
                        "explanation": "Jupyter blends runnable Code with rich narrative Markdown text."
                    },
                    {
                        "id": "ds-u1-5",
                        "title": "Tabular Data Concept",
                        "type": "choice",
                        "prompt": "In tabular data, what do rows and columns conventionally represent?",
                        "dialogText": "Hawa Singh reviews Furfuri police crime database:",
                        "codeSnippet": "Rows vs Columns",
                        "options": [
                            "Rows represent individual observations/samples; Columns represent features/attributes",
                            "Rows are headers, columns are numbers",
                            "Rows and columns are identical",
                            "Rows are algorithms"
                        ],
                        "correctAnswer": "Rows represent individual observations/samples; Columns represent features/attributes",
                        "explanation": "Observations correspond to rows; measured variables/features correspond to columns."
                    },
                    {
                        "id": "ds-u1-6",
                        "title": "Structured vs Unstructured Data",
                        "type": "choice",
                        "prompt": "Which of the following is an example of UNSTRUCTURED data?",
                        "dialogText": "Dr. Jhatka organizes sensory data:",
                        "codeSnippet": "Unstructured Data Types",
                        "options": [
                            "Audio voice recordings of Bittu and video clips of Turkpur",
                            "SQL database table",
                            "CSV file with chai sales",
                            "Excel spreadsheet"
                        ],
                        "correctAnswer": "Audio voice recordings of Bittu and video clips of Turkpur",
                        "explanation": "Images, audio, video, and freeform text are unstructured data."
                    },
                    {
                        "id": "ds-u1-7",
                        "title": "Installing Packages with pip",
                        "type": "fill_blank",
                        "prompt": "Install pandas using pip from terminal:",
                        "dialogText": "Set up clean virtual environment:",
                        "codeSnippet": "pip install _____",
                        "options": [
                            "pandas",
                            "pd",
                            "data",
                            "python-data"
                        ],
                        "correctAnswer": "pandas",
                        "explanation": "pip install <package_name> installs Python packages from PyPI."
                    },
                    {
                        "id": "ds-u1-8",
                        "title": "Checking Package Version",
                        "type": "fill_blank",
                        "prompt": "Check installed version of NumPy:",
                        "dialogText": "Print version in script:",
                        "codeSnippet": "print(np._____) ;",
                        "options": [
                            "__version__",
                            "version",
                            "ver()",
                            "version_num"
                        ],
                        "correctAnswer": "__version__",
                        "explanation": "np.__version__ reveals the installed release version string."
                    },
                    {
                        "id": "ds-u1-9",
                        "title": "Python Lists vs NumPy Arrays",
                        "type": "choice",
                        "prompt": "Why are NumPy arrays preferred over standard Python lists for data science?",
                        "dialogText": "Chittu explains memory efficiency:",
                        "codeSnippet": "NumPy performance advantages",
                        "options": [
                            "NumPy arrays are stored contiguously in memory and implemented in C for blazing fast vectorized math",
                            "Python lists cannot store numbers",
                            "NumPy arrays are colorful",
                            "NumPy only runs on supercomputers"
                        ],
                        "correctAnswer": "NumPy arrays are stored contiguously in memory and implemented in C for blazing fast vectorized math",
                        "explanation": "NumPy arrays use contiguous memory buffers allowing C-speed vectorized calculations."
                    },
                    {
                        "id": "ds-u1-10",
                        "title": "Unit 1 Data Science Milestone",
                        "type": "arrange",
                        "prompt": "Assemble script creating first NumPy array of chai counts:",
                        "dialogText": "Bittu initializes his first data array:",
                        "codeSnippet": null,
                        "blocks": [
                            "import numpy as np",
                            "chai =",
                            "np.array([10, 20, 30]);",
                            "print(chai);",
                            "list()"
                        ],
                        "correctOrder": [
                            "import numpy as np",
                            "chai =",
                            "np.array([10, 20, 30]);",
                            "print(chai);"
                        ],
                        "explanation": "np.array() constructs a NumPy ndarray from Python sequences."
                    }
                ]
            },
            {
                "unitNumber": 2,
                "isPaid": true,
                "title": "Unit 2: NumPy Arrays, Shapes & Dimensions",
                "desc": "Master 1D/2D arrays, .shape, .ndim, np.zeros(), np.ones(), and np.arange()!",
                "guide": "<h4>Unit 2: NumPy Arrays</h4><p>Inspect array dimensions using <code>arr.shape</code> (rows, cols) and <code>arr.ndim</code>.</p>",
                "lessons": [
                    {
                        "id": "ds-u2-1",
                        "title": "Creating 2D Array",
                        "type": "arrange",
                        "prompt": "Assemble a 2x3 matrix using np.array():",
                        "dialogText": "Dr. Jhatka builds a 2D sensor grid:",
                        "codeSnippet": null,
                        "blocks": [
                            "matrix = np.array([",
                            "[1, 2, 3],",
                            "[4, 5, 6]",
                            "]);",
                            "matrix()"
                        ],
                        "correctOrder": [
                            "matrix = np.array([",
                            "[1, 2, 3],",
                            "[4, 5, 6]",
                            "]);"
                        ],
                        "explanation": "Nested Python lists construct multi-dimensional ndarrays."
                    },
                    {
                        "id": "ds-u2-2",
                        "title": "Array Shape Attribute",
                        "type": "fill_blank",
                        "prompt": "Get the dimensions (rows, columns) tuple of matrix:",
                        "dialogText": "Chittu inspects grid dimensions:",
                        "codeSnippet": "dims = matrix._____;",
                        "options": [
                            "shape",
                            "size()",
                            "dim",
                            "length"
                        ],
                        "correctAnswer": "shape",
                        "explanation": ".shape returns a tuple representing array size along each dimension."
                    },
                    {
                        "id": "ds-u2-3",
                        "title": "Array Number of Dimensions (ndim)",
                        "type": "choice",
                        "prompt": "What does arr.ndim return for a 2D matrix?",
                        "dialogText": "Dr. Jhatka verifies dimensionality:",
                        "codeSnippet": "arr.ndim",
                        "options": [
                            "2",
                            "1",
                            "Tuple (2, 3)",
                            "Total elements"
                        ],
                        "correctAnswer": "2",
                        "explanation": ".ndim returns an integer specifying the number of axes/dimensions."
                    },
                    {
                        "id": "ds-u2-4",
                        "title": "Creating Zeros Array",
                        "type": "fill_blank",
                        "prompt": "Create an array of 5 zeros with np.zeros:",
                        "dialogText": "Initialize empty chai delivery tracker:",
                        "codeSnippet": "empty_tracker = np._____(5);",
                        "options": [
                            "zeros",
                            "zero",
                            "empty",
                            "nulls"
                        ],
                        "correctAnswer": "zeros",
                        "explanation": "np.zeros(shape) creates an array filled with 0.0 values."
                    },
                    {
                        "id": "ds-u2-5",
                        "title": "Creating Ones Matrix",
                        "type": "arrange",
                        "prompt": "Assemble a 3x3 matrix filled with ones:",
                        "dialogText": "Initialize weight matrix:",
                        "codeSnippet": null,
                        "blocks": [
                            "weights =",
                            "np.ones(",
                            "(3, 3)",
                            ");",
                            "zeros"
                        ],
                        "correctOrder": [
                            "weights =",
                            "np.ones(",
                            "(3, 3)",
                            ");"
                        ],
                        "explanation": "np.ones((rows, cols)) fills matrix with 1.0."
                    },
                    {
                        "id": "ds-u2-6",
                        "title": "Range Array with np.arange",
                        "type": "fill_blank",
                        "prompt": "Create array of numbers from 0 to 9 using np.arange:",
                        "dialogText": "Generate sequence for loop analysis:",
                        "codeSnippet": "seq = np._____(10);",
                        "options": [
                            "arange",
                            "range",
                            "seq",
                            "linspace"
                        ],
                        "correctAnswer": "arange",
                        "explanation": "np.arange(stop) returns evenly spaced values within interval."
                    },
                    {
                        "id": "ds-u2-7",
                        "title": "Evenly Spaced with np.linspace",
                        "type": "choice",
                        "prompt": "What does np.linspace(0, 100, 5) produce?",
                        "dialogText": "Chittu calculates calibration intervals:",
                        "codeSnippet": "np.linspace(0, 100, 5)",
                        "options": [
                            "Array of 5 numbers evenly spaced between 0 and 100 [0, 25, 50, 75, 100]",
                            "Array of 100 numbers",
                            "Random numbers",
                            "Numbers from 0 to 5"
                        ],
                        "correctAnswer": "Array of 5 numbers evenly spaced between 0 and 100 [0, 25, 50, 75, 100]",
                        "explanation": "np.linspace(start, stop, num) generates num evenly spaced samples across interval."
                    },
                    {
                        "id": "ds-u2-8",
                        "title": "Reshaping Arrays (.reshape)",
                        "type": "arrange",
                        "prompt": "Assemble call reshaping 1D array of 6 elements into a 2x3 matrix:",
                        "dialogText": "Reorganize data into rows and columns:",
                        "codeSnippet": null,
                        "blocks": [
                            "reshaped =",
                            "arr.reshape(",
                            "2, 3",
                            ");",
                            "resize"
                        ],
                        "correctOrder": [
                            "reshaped =",
                            "arr.reshape(",
                            "2, 3",
                            ");"
                        ],
                        "explanation": ".reshape(rows, cols) changes array layout without altering underlying data."
                    },
                    {
                        "id": "ds-u2-9",
                        "title": "Array Data Type (dtype)",
                        "type": "fill_blank",
                        "prompt": "Inspect internal data type stored in ndarray:",
                        "dialogText": "Verify integer vs float precision:",
                        "codeSnippet": "print(arr._____);",
                        "options": [
                            "dtype",
                            "type",
                            "format",
                            "class"
                        ],
                        "correctAnswer": "dtype",
                        "explanation": ".dtype describes the data type of elements in the array (e.g. int64, float32)."
                    },
                    {
                        "id": "ds-u2-10",
                        "title": "Total Elements (size)",
                        "type": "choice",
                        "prompt": "If an array has shape (4, 5), what is its arr.size?",
                        "dialogText": "Chittu calculates total memory capacity:",
                        "codeSnippet": "arr.size on (4, 5)",
                        "options": [
                            "20 (4 * 5)",
                            "9 (4 + 5)",
                            "4",
                            "5"
                        ],
                        "correctAnswer": "20 (4 * 5)",
                        "explanation": ".size returns the total count of elements across all dimensions (4 * 5 = 20)."
                    }
                ]
            },
            {
                "unitNumber": 3,
                "isPaid": true,
                "title": "Unit 3: Vectorized Math & Broadcasting",
                "desc": "Master element-wise math, broadcasting, np.mean(), np.sum(), and boolean masking!",
                "guide": "<h4>Unit 3: Vectorized Math</h4><p>NumPy performs math on entire arrays without for loops: <code>arr * 2</code> multiplies every element instantly.</p>",
                "lessons": [
                    {
                        "id": "ds-u3-1",
                        "title": "Element-Wise Scalar Multiplication",
                        "type": "arrange",
                        "prompt": "Assemble vectorized expression doubling all prices in prices array:",
                        "dialogText": "Bittu doubles prices during festival season:",
                        "codeSnippet": null,
                        "blocks": [
                            "festive_prices =",
                            "prices *",
                            "2;",
                            "for p in prices:",
                            "double()"
                        ],
                        "correctOrder": [
                            "festive_prices =",
                            "prices *",
                            "2;"
                        ],
                        "explanation": "NumPy automatically broadcasts scalar operations across all array elements."
                    },
                    {
                        "id": "ds-u3-2",
                        "title": "Vector Addition",
                        "type": "fill_blank",
                        "prompt": "Add array b element-wise into array a:",
                        "dialogText": "Combine morning sales and evening sales:",
                        "codeSnippet": "total_sales = a _____ b;",
                        "options": [
                            "+",
                            "add",
                            "&",
                            "sum"
                        ],
                        "correctAnswer": "+",
                        "explanation": "a + b adds matching elements position-by-position."
                    },
                    {
                        "id": "ds-u3-3",
                        "title": "NumPy Sum Function",
                        "type": "fill_blank",
                        "prompt": "Compute sum of all elements in array arr:",
                        "dialogText": "Calculate total chai consumed in Turkpur:",
                        "codeSnippet": "total = np._____(arr);",
                        "options": [
                            "sum",
                            "add",
                            "total",
                            "plus"
                        ],
                        "correctAnswer": "sum",
                        "explanation": "np.sum(arr) sums all values across the entire array."
                    },
                    {
                        "id": "ds-u3-4",
                        "title": "NumPy Mean Average",
                        "type": "arrange",
                        "prompt": "Assemble call calculating arithmetic mean of daily sales:",
                        "dialogText": "Chittu computes average daily consumption:",
                        "codeSnippet": null,
                        "blocks": [
                            "average_sales =",
                            "np.mean(",
                            "daily_sales",
                            ");",
                            "avg"
                        ],
                        "correctOrder": [
                            "average_sales =",
                            "np.mean(",
                            "daily_sales",
                            ");"
                        ],
                        "explanation": "np.mean(arr) calculates the arithmetic average."
                    },
                    {
                        "id": "ds-u3-5",
                        "title": "Axis Parameter in Sum",
                        "type": "choice",
                        "prompt": "In a 2D array, what does np.sum(matrix, axis=0) compute?",
                        "dialogText": "Dr. Jhatka analyzes sensor channels:",
                        "codeSnippet": "np.sum(matrix, axis=0)",
                        "options": [
                            "Sum along columns (collapsing rows, yielding a 1D row of column sums)",
                            "Sum along rows",
                            "Total sum of everything",
                            "Mean of matrix"
                        ],
                        "correctAnswer": "Sum along columns (collapsing rows, yielding a 1D row of column sums)",
                        "explanation": "axis=0 operates down columns; axis=1 operates across rows."
                    },
                    {
                        "id": "ds-u3-6",
                        "title": "Standard Deviation (std)",
                        "type": "fill_blank",
                        "prompt": "Measure spread/variation of snack calorie values:",
                        "dialogText": "Dr. Jhatka checks calorie variance:",
                        "codeSnippet": "spread = np._____(calories);",
                        "options": [
                            "std",
                            "var",
                            "spread",
                            "deviation"
                        ],
                        "correctAnswer": "std",
                        "explanation": "np.std(arr) computes standard deviation."
                    },
                    {
                        "id": "ds-u3-7",
                        "title": "Finding Minimum and Maximum",
                        "type": "arrange",
                        "prompt": "Assemble call finding index of highest sales day using argmax():",
                        "dialogText": "Find Bittu biggest eating record day:",
                        "codeSnippet": null,
                        "blocks": [
                            "best_day_idx =",
                            "np.argmax(",
                            "daily_chai",
                            ");",
                            "max_pos"
                        ],
                        "correctOrder": [
                            "best_day_idx =",
                            "np.argmax(",
                            "daily_chai",
                            ");"
                        ],
                        "explanation": "np.argmax(arr) returns index of the maximum value."
                    },
                    {
                        "id": "ds-u3-8",
                        "title": "Boolean Masking",
                        "type": "arrange",
                        "prompt": "Assemble boolean mask selecting only sales strictly greater than 100:",
                        "dialogText": "Chittu filters blockbuster snack days:",
                        "codeSnippet": null,
                        "blocks": [
                            "high_sales =",
                            "sales[",
                            "sales > 100",
                            "];",
                            "filter()"
                        ],
                        "correctOrder": [
                            "high_sales =",
                            "sales[",
                            "sales > 100",
                            "];"
                        ],
                        "explanation": "Boolean masking passes condition inside brackets to filter array in one line."
                    },
                    {
                        "id": "ds-u3-9",
                        "title": "Dot Product Matrix Math",
                        "type": "fill_blank",
                        "prompt": "Calculate matrix dot product of matrix A and vector B:",
                        "dialogText": "Dr. Jhatka physics matrix multiplication:",
                        "codeSnippet": "result = np._____(A, B);",
                        "options": [
                            "dot",
                            "mult",
                            "cross",
                            "prod"
                        ],
                        "correctAnswer": "dot",
                        "explanation": "np.dot(A, B) performs linear algebra matrix multiplication."
                    },
                    {
                        "id": "ds-u3-10",
                        "title": "Broadcasting Rule",
                        "type": "choice",
                        "prompt": "Can a 1D array of shape (3,) be broadcast across a 2D array of shape (4, 3)?",
                        "dialogText": "Chittu verifies broadcasting compatibility:",
                        "codeSnippet": "Shape (4, 3) + Shape (3,)",
                        "options": [
                            "Yes, because trailing dimensions match (3 == 3)",
                            "No, shapes must be identical",
                            "Only with 0s",
                            "Throws error"
                        ],
                        "correctAnswer": "Yes, because trailing dimensions match (3 == 3)",
                        "explanation": "Broadcasting aligns trailing dimensions or stretches size 1 axes."
                    }
                ]
            },
            {
                "unitNumber": 4,
                "isPaid": true,
                "title": "Unit 4: Pandas Series & DataFrames Fundamentals",
                "desc": "Master pd.Series, pd.DataFrame, .head(), .tail(), columns, and indexing with Bittu & Chittu!",
                "guide": "<h4>Unit 4: Pandas Basics</h4><p>A <code>DataFrame</code> is a 2D labeled data structure like a spreadsheet. Inspect with <code>df.head()</code>.</p>",
                "lessons": [
                    {
                        "id": "ds-u4-1",
                        "title": "Pandas Series Creation",
                        "type": "arrange",
                        "prompt": "Assemble Pandas Series from list of snack prices:",
                        "dialogText": "Bittu creates labeled pricing series:",
                        "codeSnippet": null,
                        "blocks": [
                            "prices =",
                            "pd.Series([",
                            "15, 20, 25",
                            "]);",
                            "DataFrame"
                        ],
                        "correctOrder": [
                            "prices =",
                            "pd.Series([",
                            "15, 20, 25",
                            "]);"
                        ],
                        "explanation": "pd.Series(data) creates a 1D labeled array in Pandas."
                    },
                    {
                        "id": "ds-u4-2",
                        "title": "DataFrame from Dictionary",
                        "type": "arrange",
                        "prompt": "Assemble DataFrame from dictionary of columns:",
                        "dialogText": "Chittu builds Furfuri citizen dataset:",
                        "codeSnippet": null,
                        "blocks": [
                            "df = pd.DataFrame({",
                            "\"name\": [\"Bittu\", \"Chittu\"],",
                            "\"chai\": [100, 5]",
                            "});",
                            "Table()"
                        ],
                        "correctOrder": [
                            "df = pd.DataFrame({",
                            "\"name\": [\"Bittu\", \"Chittu\"],",
                            "\"chai\": [100, 5]",
                            "});"
                        ],
                        "explanation": "pd.DataFrame({ col: [values] }) constructs 2D table from dictionary."
                    },
                    {
                        "id": "ds-u4-3",
                        "title": "Inspecting First Rows (.head)",
                        "type": "fill_blank",
                        "prompt": "Display first 5 rows of dataframe df:",
                        "dialogText": "Preview imported dataset:",
                        "codeSnippet": "df._____(5);",
                        "options": [
                            "head",
                            "top",
                            "first",
                            "preview"
                        ],
                        "correctAnswer": "head",
                        "explanation": ".head(n) previews the top n rows of a DataFrame (default 5)."
                    },
                    {
                        "id": "ds-u4-4",
                        "title": "Inspecting Last Rows (.tail)",
                        "type": "fill_blank",
                        "prompt": "Display last 3 rows of dataframe:",
                        "dialogText": "Check most recent records:",
                        "codeSnippet": "df._____(3);",
                        "options": [
                            "tail",
                            "bottom",
                            "last",
                            "end"
                        ],
                        "correctAnswer": "tail",
                        "explanation": ".tail(n) displays the trailing rows from the end."
                    },
                    {
                        "id": "ds-u4-5",
                        "title": "DataFrame Shape",
                        "type": "choice",
                        "prompt": "If df.shape returns (1000, 8), what does this indicate about the dataset?",
                        "dialogText": "Chittu sizes up citizen census:",
                        "codeSnippet": "df.shape -> (1000, 8)",
                        "options": [
                            "1000 rows (records) and 8 columns (features)",
                            "8 rows and 1000 columns",
                            "1000 bytes",
                            "8 sheets"
                        ],
                        "correctAnswer": "1000 rows (records) and 8 columns (features)",
                        "explanation": "shape returns (num_rows, num_columns)."
                    },
                    {
                        "id": "ds-u4-6",
                        "title": "Accessing Column as Series",
                        "type": "fill_blank",
                        "prompt": "Extract the \"price\" column from dataframe df:",
                        "dialogText": "Isolate snack price column:",
                        "codeSnippet": "chai_prices = df[\"_____\"];",
                        "options": [
                            "price",
                            "col",
                            "data",
                            "values"
                        ],
                        "correctAnswer": "price",
                        "explanation": "df[\"column_name\"] extracts a single column as a Pandas Series."
                    },
                    {
                        "id": "ds-u4-7",
                        "title": "Creating New Column",
                        "type": "arrange",
                        "prompt": "Assemble statement creating new column \"total_bill\" multiplying qty by price:",
                        "dialogText": "Calculate order bill in dataframe:",
                        "codeSnippet": null,
                        "blocks": [
                            "df[\"total_bill\"] =",
                            "df[\"qty\"] *",
                            "df[\"price\"];",
                            "create",
                            "add"
                        ],
                        "correctOrder": [
                            "df[\"total_bill\"] =",
                            "df[\"qty\"] *",
                            "df[\"price\"];"
                        ],
                        "explanation": "Assigning to df[\"new_col\"] creates calculated column instantaneously."
                    },
                    {
                        "id": "ds-u4-8",
                        "title": "Getting Column Names (.columns)",
                        "type": "fill_blank",
                        "prompt": "Retrieve list of all column headers in df:",
                        "dialogText": "List dataset attributes:",
                        "codeSnippet": "headers = df._____;",
                        "options": [
                            "columns",
                            "headers",
                            "names",
                            "keys()"
                        ],
                        "correctAnswer": "columns",
                        "explanation": "df.columns returns index of column labels."
                    },
                    {
                        "id": "ds-u4-9",
                        "title": "Dataset Summary (.info)",
                        "type": "fill_blank",
                        "prompt": "Print memory usage, column data types, and non-null counts:",
                        "dialogText": "Chittu inspects dataset health:",
                        "codeSnippet": "df._____();",
                        "options": [
                            "info",
                            "summary",
                            "describe",
                            "inspect"
                        ],
                        "correctAnswer": "info",
                        "explanation": "df.info() provides concise technical summary of schema and null counts."
                    },
                    {
                        "id": "ds-u4-10",
                        "title": "Statistical Overview (.describe)",
                        "type": "choice",
                        "prompt": "What statistics does df.describe() compute for numeric columns?",
                        "dialogText": "Dr. Jhatka generates instant statistical profile:",
                        "codeSnippet": "df.describe()",
                        "options": [
                            "count, mean, std, min, 25%, 50% (median), 75%, max",
                            "Only sums",
                            "Plots histograms",
                            "Sorts dataframe"
                        ],
                        "correctAnswer": "count, mean, std, min, 25%, 50% (median), 75%, max",
                        "explanation": "df.describe() produces 8-point summary statistics for numerical features."
                    }
                ]
            },
            {
                "unitNumber": 5,
                "isPaid": true,
                "title": "Unit 5: Loading & Exporting Datasets (CSV & Excel)",
                "desc": "Master pd.read_csv(), .to_csv(), read_excel(), file paths, and parsing options!",
                "guide": "<h4>Unit 5: Data I/O</h4><p>Load tabular data with <code>df = pd.read_csv('data.csv')</code>.</p>",
                "lessons": [
                    {
                        "id": "ds-u5-1",
                        "title": "Reading CSV File",
                        "type": "arrange",
                        "prompt": "Assemble statement loading sales.csv into DataFrame df:",
                        "dialogText": "Load Turkpur chai transaction logs:",
                        "codeSnippet": null,
                        "blocks": [
                            "df = pd.read_csv(",
                            "\"sales.csv\"",
                            ");",
                            "load_csv",
                            "open()"
                        ],
                        "correctOrder": [
                            "df = pd.read_csv(",
                            "\"sales.csv\"",
                            ");"
                        ],
                        "explanation": "pd.read_csv() parses comma-separated files into DataFrames."
                    },
                    {
                        "id": "ds-u5-2",
                        "title": "Exporting to CSV without Index",
                        "type": "fill_blank",
                        "prompt": "Save cleaned dataframe to clean_data.csv without saving row index numbers:",
                        "dialogText": "Export clean data report:",
                        "codeSnippet": "df.to_csv(\"clean_data.csv\", index=_____);",
                        "options": [
                            "False",
                            "True",
                            "None",
                            "0"
                        ],
                        "correctAnswer": "False",
                        "explanation": "index=False avoids writing unnecessary leading row numbers into CSV output."
                    },
                    {
                        "id": "ds-u5-3",
                        "title": "Setting Custom Separator",
                        "type": "fill_blank",
                        "prompt": "Read tab-delimited file (.tsv) by setting delimiter parameter:",
                        "dialogText": "Chittu parses TSV sensor logs:",
                        "codeSnippet": "df = pd.read_csv(\"data.tsv\", sep=\"_____\");",
                        "options": [
                            "\\t",
                            ",",
                            ";",
                            "|"
                        ],
                        "correctAnswer": "\\t",
                        "explanation": "sep=\"\\t\" sets tab delimiter for TSV parsing."
                    },
                    {
                        "id": "ds-u5-4",
                        "title": "Specifying Custom Header Row",
                        "type": "choice",
                        "prompt": "How do you tell read_csv that the file does not have a header row?",
                        "dialogText": "Dr. Jhatka imports raw telemetry stream:",
                        "codeSnippet": "pd.read_csv(file, header=None)",
                        "options": [
                            "header=None",
                            "has_header=False",
                            "skip_header=True",
                            "names=0"
                        ],
                        "correctAnswer": "header=None",
                        "explanation": "header=None informs Pandas to generate default 0, 1, 2... column names."
                    },
                    {
                        "id": "ds-u5-5",
                        "title": "Reading Specific Columns (usecols)",
                        "type": "arrange",
                        "prompt": "Assemble read_csv call loading only [\"name\", \"price\"] columns to save RAM:",
                        "dialogText": "Hawa Singh inspects lightweight subset:",
                        "codeSnippet": null,
                        "blocks": [
                            "df = pd.read_csv(",
                            "\"big_data.csv\",",
                            "usecols=[\"name\", \"price\"]",
                            ");",
                            "fields"
                        ],
                        "correctOrder": [
                            "df = pd.read_csv(",
                            "\"big_data.csv\",",
                            "usecols=[\"name\", \"price\"]",
                            ");"
                        ],
                        "explanation": "usecols parameter selectively loads specific columns, slashing memory footprint."
                    },
                    {
                        "id": "ds-u5-6",
                        "title": "Parsing Dates Automatically",
                        "type": "fill_blank",
                        "prompt": "Instruct read_csv to parse order_date column as real datetime objects:",
                        "dialogText": "Format transaction timestamps:",
                        "codeSnippet": "df = pd.read_csv(\"orders.csv\", parse_dates=[\"_____\"]);",
                        "options": [
                            "order_date",
                            "date",
                            "time",
                            "timestamp"
                        ],
                        "correctAnswer": "order_date",
                        "explanation": "parse_dates automatically converts text strings into pandas Timestamp datetimes."
                    },
                    {
                        "id": "ds-u5-7",
                        "title": "Reading Excel Spreadsheets",
                        "type": "fill_blank",
                        "prompt": "Read Excel workbook using Pandas:",
                        "dialogText": "Bittu imports supplier billing sheet:",
                        "codeSnippet": "df = pd._____(\"accounts.xlsx\");",
                        "options": [
                            "read_excel",
                            "read_xlsx",
                            "load_excel",
                            "open_sheet"
                        ],
                        "correctAnswer": "read_excel",
                        "explanation": "pd.read_excel() reads Microsoft Excel workbooks."
                    },
                    {
                        "id": "ds-u5-8",
                        "title": "Limiting Rows Loaded (nrows)",
                        "type": "fill_blank",
                        "prompt": "Load only the first 100 rows of massive 10GB dataset for testing:",
                        "dialogText": "Chittu tests data loading pipeline safely:",
                        "codeSnippet": "df = pd.read_csv(\"huge.csv\", nrows=_____);",
                        "options": [
                            "100",
                            "top",
                            "max",
                            "limit"
                        ],
                        "correctAnswer": "100",
                        "explanation": "nrows=100 loads only specified number of rows."
                    },
                    {
                        "id": "ds-u5-9",
                        "title": "Handling Bad Lines",
                        "type": "choice",
                        "prompt": "In modern Pandas, which parameter skips malformed rows with extra commas without crashing?",
                        "dialogText": "Safeguard data loading:",
                        "codeSnippet": "on_bad_lines=\"skip\"",
                        "options": [
                            "on_bad_lines=\"skip\"",
                            "error_bad_lines=False",
                            "skip_errors=True",
                            "ignore_commas=True"
                        ],
                        "correctAnswer": "on_bad_lines=\"skip\"",
                        "explanation": "on_bad_lines=\"skip\" gracefully bypasses corrupted CSV lines."
                    },
                    {
                        "id": "ds-u5-10",
                        "title": "Setting Index Column on Read",
                        "type": "fill_blank",
                        "prompt": "Set customer_id column as the DataFrame index during import:",
                        "dialogText": "Index directly by customer ID:",
                        "codeSnippet": "df = pd.read_csv(\"users.csv\", index_col=\"_____\");",
                        "options": [
                            "customer_id",
                            "id",
                            "index",
                            "key"
                        ],
                        "correctAnswer": "customer_id",
                        "explanation": "index_col specifies which column serves as the row identifier index."
                    }
                ]
            },
            {
                "unitNumber": 6,
                "isPaid": true,
                "title": "Unit 6: Data Cleaning & Missing Values",
                "desc": "Master .isna(), .fillna(), .dropna(), duplicate removal, and type conversions!",
                "guide": "<h4>Unit 6: Data Cleaning</h4><p>Detect missing data with <code>df.isna().sum()</code> and impute with <code>df.fillna()</code>.</p>",
                "lessons": [
                    {
                        "id": "ds-u6-1",
                        "title": "Detecting Missing Values (.isna)",
                        "type": "arrange",
                        "prompt": "Assemble query counting missing values in every column:",
                        "dialogText": "Chittu audits missing records:",
                        "codeSnippet": null,
                        "blocks": [
                            "missing_summary =",
                            "df.isna()",
                            ".sum();",
                            "nulls",
                            "detect"
                        ],
                        "correctOrder": [
                            "missing_summary =",
                            "df.isna()",
                            ".sum();"
                        ],
                        "explanation": "df.isna().sum() tallies NaN counts per column."
                    },
                    {
                        "id": "ds-u6-2",
                        "title": "Dropping Rows with Missing Data",
                        "type": "fill_blank",
                        "prompt": "Drop all rows containing any NaN values:",
                        "dialogText": "Hawa Singh discards corrupted case files:",
                        "codeSnippet": "clean_df = df._____();",
                        "options": [
                            "dropna",
                            "remove_na",
                            "drop_null",
                            "clean"
                        ],
                        "correctAnswer": "dropna",
                        "explanation": "df.dropna() eliminates rows with missing values."
                    },
                    {
                        "id": "ds-u6-3",
                        "title": "Imputing Missing Values (.fillna)",
                        "type": "arrange",
                        "prompt": "Assemble statement filling missing chai prices with average price:",
                        "dialogText": "Bittu provides fallback price:",
                        "codeSnippet": null,
                        "blocks": [
                            "df[\"price\"] =",
                            "df[\"price\"].fillna(",
                            "df[\"price\"].mean()",
                            ");",
                            "replace"
                        ],
                        "correctOrder": [
                            "df[\"price\"] =",
                            "df[\"price\"].fillna(",
                            "df[\"price\"].mean()",
                            ");"
                        ],
                        "explanation": ".fillna() replaces NaN entries with specified replacement value or statistic."
                    },
                    {
                        "id": "ds-u6-4",
                        "title": "Filling with Constant Value",
                        "type": "fill_blank",
                        "prompt": "Fill missing discount percentages with 0:",
                        "dialogText": "Default to 0% discount:",
                        "codeSnippet": "df[\"discount\"] = df[\"discount\"]._____(0);",
                        "options": [
                            "fillna",
                            "replace",
                            "set",
                            "nullTo"
                        ],
                        "correctAnswer": "fillna",
                        "explanation": ".fillna(0) sets missing values to zero."
                    },
                    {
                        "id": "ds-u6-5",
                        "title": "Detecting Duplicate Rows",
                        "type": "fill_blank",
                        "prompt": "Count total duplicated rows in DataFrame:",
                        "dialogText": "Chittu checks duplicate entries:",
                        "codeSnippet": "dup_count = df._____.sum();",
                        "options": [
                            "duplicated()",
                            "is_duplicate",
                            "dups()",
                            "repeats"
                        ],
                        "correctAnswer": "duplicated()",
                        "explanation": "df.duplicated() returns boolean mask marking duplicated rows."
                    },
                    {
                        "id": "ds-u6-6",
                        "title": "Dropping Duplicates",
                        "type": "arrange",
                        "prompt": "Assemble call dropping duplicate rows keeping first occurrence:",
                        "dialogText": "Clean out redundant transactions:",
                        "codeSnippet": null,
                        "blocks": [
                            "clean_df =",
                            "df.drop_duplicates(",
                            "keep=\"first\"",
                            ");",
                            "remove"
                        ],
                        "correctOrder": [
                            "clean_df =",
                            "df.drop_duplicates(",
                            "keep=\"first\"",
                            ");"
                        ],
                        "explanation": "df.drop_duplicates() eliminates repeated identical records."
                    },
                    {
                        "id": "ds-u6-7",
                        "title": "Changing Column Type (.astype)",
                        "type": "fill_blank",
                        "prompt": "Convert string age column to integer data type:",
                        "dialogText": "Cast column types:",
                        "codeSnippet": "df[\"age\"] = df[\"age\"]._____(\"int64\");",
                        "options": [
                            "astype",
                            "to_type",
                            "cast",
                            "convert"
                        ],
                        "correctAnswer": "astype",
                        "explanation": ".astype(\"type\") casts column elements to specified data type."
                    },
                    {
                        "id": "ds-u6-8",
                        "title": "String Cleaning (.str.strip)",
                        "type": "fill_blank",
                        "prompt": "Remove leading and trailing accidental whitespace from customer names:",
                        "dialogText": "Clean user typed text:",
                        "codeSnippet": "df[\"name\"] = df[\"name\"].str._____();",
                        "options": [
                            "strip",
                            "trim",
                            "clean",
                            "cut"
                        ],
                        "correctAnswer": "strip",
                        "explanation": ".str.strip() strips whitespace from string columns."
                    },
                    {
                        "id": "ds-u6-9",
                        "title": "Replacing Values (.replace)",
                        "type": "choice",
                        "prompt": "How do you replace \"Unknown\" values with np.nan across column:",
                        "dialogText": "Standardize missing flags to NaN:",
                        "codeSnippet": "df[\"city\"].replace(\"Unknown\", np.nan)",
                        "options": [
                            "df[\"city\"].replace(\"Unknown\", np.nan)",
                            "df[\"city\"] == np.nan",
                            "df.swap(\"Unknown\", np.nan)",
                            "replace(np.nan)"
                        ],
                        "correctAnswer": "df[\"city\"].replace(\"Unknown\", np.nan)",
                        "explanation": ".replace(old, new) substitutes matching values."
                    },
                    {
                        "id": "ds-u6-10",
                        "title": "Forward Fill (ffill)",
                        "type": "choice",
                        "prompt": "When is forward filling (method=\"ffill\") commonly used for missing data?",
                        "dialogText": "Dr. Jhatka analyzes time-series sensor streams:",
                        "codeSnippet": "Time-series telemetry imputation",
                        "options": [
                            "In time-series data to carry forward the last known valid observation",
                            "Only for text data",
                            "To fill random numbers",
                            "To reverse order"
                        ],
                        "correctAnswer": "In time-series data to carry forward the last known valid observation",
                        "explanation": "Forward filling (ffill) propagates the last observed valid state forward in time."
                    }
                ]
            },
            {
                "unitNumber": 7,
                "isPaid": true,
                "title": "Unit 7: Data Selection & Slicing (.loc & .iloc)",
                "desc": "Master label indexing (.loc), integer position indexing (.iloc), and conditional filtering!",
                "guide": "<h4>Unit 7: Slicing</h4><p>Use <code>.loc[labels]</code> for label-based selection and <code>.iloc[integers]</code> for index-based slicing.</p>",
                "lessons": [
                    {
                        "id": "ds-u7-1",
                        "title": ".iloc Integer Indexing",
                        "type": "arrange",
                        "prompt": "Assemble .iloc call selecting first row (index 0) and all columns:",
                        "dialogText": "Chittu inspects first record by integer index:",
                        "codeSnippet": null,
                        "blocks": [
                            "first_row =",
                            "df.iloc[",
                            "0, :",
                            "];",
                            "loc"
                        ],
                        "correctOrder": [
                            "first_row =",
                            "df.iloc[",
                            "0, :",
                            "];"
                        ],
                        "explanation": ".iloc[row_idx, col_idx] selects data purely by integer positions."
                    },
                    {
                        "id": "ds-u7-2",
                        "title": ".loc Label Indexing",
                        "type": "fill_blank",
                        "prompt": "Select rows where city is \"Turkpur\" using .loc:",
                        "dialogText": "Filter regional citizens:",
                        "codeSnippet": "furfuri_df = df._____[df[\"city\"] == \"Turkpur\"];",
                        "options": [
                            "loc",
                            "iloc",
                            "filter",
                            "get"
                        ],
                        "correctAnswer": "loc",
                        "explanation": ".loc[condition] filters data using label matching and boolean masks."
                    },
                    {
                        "id": "ds-u7-3",
                        "title": "Multiple Boolean Conditions with &",
                        "type": "arrange",
                        "prompt": "Assemble query where chai > 50 AND city is \"Turkpur\":",
                        "dialogText": "Find top chai consumers:",
                        "codeSnippet": null,
                        "blocks": [
                            "vip = df[",
                            "(df[\"chai\"] > 50)",
                            "& (df[\"city\"] == \"Turkpur\")",
                            "];",
                            "and"
                        ],
                        "correctOrder": [
                            "vip = df[",
                            "(df[\"chai\"] > 50)",
                            "& (df[\"city\"] == \"Turkpur\")",
                            "];"
                        ],
                        "explanation": "In Pandas, bitwise & and | are required with parentheses around conditions."
                    },
                    {
                        "id": "ds-u7-4",
                        "title": "Isin Filter Method",
                        "type": "fill_blank",
                        "prompt": "Filter orders where status is in [\"Delivered\", \"Shipped\"]:",
                        "dialogText": "Track completed shipments:",
                        "codeSnippet": "completed = df[df[\"status\"]._____([\"Delivered\", \"Shipped\"])];",
                        "options": [
                            "isin",
                            "in",
                            "matches",
                            "contains"
                        ],
                        "correctAnswer": "isin",
                        "explanation": ".isin(list) checks if column value is contained within collection."
                    },
                    {
                        "id": "ds-u7-5",
                        "title": "Selecting Specific Columns with .loc",
                        "type": "arrange",
                        "prompt": "Assemble .loc call selecting all rows and [\"name\", \"score\"] columns:",
                        "dialogText": "Export score card:",
                        "codeSnippet": null,
                        "blocks": [
                            "scores_df =",
                            "df.loc[:,",
                            "[\"name\", \"score\"]",
                            "];",
                            "iloc"
                        ],
                        "correctOrder": [
                            "scores_df =",
                            "df.loc[:,",
                            "[\"name\", \"score\"]",
                            "];"
                        ],
                        "explanation": "df.loc[:, [\"colA\", \"colB\"]] projects specific named columns."
                    },
                    {
                        "id": "ds-u7-6",
                        "title": "String Matching Filter (.str.contains)",
                        "type": "fill_blank",
                        "prompt": "Find customers whose email contains \"gmail\":",
                        "dialogText": "Filter Gmail accounts:",
                        "codeSnippet": "gmail_users = df[df[\"email\"].str._____(\"gmail\")];",
                        "options": [
                            "contains",
                            "has",
                            "find",
                            "includes"
                        ],
                        "correctAnswer": "contains",
                        "explanation": ".str.contains(\"substring\") filters text columns by substring presence."
                    },
                    {
                        "id": "ds-u7-7",
                        "title": "Slicing Rows with .iloc",
                        "type": "choice",
                        "prompt": "What does df.iloc[0:5, 0:2] select?",
                        "dialogText": "Dr. Jhatka extracts sub-matrix:",
                        "codeSnippet": "df.iloc[0:5, 0:2]",
                        "options": [
                            "First 5 rows (0-4) and first 2 columns (0-1)",
                            "Row 0 and Column 5",
                            "5 random rows",
                            "All rows except 5"
                        ],
                        "correctAnswer": "First 5 rows (0-4) and first 2 columns (0-1)",
                        "explanation": ".iloc[0:5, 0:2] extracts rows 0 to 4 and columns 0 to 1."
                    },
                    {
                        "id": "ds-u7-8",
                        "title": "Query Method Syntax",
                        "type": "fill_blank",
                        "prompt": "Filter using clean string expression with .query():",
                        "dialogText": "Bittu filters high price items:",
                        "codeSnippet": "expensive = df._____(\"price > 50\");",
                        "options": [
                            "query",
                            "filter",
                            "eval",
                            "select"
                        ],
                        "correctAnswer": "query",
                        "explanation": "df.query(\"condition\") allows writing readable string query expressions."
                    },
                    {
                        "id": "ds-u7-9",
                        "title": "Resetting Index (.reset_index)",
                        "type": "fill_blank",
                        "prompt": "Reset integer index after filtering rows, dropping old index:",
                        "dialogText": "Clean up row numbers:",
                        "codeSnippet": "clean_df = df._____(drop=True);",
                        "options": [
                            "reset_index",
                            "reindex",
                            "set_index",
                            "new_index"
                        ],
                        "correctAnswer": "reset_index",
                        "explanation": ".reset_index(drop=True) resets row numbers to 0, 1, 2... cleanly."
                    },
                    {
                        "id": "ds-u7-10",
                        "title": "Setting Custom Index (.set_index)",
                        "type": "fill_blank",
                        "prompt": "Promote \"user_id\" column to become the DataFrame index:",
                        "dialogText": "Set primary key index:",
                        "codeSnippet": "df = df._____(\"user_id\");",
                        "options": [
                            "set_index",
                            "make_index",
                            "index_by",
                            "use_index"
                        ],
                        "correctAnswer": "set_index",
                        "explanation": ".set_index(\"col\") sets specified column as the row index."
                    }
                ]
            },
            {
                "unitNumber": 8,
                "isPaid": true,
                "title": "Unit 8: GroupBy, Aggregations & Pivot Tables",
                "desc": "Master df.groupby(), .agg(), pivot tables, and multi-segment analytics with Bittu & Chittu!",
                "guide": "<h4>Unit 8: GroupBy</h4><p>Split-Apply-Combine with <code>df.groupby('category')['sales'].mean()</code>.</p>",
                "lessons": [
                    {
                        "id": "ds-u8-1",
                        "title": "Basic GroupBy Mean",
                        "type": "arrange",
                        "prompt": "Assemble GroupBy calculating average price per snack category:",
                        "dialogText": "Chittu compares category price averages:",
                        "codeSnippet": null,
                        "blocks": [
                            "avg_prices =",
                            "df.groupby(\"category\")",
                            "[\"price\"].mean();",
                            "split",
                            "aggregate"
                        ],
                        "correctOrder": [
                            "avg_prices =",
                            "df.groupby(\"category\")",
                            "[\"price\"].mean();"
                        ],
                        "explanation": "groupby(\"col\") groups rows, then [\"metric\"].mean() aggregates metric."
                    },
                    {
                        "id": "ds-u8-2",
                        "title": "GroupBy Multiple Aggregations (.agg)",
                        "type": "arrange",
                        "prompt": "Assemble .agg call computing both mean and max price per category:",
                        "dialogText": "Dr. Jhatka analyzes category spreads:",
                        "codeSnippet": null,
                        "blocks": [
                            "stats = df.groupby(\"category\")[\"price\"].agg(",
                            "[\"mean\", \"max\"]",
                            ");",
                            "calc",
                            "compute"
                        ],
                        "correctOrder": [
                            "stats = df.groupby(\"category\")[\"price\"].agg(",
                            "[\"mean\", \"max\"]",
                            ");"
                        ],
                        "explanation": ".agg([\"mean\", \"max\"]) computes multiple summary metrics in one pass."
                    },
                    {
                        "id": "ds-u8-3",
                        "title": "Counting Records with size()",
                        "type": "fill_blank",
                        "prompt": "Count total orders per customer_id:",
                        "dialogText": "Tally customer loyalty totals:",
                        "codeSnippet": "order_counts = df.groupby(\"customer_id\")._____();",
                        "options": [
                            "size",
                            "count_all",
                            "len",
                            "total"
                        ],
                        "correctAnswer": "size",
                        "explanation": ".size() returns the row count per group including nulls."
                    },
                    {
                        "id": "ds-u8-4",
                        "title": "Grouping by Multiple Columns",
                        "type": "arrange",
                        "prompt": "Assemble GroupBy grouping by both city and category:",
                        "dialogText": "Regional snack breakdown:",
                        "codeSnippet": null,
                        "blocks": [
                            "regional = df.groupby(",
                            "[\"city\", \"category\"]",
                            ")[\"sales\"].sum();",
                            "order_by",
                            "split"
                        ],
                        "correctOrder": [
                            "regional = df.groupby(",
                            "[\"city\", \"category\"]",
                            ")[\"sales\"].sum();"
                        ],
                        "explanation": "Passing a list of columns groups by composite multi-level segments."
                    },
                    {
                        "id": "ds-u8-5",
                        "title": "Pivot Table Creation",
                        "type": "arrange",
                        "prompt": "Assemble pivot_table with city rows and category columns showing total sales:",
                        "dialogText": "Chittu builds 2D executive sales spreadsheet:",
                        "codeSnippet": null,
                        "blocks": [
                            "pivot = df.pivot_table(",
                            "index=\"city\",",
                            "columns=\"category\",",
                            "values=\"sales\", aggfunc=\"sum\");",
                            "table"
                        ],
                        "correctOrder": [
                            "pivot = df.pivot_table(",
                            "index=\"city\",",
                            "columns=\"category\",",
                            "values=\"sales\", aggfunc=\"sum\");"
                        ],
                        "explanation": "pd.pivot_table() reshapes data into a cross-tabulated 2D summary matrix."
                    },
                    {
                        "id": "ds-u8-6",
                        "title": "Value Counts Frequency Distribution",
                        "type": "fill_blank",
                        "prompt": "Get frequency count of each unique value in payment_method column:",
                        "dialogText": "Count payment methods:",
                        "codeSnippet": "payment_counts = df[\"payment_method\"]._____();",
                        "options": [
                            "value_counts",
                            "freq",
                            "count_distinct",
                            "tally"
                        ],
                        "correctAnswer": "value_counts",
                        "explanation": ".value_counts() returns frequency counts of unique values in descending order."
                    },
                    {
                        "id": "ds-u8-7",
                        "title": "Custom Aggregations in agg",
                        "type": "choice",
                        "prompt": "Can you pass custom lambda functions into .agg()?",
                        "dialogText": "Dr. Jhatka calculates range (max - min):",
                        "codeSnippet": "agg(lambda x: x.max() - x.min())",
                        "options": [
                            "Yes, any callable function or lambda can be passed to .agg()",
                            "No, only built-in strings allowed",
                            "Only for numbers",
                            "Requires C++ compiler"
                        ],
                        "correctAnswer": "Yes, any callable function or lambda can be passed to .agg()",
                        "explanation": ".agg() accepts custom lambdas and functions for bespoke metrics."
                    },
                    {
                        "id": "ds-u8-8",
                        "title": "as_index=False Option",
                        "type": "fill_blank",
                        "prompt": "Keep grouping column as a regular column instead of making it the index:",
                        "dialogText": "Keep flat DataFrame format:",
                        "codeSnippet": "df.groupby(\"category\", as_index=_____)[\"price\"].mean();",
                        "options": [
                            "False",
                            "True",
                            "None",
                            "0"
                        ],
                        "correctAnswer": "False",
                        "explanation": "as_index=False prevents grouping columns from moving into the row index."
                    },
                    {
                        "id": "ds-u8-9",
                        "title": "Transform Method",
                        "type": "choice",
                        "prompt": "How does df.groupby(\"dept\")[\"salary\"].transform(\"mean\") differ from .mean()?",
                        "dialogText": "Chittu broadcasts department average back to every employee row:",
                        "codeSnippet": "transform vs agg",
                        "options": [
                            "transform returns an output having the EXACT SAME row count as original dataframe",
                            "transform is slower",
                            "transform drops columns",
                            "They are identical"
                        ],
                        "correctAnswer": "transform returns an output having the EXACT SAME row count as original dataframe",
                        "explanation": "transform broadcasts group aggregate values back to match original row dimensions."
                    },
                    {
                        "id": "ds-u8-10",
                        "title": "Crosstab Contingency Table",
                        "type": "fill_blank",
                        "prompt": "Compute frequency cross-tabulation of hero and favorite_snack:",
                        "dialogText": "Chittu counts pairings:",
                        "codeSnippet": "ct = pd._____(df[\"hero\"], df[\"favorite_snack\"]);",
                        "options": [
                            "crosstab",
                            "cross",
                            "pivot",
                            "freq_table"
                        ],
                        "correctAnswer": "crosstab",
                        "explanation": "pd.crosstab() computes frequency contingency tables across two categorical features."
                    }
                ]
            },
            {
                "unitNumber": 9,
                "isPaid": true,
                "title": "Unit 9: Data Visualization (Matplotlib & Seaborn)",
                "desc": "Master line plots, bar charts, scatter plots, histograms, and styling charts!",
                "guide": "<h4>Unit 9: Data Visualization</h4><p>Visualize data trends with <code>import matplotlib.pyplot as plt</code>.</p>",
                "lessons": [
                    {
                        "id": "ds-u9-1",
                        "title": "Importing Matplotlib Pyplot",
                        "type": "arrange",
                        "prompt": "Assemble standard import convention for matplotlib pyplot:",
                        "dialogText": "Prepare plotting canvas:",
                        "codeSnippet": null,
                        "blocks": [
                            "import matplotlib.pyplot",
                            "as plt",
                            "import seaborn as sns",
                            "plot",
                            "charts"
                        ],
                        "correctOrder": [
                            "import matplotlib.pyplot",
                            "as plt"
                        ],
                        "explanation": "import matplotlib.pyplot as plt is the industry standard plotting import."
                    },
                    {
                        "id": "ds-u9-2",
                        "title": "Line Plot for Trends",
                        "type": "arrange",
                        "prompt": "Assemble call plotting days on x-axis and chai on y-axis:",
                        "dialogText": "Bittu plots weekly chai eating trend:",
                        "codeSnippet": null,
                        "blocks": [
                            "plt.plot(",
                            "days, chai,",
                            "color=\"orange\", marker=\"o\"",
                            ");",
                            "draw"
                        ],
                        "correctOrder": [
                            "plt.plot(",
                            "days, chai,",
                            "color=\"orange\", marker=\"o\"",
                            ");"
                        ],
                        "explanation": "plt.plot(x, y) renders continuous line chart."
                    },
                    {
                        "id": "ds-u9-3",
                        "title": "Adding Title & Labels",
                        "type": "arrange",
                        "prompt": "Assemble calls setting chart title, x-axis label, and y-axis label:",
                        "dialogText": "Label the Furfuri trend graph:",
                        "codeSnippet": null,
                        "blocks": [
                            "plt.title(\"chai Growth\");",
                            "plt.xlabel(\"Day of Week\");",
                            "plt.ylabel(\"chai Eaten\");",
                            "set_labels()",
                            "text()"
                        ],
                        "correctOrder": [
                            "plt.title(\"chai Growth\");",
                            "plt.xlabel(\"Day of Week\");",
                            "plt.ylabel(\"chai Eaten\");"
                        ],
                        "explanation": "Every professional visualization requires explicit title, xlabel, and ylabel."
                    },
                    {
                        "id": "ds-u9-4",
                        "title": "Displaying Plot with show()",
                        "type": "fill_blank",
                        "prompt": "Render the generated plot canvas on screen:",
                        "dialogText": "Show chart in window:",
                        "codeSnippet": "plt._____();",
                        "options": [
                            "show",
                            "render",
                            "display",
                            "draw"
                        ],
                        "correctAnswer": "show",
                        "explanation": "plt.show() displays the active plot window."
                    },
                    {
                        "id": "ds-u9-5",
                        "title": "Bar Chart for Categories",
                        "type": "fill_blank",
                        "prompt": "Create bar chart comparing sales across snack categories:",
                        "dialogText": "Compare chai vs jalebis:",
                        "codeSnippet": "plt._____(categories, sales);",
                        "options": [
                            "bar",
                            "column",
                            "bar_chart",
                            "bars"
                        ],
                        "correctAnswer": "bar",
                        "explanation": "plt.bar(categories, values) creates vertical bar chart."
                    },
                    {
                        "id": "ds-u9-6",
                        "title": "Scatter Plot for Relationships",
                        "type": "arrange",
                        "prompt": "Assemble scatter plot comparing chai price vs rating:",
                        "dialogText": "Chittu inspects correlation:",
                        "codeSnippet": null,
                        "blocks": [
                            "plt.scatter(",
                            "df[\"price\"], df[\"rating\"]",
                            ");",
                            "points",
                            "line"
                        ],
                        "correctOrder": [
                            "plt.scatter(",
                            "df[\"price\"], df[\"rating\"]",
                            ");"
                        ],
                        "explanation": "plt.scatter(x, y) visualizes relationships between two numeric continuous variables."
                    },
                    {
                        "id": "ds-u9-7",
                        "title": "Histogram for Distributions",
                        "type": "fill_blank",
                        "prompt": "Plot distribution of customer ages with 10 bins:",
                        "dialogText": "Check age demographics of Furfuri citizens:",
                        "codeSnippet": "plt._____(df[\"age\"], bins=10);",
                        "options": [
                            "hist",
                            "histogram",
                            "dist",
                            "bars"
                        ],
                        "correctAnswer": "hist",
                        "explanation": "plt.hist(data, bins=N) plots frequency distribution histograms."
                    },
                    {
                        "id": "ds-u9-8",
                        "title": "Saving Plot to File",
                        "type": "fill_blank",
                        "prompt": "Save high-resolution chart to chai_chart.png:",
                        "dialogText": "Export report image:",
                        "codeSnippet": "plt._____(\"chai_chart.png\", dpi=300);",
                        "options": [
                            "savefig",
                            "save",
                            "export",
                            "write_img"
                        ],
                        "correctAnswer": "savefig",
                        "explanation": "plt.savefig(\"filename.png\") saves chart to image file."
                    },
                    {
                        "id": "ds-u9-9",
                        "title": "Importing Seaborn",
                        "type": "arrange",
                        "prompt": "Assemble standard Seaborn import statement:",
                        "dialogText": "Dr. Jhatka enables modern statistical aesthetics:",
                        "codeSnippet": null,
                        "blocks": [
                            "import seaborn",
                            "as sns",
                            "use seaborn",
                            "import plots",
                            "theme"
                        ],
                        "correctOrder": [
                            "import seaborn",
                            "as sns"
                        ],
                        "explanation": "import seaborn as sns is the standard Seaborn alias."
                    },
                    {
                        "id": "ds-u9-10",
                        "title": "Correlation Heatmap",
                        "type": "choice",
                        "prompt": "Which Seaborn function visualizes correlation matrix with colored gradient tiles?",
                        "dialogText": "Chittu checks correlation across all features:",
                        "codeSnippet": "sns.heatmap(df.corr(), annot=True)",
                        "options": [
                            "sns.heatmap()",
                            "sns.corrplot()",
                            "sns.grid()",
                            "sns.matrix()"
                        ],
                        "correctAnswer": "sns.heatmap()",
                        "explanation": "sns.heatmap() renders 2D colored matrix heatmaps."
                    }
                ]
            },
            {
                "unitNumber": 10,
                "isPaid": true,
                "title": "Unit 10: Exploratory Data Analysis (EDA) Capstone",
                "desc": "Complete end-to-end data pipeline: load, clean, analyze, visualize, and present insights!",
                "guide": "<h4>Unit 10: EDA Capstone</h4><p>EDA uncovers underlying data patterns, anomalies, and feature correlations before building models.</p>",
                "lessons": [
                    {
                        "id": "ds-u10-1",
                        "title": "Correlation Matrix Calculation",
                        "type": "arrange",
                        "prompt": "Assemble call computing correlation matrix of numeric columns:",
                        "dialogText": "Find statistical connections between chai and happiness:",
                        "codeSnippet": null,
                        "blocks": [
                            "corr_matrix =",
                            "df.corr(",
                            "numeric_only=True",
                            ");",
                            "correlate"
                        ],
                        "correctOrder": [
                            "corr_matrix =",
                            "df.corr(",
                            "numeric_only=True",
                            ");"
                        ],
                        "explanation": "df.corr() calculates pairwise Pearson correlation coefficients (-1 to +1)."
                    },
                    {
                        "id": "ds-u10-2",
                        "title": "Interpreting Correlation Score",
                        "type": "choice",
                        "prompt": "If correlation between chai_eaten and happiness_score is +0.92, what does this indicate?",
                        "dialogText": "Chittu interprets the findings:",
                        "codeSnippet": "r = +0.92",
                        "options": [
                            "Strong positive linear relationship: more chai eaten correlates with higher happiness",
                            "Negative relationship",
                            "No connection",
                            "Causation is proven"
                        ],
                        "correctAnswer": "Strong positive linear relationship: more chai eaten correlates with higher happiness",
                        "explanation": "Values close to +1.0 indicate strong positive linear association."
                    },
                    {
                        "id": "ds-u10-3",
                        "title": "Detecting Outliers with IQR",
                        "type": "fill_blank",
                        "prompt": "Calculate Interquartile Range (IQR = Q3 - Q1):",
                        "dialogText": "Hawa Singh identifies suspicious outlier purchases:",
                        "codeSnippet": "IQR = q3 _____ q1;",
                        "options": [
                            "-",
                            "+",
                            "/",
                            "*"
                        ],
                        "correctAnswer": "-",
                        "explanation": "IQR = Q3 - Q1 measures the statistical dispersion of the middle 50%."
                    },
                    {
                        "id": "ds-u10-4",
                        "title": "Outlier Boundaries Formula",
                        "type": "choice",
                        "prompt": "What are the classic Tukey outlier boundaries using IQR?",
                        "dialogText": "Dr. Jhatka filters sensor anomalies:",
                        "codeSnippet": "Q1 - 1.5*IQR and Q3 + 1.5*IQR",
                        "options": [
                            "Below Q1 - 1.5*IQR or above Q3 + 1.5*IQR",
                            "Below 0 or above 100",
                            "Outside 2 standard deviations only",
                            "Median +- 10"
                        ],
                        "correctAnswer": "Below Q1 - 1.5*IQR or above Q3 + 1.5*IQR",
                        "explanation": "Data points outside [Q1 - 1.5*IQR, Q3 + 1.5*IQR] are standard statistical outliers."
                    },
                    {
                        "id": "ds-u10-5",
                        "title": "Feature Encoding (One-Hot)",
                        "type": "fill_blank",
                        "prompt": "Convert categorical column \"snack\" into binary dummy indicator columns:",
                        "dialogText": "Prepare categories for algorithms:",
                        "codeSnippet": "dummies = pd._____(df[\"snack\"]);",
                        "options": [
                            "get_dummies",
                            "one_hot",
                            "encode",
                            "dummies"
                        ],
                        "correctAnswer": "get_dummies",
                        "explanation": "pd.get_dummies() creates binary one-hot encoded columns from categories."
                    },
                    {
                        "id": "ds-u10-6",
                        "title": "Scaling Numeric Features",
                        "type": "choice",
                        "prompt": "Why do data scientists scale features to zero mean and unit variance before modeling?",
                        "dialogText": "Chittu balances feature magnitudes:",
                        "codeSnippet": "Standardization",
                        "options": [
                            "To prevent features with huge numbers (e.g. salary) from dominating small features (e.g. age)",
                            "To compress file size",
                            "To delete negative numbers",
                            "To sort rows"
                        ],
                        "correctAnswer": "To prevent features with huge numbers (e.g. salary) from dominating small features (e.g. age)",
                        "explanation": "Feature scaling prevents magnitude bias in distance-based and gradient descent algorithms."
                    },
                    {
                        "id": "ds-u10-7",
                        "title": "Merging DataFrames (.merge)",
                        "type": "arrange",
                        "prompt": "Assemble merge combining orders and customers on customer_id:",
                        "dialogText": "Join two tables in Pandas:",
                        "codeSnippet": null,
                        "blocks": [
                            "merged = pd.merge(",
                            "orders, customers,",
                            "on=\"customer_id\", how=\"left\"",
                            ");",
                            "join()"
                        ],
                        "correctOrder": [
                            "merged = pd.merge(",
                            "orders, customers,",
                            "on=\"customer_id\", how=\"left\"",
                            ");"
                        ],
                        "explanation": "pd.merge() executes SQL-style relational joins between DataFrames."
                    },
                    {
                        "id": "ds-u10-8",
                        "title": "Data Pipeline Chaining",
                        "type": "arrange",
                        "prompt": "Assemble method chaining pipeline cleaning text and calculating mean:",
                        "dialogText": "Clean code in fluent pipeline:",
                        "codeSnippet": null,
                        "blocks": [
                            "res = (df.dropna()",
                            ".query(\"price > 10\")",
                            "[\"price\"].mean());",
                            "execute()",
                            "pipeline()"
                        ],
                        "correctOrder": [
                            "res = (df.dropna()",
                            ".query(\"price > 10\")",
                            "[\"price\"].mean());"
                        ],
                        "explanation": "Parenthesized method chaining produces clean, readable end-to-end data pipelines."
                    },
                    {
                        "id": "ds-u10-9",
                        "title": "Extracting Date Parts",
                        "type": "fill_blank",
                        "prompt": "Extract day of week name from datetime column:",
                        "dialogText": "Find which day Bittu eats most chai:",
                        "codeSnippet": "df[\"weekday\"] = df[\"date\"].dt._____();",
                        "options": [
                            "day_name",
                            "weekday_name",
                            "get_day",
                            "name"
                        ],
                        "correctAnswer": "day_name",
                        "explanation": ".dt.day_name() extracts localized weekday names (Monday, Tuesday...)."
                    },
                    {
                        "id": "ds-u10-10",
                        "title": "Data Science Master Capstone",
                        "type": "choice",
                        "prompt": "Congratulations! What separates a true Data Scientist from a simple data collector?",
                        "dialogText": "Complete Data Science Master Certification with Bittu & Chittu:",
                        "codeSnippet": "Transforming messy raw data into actionable statistical insights and business value",
                        "options": [
                            "Transforming messy raw data into actionable statistical insights and business value",
                            "Memorizing CSV file paths",
                            "Using 100 monitors",
                            "Only writing print statements"
                        ],
                        "correctAnswer": "Transforming messy raw data into actionable statistical insights and business value",
                        "explanation": "Data science creates real-world impact by converting messy real-world data into validated insights and intelligence!"
                    }
                ]
            }
        ]
    },
    "aiml": {
        "id": "aiml",
        "name": "AI & Machine Learning",
        "icon": "<i data-lucide=\"brain-circuit\" style=\"width: 18px; height: 18px; color: #8b5cf6;\"></i>",
        "units": [
            {
                "unitNumber": 1,
                "isPaid": false,
                "title": "Unit 1: ${course.name} Mastery & Capstone Challenge Overview",
                "desc": "Master AI vs ML vs Deep Learning, Supervised vs Unsupervised learning with Bittu & Chittu!",
                "guide": "<h4>Unit 1: AI & ML Overview</h4><p>Machine Learning builds models that learn patterns directly from empirical data without being explicitly programmed with hardcoded rules.</p>",
                "lessons": [
                    {
                        "id": "ai-u1-1",
                        "title": "AI vs Machine Learning vs Deep Learning",
                        "type": "choice",
                        "prompt": "How do Artificial Intelligence, Machine Learning, and Deep Learning relate hierarchically?",
                        "dialogText": "Dr. Jhatka diagrams the technological hierarchy:",
                        "codeSnippet": "AI -> ML -> DL",
                        "options": [
                            "AI is the broad field; ML is a subset that learns from data; DL is an ML subset using deep neural networks",
                            "They are completely separate competing fields",
                            "DL is oldest, AI is newest",
                            "They are exact synonyms"
                        ],
                        "correctAnswer": "AI is the broad field; ML is a subset that learns from data; DL is an ML subset using deep neural networks",
                        "explanation": "Deep Learning is a subset of Machine Learning, which is a subset of Artificial Intelligence."
                    },
                    {
                        "id": "ai-u1-2",
                        "title": "Supervised Learning Definition",
                        "type": "choice",
                        "prompt": "What defines a Supervised Machine Learning task?",
                        "dialogText": "Chittu trains chai demand predictor:",
                        "codeSnippet": "Supervised Learning with labeled data",
                        "options": [
                            "The model is trained on labeled training data containing both features (X) and ground truth targets (y)",
                            "The model learns with zero human supervision",
                            "Only works without labels",
                            "Runs on autopilot"
                        ],
                        "correctAnswer": "The model is trained on labeled training data containing both features (X) and ground truth targets (y)",
                        "explanation": "Supervised learning maps inputs (X) to known labeled targets (y)."
                    },
                    {
                        "id": "ai-u1-3",
                        "title": "Unsupervised Learning Definition",
                        "type": "choice",
                        "prompt": "Which of the following is an example of Unsupervised Learning?",
                        "dialogText": "Hawa Singh clusters suspicious crime hotspots:",
                        "codeSnippet": "Clustering without predefined labels",
                        "options": [
                            "Grouping customers into natural clusters based on purchasing behavior without prior labels",
                            "Predicting house price in rupees",
                            "Spam email classification",
                            "Face recognition with names"
                        ],
                        "correctAnswer": "Grouping customers into natural clusters based on purchasing behavior without prior labels",
                        "explanation": "Unsupervised learning discovers hidden patterns and clusters without target labels."
                    },
                    {
                        "id": "ai-u1-4",
                        "title": "Regression vs Classification",
                        "type": "choice",
                        "prompt": "What is the key difference between a Regression task and a Classification task?",
                        "dialogText": "Chittu categorizes prediction goals:",
                        "codeSnippet": "Continuous vs Discrete",
                        "options": [
                            "Regression predicts continuous numbers (e.g. price); Classification predicts discrete categories (e.g. chai or Jalebi)",
                            "Classification is for numbers only",
                            "Regression is unsupervised",
                            "They are identical"
                        ],
                        "correctAnswer": "Regression predicts continuous numbers (e.g. price); Classification predicts discrete categories (e.g. chai or Jalebi)",
                        "explanation": "Regression outputs continuous numerical values; Classification outputs discrete classes."
                    },
                    {
                        "id": "ai-u1-5",
                        "title": "Features and Labels Convention",
                        "type": "arrange",
                        "prompt": "Assemble standard separation of features X and target label y from DataFrame df:",
                        "dialogText": "Prepare data for scikit-learn:",
                        "codeSnippet": null,
                        "blocks": [
                            "X = df.drop(columns=[\"price\"]);",
                            "y = df[\"price\"];",
                            "model.fit(X, y);",
                            "features(df)",
                            "target()"
                        ],
                        "correctOrder": [
                            "X = df.drop(columns=[\"price\"]);",
                            "y = df[\"price\"];"
                        ],
                        "explanation": "Conventionally, uppercase X represents 2D feature matrix and lowercase y represents 1D target vector."
                    },
                    {
                        "id": "ai-u1-6",
                        "title": "Reinforcement Learning Concept",
                        "type": "choice",
                        "prompt": "How does a Reinforcement Learning agent learn?",
                        "dialogText": "Bittu trains autonomous chai delivery robot:",
                        "codeSnippet": "Agent + Environment + Reward",
                        "options": [
                            "By taking actions in an environment to maximize cumulative numerical rewards through trial and error",
                            "By reading Excel sheets",
                            "By supervised labels only",
                            "By deleting data"
                        ],
                        "correctAnswer": "By taking actions in an environment to maximize cumulative numerical rewards through trial and error",
                        "explanation": "Reinforcement learning optimizes behavioral policy through trial-and-error reward signals."
                    },
                    {
                        "id": "ai-u1-7",
                        "title": "Overfitting Concept",
                        "type": "choice",
                        "prompt": "What is Overfitting in machine learning?",
                        "dialogText": "Dr. Jhatka diagnoses a model that memorized past data:",
                        "codeSnippet": "High train accuracy, low test accuracy",
                        "options": [
                            "The model memorizes noise in training data and performs poorly on unseen new test data",
                            "The model is too simple to learn",
                            "The model runs too fast",
                            "The dataset is too small"
                        ],
                        "correctAnswer": "The model memorizes noise in training data and performs poorly on unseen new test data",
                        "explanation": "Overfitting happens when model learns training noise, losing generalization capability."
                    },
                    {
                        "id": "ai-u1-8",
                        "title": "Underfitting Concept",
                        "type": "choice",
                        "prompt": "What is Underfitting in machine learning?",
                        "dialogText": "Chittu diagnoses an overly simplistic linear model on complex curve:",
                        "codeSnippet": "Low train accuracy, low test accuracy",
                        "options": [
                            "The model is too simple to capture the underlying pattern even on training data",
                            "The model is 100% accurate",
                            "The model over-memorized",
                            "Too many features"
                        ],
                        "correctAnswer": "The model is too simple to capture the underlying pattern even on training data",
                        "explanation": "Underfitting occurs when model lacks capacity to capture essential relationships."
                    },
                    {
                        "id": "ai-u1-9",
                        "title": "Scikit-Learn Import Convention",
                        "type": "fill_blank",
                        "prompt": "Import the linear_model module from standard machine learning library sklearn:",
                        "dialogText": "Import ML toolkit in Python:",
                        "codeSnippet": "from _____ import linear_model;",
                        "options": [
                            "sklearn",
                            "scikit",
                            "ml",
                            "learn"
                        ],
                        "correctAnswer": "sklearn",
                        "explanation": "Scikit-learn is imported in Python as \"sklearn\"."
                    },
                    {
                        "id": "ai-u1-10",
                        "title": "Unit 1 ML Milestone",
                        "type": "arrange",
                        "prompt": "Assemble script verifying Scikit-learn installation:",
                        "dialogText": "Bittu initiates his first ML pipeline:",
                        "codeSnippet": null,
                        "blocks": [
                            "import sklearn",
                            "print(\"Scikit-Learn Ready:\",",
                            "sklearn.__version__);",
                            "start_ml()",
                            "import ai"
                        ],
                        "correctOrder": [
                            "import sklearn",
                            "print(\"Scikit-Learn Ready:\",",
                            "sklearn.__version__);"
                        ],
                        "explanation": "Confirming sklearn environment verifies machine learning readiness."
                    }
                ]
            },
            {
                "unitNumber": 2,
                "isPaid": true,
                "title": "Unit 2: Feature Preprocessing & Standardization",
                "desc": "Master StandardScaler, MinMaxScaler, LabelEncoder, and handling categorical data!",
                "guide": "<h4>Unit 2: Preprocessing</h4><p>Scale numeric features with <code>StandardScaler().fit_transform(X)</code>.</p>",
                "lessons": [
                    {
                        "id": "ai-u2-1",
                        "title": "StandardScaler Purpose",
                        "type": "choice",
                        "prompt": "What mathematical transformation does StandardScaler perform on numeric features?",
                        "dialogText": "Chittu normalizes customer features:",
                        "codeSnippet": "z = (x - mean) / std",
                        "options": [
                            "Standardizes features to have mean = 0 and standard deviation = 1 (z-score)",
                            "Scales between 0 and 1 only",
                            "Deletes negative numbers",
                            "Converts to binary"
                        ],
                        "correctAnswer": "Standardizes features to have mean = 0 and standard deviation = 1 (z-score)",
                        "explanation": "StandardScaler centers data at zero and divides by standard deviation."
                    },
                    {
                        "id": "ai-u2-2",
                        "title": "Importing StandardScaler",
                        "type": "fill_blank",
                        "prompt": "Import StandardScaler from sklearn.preprocessing module:",
                        "dialogText": "Prepare feature scaling class:",
                        "codeSnippet": "from sklearn.preprocessing import _____;",
                        "options": [
                            "StandardScaler",
                            "Scaler",
                            "Normalize",
                            "MinMaxScaler"
                        ],
                        "correctAnswer": "StandardScaler",
                        "explanation": "StandardScaler resides inside sklearn.preprocessing."
                    },
                    {
                        "id": "ai-u2-3",
                        "title": "Fitting and Transforming with Scaler",
                        "type": "arrange",
                        "prompt": "Assemble call fitting scaler on X and transforming features:",
                        "dialogText": "Dr. Jhatka normalizes raw sensor readings:",
                        "codeSnippet": null,
                        "blocks": [
                            "scaler = StandardScaler();",
                            "X_scaled =",
                            "scaler.fit_transform(X);",
                            "normalize()",
                            "clean()"
                        ],
                        "correctOrder": [
                            "scaler = StandardScaler();",
                            "X_scaled =",
                            "scaler.fit_transform(X);"
                        ],
                        "explanation": "fit_transform() learns mean and variance, then transforms the dataset in one step."
                    },
                    {
                        "id": "ai-u2-4",
                        "title": "MinMaxScaler Range",
                        "type": "choice",
                        "prompt": "What range does MinMaxScaler scale features into by default?",
                        "dialogText": "Bittu normalizes hungry level from 0 to 1:",
                        "codeSnippet": "MinMaxScaler()",
                        "options": [
                            "[0, 1]",
                            "[-1, 1]",
                            "[0, 100]",
                            "[-inf, +inf]"
                        ],
                        "correctAnswer": "[0, 1]",
                        "explanation": "MinMaxScaler compresses features strictly into the range [0, 1]."
                    },
                    {
                        "id": "ai-u2-5",
                        "title": "Data Leakage Warning",
                        "type": "choice",
                        "prompt": "Why must feature scalers be fitted ONLY on training data (not entire dataset)?",
                        "dialogText": "Chittu warns against data leakage in ML:",
                        "codeSnippet": "Fit on train, transform on test",
                        "options": [
                            "To prevent information from test set from leaking into model training phase",
                            "Because test data is encrypted",
                            "To save memory",
                            "Scalers only accept train data"
                        ],
                        "correctAnswer": "To prevent information from test set from leaking into model training phase",
                        "explanation": "Fitting on test data leaks future distribution information into model training."
                    },
                    {
                        "id": "ai-u2-6",
                        "title": "Transforming Test Data",
                        "type": "fill_blank",
                        "prompt": "Apply already fitted scaler to test set without refitting:",
                        "dialogText": "Scale unseen test batch:",
                        "codeSnippet": "X_test_scaled = scaler._____(X_test);",
                        "options": [
                            "transform",
                            "fit_transform",
                            "fit",
                            "predict"
                        ],
                        "correctAnswer": "transform",
                        "explanation": "Use transform() on test data so it scales with training parameters."
                    },
                    {
                        "id": "ai-u2-7",
                        "title": "Encoding Categories with LabelEncoder",
                        "type": "arrange",
                        "prompt": "Assemble LabelEncoder call converting [\"chai\", \"Jalebi\"] into numbers [0, 1]:",
                        "dialogText": "Hawa Singh encodes criminal categories:",
                        "codeSnippet": null,
                        "blocks": [
                            "from sklearn.preprocessing import LabelEncoder;",
                            "le = LabelEncoder();",
                            "y_encoded = le.fit_transform(y);",
                            "dummy()",
                            "one_hot()"
                        ],
                        "correctOrder": [
                            "from sklearn.preprocessing import LabelEncoder;",
                            "le = LabelEncoder();",
                            "y_encoded = le.fit_transform(y);"
                        ],
                        "explanation": "LabelEncoder maps categorical strings to ordinal integers 0, 1, 2..."
                    },
                    {
                        "id": "ai-u2-8",
                        "title": "One-Hot vs Label Encoding",
                        "type": "choice",
                        "prompt": "Why is One-Hot Encoding preferred over Label Encoding for non-ordinal features like colors?",
                        "dialogText": "Chittu explains category encoding pitfalls:",
                        "codeSnippet": "Red=0, Green=1, Blue=2 implies Green is twice Red!",
                        "options": [
                            "Label encoding introduces artificial numerical ordering that does not exist in reality",
                            "One-hot encoding is older",
                            "Label encoding deletes columns",
                            "They are identical"
                        ],
                        "correctAnswer": "Label encoding introduces artificial numerical ordering that does not exist in reality",
                        "explanation": "One-hot encoding gives each category its own binary column without false hierarchy."
                    },
                    {
                        "id": "ai-u2-9",
                        "title": "Imputing Missing Data in Sklearn",
                        "type": "fill_blank",
                        "prompt": "Import SimpleImputer from sklearn.impute:",
                        "dialogText": "Handle missing sensor values in ML pipeline:",
                        "codeSnippet": "from sklearn._____ import SimpleImputer;",
                        "options": [
                            "impute",
                            "preprocessing",
                            "clean",
                            "model"
                        ],
                        "correctAnswer": "impute",
                        "explanation": "SimpleImputer replaces missing values with mean, median, or most_frequent."
                    },
                    {
                        "id": "ai-u2-10",
                        "title": "Inverse Transform",
                        "type": "fill_blank",
                        "prompt": "Convert standardized predictions back to original rupee currency scale:",
                        "dialogText": "Restore natural numbers:",
                        "codeSnippet": "original_values = scaler._____(scaled_predictions);",
                        "options": [
                            "inverse_transform",
                            "unscale",
                            "reverse",
                            "to_original"
                        ],
                        "correctAnswer": "inverse_transform",
                        "explanation": ".inverse_transform() reverses the scaling transformation."
                    }
                ]
            },
            {
                "unitNumber": 3,
                "isPaid": true,
                "title": "Unit 3: Train-Test Split & Model Validation",
                "desc": "Master train_test_split, random_state, test_size, and cross-validation strategy!",
                "guide": "<h4>Unit 3: Validation</h4><p>Split data before training: <code>X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2)</code>.</p>",
                "lessons": [
                    {
                        "id": "ai-u3-1",
                        "title": "Importing train_test_split",
                        "type": "fill_blank",
                        "prompt": "Import train_test_split from sklearn.model_selection module:",
                        "dialogText": "Prepare dataset partition:",
                        "codeSnippet": "from sklearn.model_selection import _____;",
                        "options": [
                            "train_test_split",
                            "split_data",
                            "partition",
                            "train_test"
                        ],
                        "correctAnswer": "train_test_split",
                        "explanation": "train_test_split randomly splits arrays into train and test subsets."
                    },
                    {
                        "id": "ai-u3-2",
                        "title": "Train-Test Split Syntax",
                        "type": "arrange",
                        "prompt": "Assemble standard train_test_split partitioning 80% train and 20% test:",
                        "dialogText": "Split Furfuri citizen dataset:",
                        "codeSnippet": null,
                        "blocks": [
                            "X_train, X_test, y_train, y_test =",
                            "train_test_split(",
                            "X, y, test_size=0.2, random_state=42",
                            ");",
                            "split()"
                        ],
                        "correctOrder": [
                            "X_train, X_test, y_train, y_test =",
                            "train_test_split(",
                            "X, y, test_size=0.2, random_state=42",
                            ");"
                        ],
                        "explanation": "train_test_split unpacks 4 arrays: X_train, X_test, y_train, y_test."
                    },
                    {
                        "id": "ai-u3-3",
                        "title": "test_size Parameter",
                        "type": "choice",
                        "prompt": "What does test_size=0.2 specify in train_test_split?",
                        "dialogText": "Chittu verifies partition proportions:",
                        "codeSnippet": "test_size=0.2",
                        "options": [
                            "20% of data allocated to test set, 80% to training set",
                            "2 test samples only",
                            "Split into 2 folds",
                            "20% accuracy target"
                        ],
                        "correctAnswer": "20% of data allocated to test set, 80% to training set",
                        "explanation": "test_size=0.2 reserves 20% for testing and evaluates model generalization."
                    },
                    {
                        "id": "ai-u3-4",
                        "title": "random_state Reproducibility",
                        "type": "choice",
                        "prompt": "Why is random_state=42 specified when splitting datasets in machine learning?",
                        "dialogText": "Dr. Jhatka explains experiment reproducibility:",
                        "codeSnippet": "random_state seed",
                        "options": [
                            "It seeds the pseudorandom generator so split results are 100% reproducible every run",
                            "It makes the model 42% more accurate",
                            "It is a required license key",
                            "It sets 42 training epochs"
                        ],
                        "correctAnswer": "It seeds the pseudorandom generator so split results are 100% reproducible every run",
                        "explanation": "random_state guarantees reproducible train/test splits across runs."
                    },
                    {
                        "id": "ai-u3-5",
                        "title": "Stratified Split for Imbalanced Classes",
                        "type": "fill_blank",
                        "prompt": "Ensure proportional representation of minority thief class in both splits:",
                        "dialogText": "Hawa Singh sets stratify parameter:",
                        "codeSnippet": "train_test_split(X, y, test_size=0.2, stratify=_____);",
                        "options": [
                            "y",
                            "X",
                            "True",
                            "labels"
                        ],
                        "correctAnswer": "y",
                        "explanation": "stratify=y preserves identical class distribution ratios across train and test splits."
                    },
                    {
                        "id": "ai-u3-6",
                        "title": "K-Fold Cross-Validation Concept",
                        "type": "choice",
                        "prompt": "How does 5-Fold Cross-Validation operate?",
                        "dialogText": "Chittu validates algorithm robustness:",
                        "codeSnippet": "5-Fold CV",
                        "options": [
                            "Data is split into 5 equal folds; model trains on 4 and tests on 1, repeated 5 times",
                            "Trains 5 different models",
                            "Multiplies data by 5",
                            "Tests 5 times on same data"
                        ],
                        "correctAnswer": "Data is split into 5 equal folds; model trains on 4 and tests on 1, repeated 5 times",
                        "explanation": "K-Fold rotates validation partition across all subsets to calculate reliable average metric."
                    },
                    {
                        "id": "ai-u3-7",
                        "title": "cross_val_score Import",
                        "type": "fill_blank",
                        "prompt": "Import cross_val_score function from model_selection:",
                        "dialogText": "Automate cross validation:",
                        "codeSnippet": "from sklearn.model_selection import _____;",
                        "options": [
                            "cross_val_score",
                            "kfold",
                            "cv_score",
                            "evaluate"
                        ],
                        "correctAnswer": "cross_val_score",
                        "explanation": "cross_val_score evaluates score by cross-validation."
                    },
                    {
                        "id": "ai-u3-8",
                        "title": "Executing cross_val_score",
                        "type": "arrange",
                        "prompt": "Assemble call running 5-fold cross validation on model:",
                        "dialogText": "Dr. Jhatka benchmarks model stability:",
                        "codeSnippet": null,
                        "blocks": [
                            "scores = cross_val_score(",
                            "model, X, y,",
                            "cv=5",
                            ");",
                            "run_cv()"
                        ],
                        "correctOrder": [
                            "scores = cross_val_score(",
                            "model, X, y,",
                            "cv=5",
                            ");"
                        ],
                        "explanation": "cv=5 runs 5-fold cross validation returning array of 5 scores."
                    },
                    {
                        "id": "ai-u3-9",
                        "title": "Train vs Test Performance Gap",
                        "type": "choice",
                        "prompt": "If model achieves 99% accuracy on training set but only 55% on test set, what is the problem?",
                        "dialogText": "Chittu diagnoses the failure:",
                        "codeSnippet": "99% train vs 55% test",
                        "options": [
                            "Severe Overfitting: the model memorized training data without learning generalized patterns",
                            "Underfitting",
                            "Hardware fault",
                            "Optimal model"
                        ],
                        "correctAnswer": "Severe Overfitting: the model memorized training data without learning generalized patterns",
                        "explanation": "A large drop between training and testing score is the textbook symptom of overfitting."
                    },
                    {
                        "id": "ai-u3-10",
                        "title": "Validation Set Role",
                        "type": "choice",
                        "prompt": "What is the purpose of having a third \"Validation Set\" separate from Test Set?",
                        "dialogText": "Dr. Jhatka tunes hyperparameter settings:",
                        "codeSnippet": "Train vs Validation vs Test",
                        "options": [
                            "Used to tune hyperparameters and choose best model without touching final unbiased test set",
                            "To store backups",
                            "For graphic design",
                            "It is never used"
                        ],
                        "correctAnswer": "Used to tune hyperparameters and choose best model without touching final unbiased test set",
                        "explanation": "The validation set guides hyperparameter selection while test set remains untouched until final evaluation."
                    }
                ]
            },
            {
                "unitNumber": 4,
                "isPaid": true,
                "title": "Unit 4: Supervised Learning — Linear Regression",
                "desc": "Master LinearRegression, .fit(), .predict(), slopes (coef_), intercepts, and MSE!",
                "guide": "<h4>Unit 4: Linear Regression</h4><p>Model continuous relationships with <code>model = LinearRegression(); model.fit(X_train, y_train)</code>.</p>",
                "lessons": [
                    {
                        "id": "ai-u4-1",
                        "title": "Linear Regression Equation",
                        "type": "choice",
                        "prompt": "What is the standard formula for simple linear regression?",
                        "dialogText": "Dr. Jhatka explains mathematical line equation:",
                        "codeSnippet": "y = mx + b",
                        "options": [
                            "y = w * x + b (Target = weight * feature + intercept/bias)",
                            "y = x^2 + 1",
                            "y = log(x)",
                            "y = 1 / x"
                        ],
                        "correctAnswer": "y = w * x + b (Target = weight * feature + intercept/bias)",
                        "explanation": "Linear regression fits a straight line with weights (slope) and bias (intercept)."
                    },
                    {
                        "id": "ai-u4-2",
                        "title": "Importing LinearRegression",
                        "type": "fill_blank",
                        "prompt": "Import LinearRegression from sklearn.linear_model:",
                        "dialogText": "Chittu prepares regression model:",
                        "codeSnippet": "from sklearn.linear_model import _____;",
                        "options": [
                            "LinearRegression",
                            "Regression",
                            "Linear",
                            "LRegression"
                        ],
                        "correctAnswer": "LinearRegression",
                        "explanation": "LinearRegression is the ordinary least squares linear regression model."
                    },
                    {
                        "id": "ai-u4-3",
                        "title": "Fitting the Model (.fit)",
                        "type": "arrange",
                        "prompt": "Assemble call fitting LinearRegression model on training data:",
                        "dialogText": "Train model on historical chai sales:",
                        "codeSnippet": null,
                        "blocks": [
                            "model = LinearRegression();",
                            "model.fit(",
                            "X_train, y_train",
                            ");",
                            "train()"
                        ],
                        "correctOrder": [
                            "model = LinearRegression();",
                            "model.fit(",
                            "X_train, y_train",
                            ");"
                        ],
                        "explanation": ".fit(X, y) estimates optimal weights minimizing residual sum of squares."
                    },
                    {
                        "id": "ai-u4-4",
                        "title": "Making Predictions (.predict)",
                        "type": "fill_blank",
                        "prompt": "Generate predictions on unseen test features:",
                        "dialogText": "Forecast tomorrow chai consumption:",
                        "codeSnippet": "predictions = model._____(X_test);",
                        "options": [
                            "predict",
                            "forecast",
                            "estimate",
                            "infer"
                        ],
                        "correctAnswer": "predict",
                        "explanation": ".predict(X) applies learned weights to compute predicted targets."
                    },
                    {
                        "id": "ai-u4-5",
                        "title": "Accessing Model Weights (coef_)",
                        "type": "fill_blank",
                        "prompt": "Inspect learned slope coefficients after fitting model:",
                        "dialogText": "Dr. Jhatka reads feature weight multipliers:",
                        "codeSnippet": "slopes = model._____;",
                        "options": [
                            "coef_",
                            "weights",
                            "slopes",
                            "params"
                        ],
                        "correctAnswer": "coef_",
                        "explanation": "model.coef_ stores the estimated coefficients/slopes."
                    },
                    {
                        "id": "ai-u4-6",
                        "title": "Accessing Model Intercept (intercept_)",
                        "type": "fill_blank",
                        "prompt": "Inspect learned y-intercept bias term:",
                        "dialogText": "Check baseline chai consumption when all features are zero:",
                        "codeSnippet": "baseline = model._____;",
                        "options": [
                            "intercept_",
                            "bias",
                            "baseline",
                            "offset"
                        ],
                        "correctAnswer": "intercept_",
                        "explanation": "model.intercept_ stores the independent bias constant."
                    },
                    {
                        "id": "ai-u4-7",
                        "title": "Mean Squared Error (MSE)",
                        "type": "arrange",
                        "prompt": "Assemble call computing Mean Squared Error between actual y_test and predictions:",
                        "dialogText": "Chittu measures prediction error penalty:",
                        "codeSnippet": null,
                        "blocks": [
                            "from sklearn.metrics import mean_squared_error;",
                            "mse = mean_squared_error(",
                            "y_test, predictions",
                            ");",
                            "calc_mse()"
                        ],
                        "correctOrder": [
                            "from sklearn.metrics import mean_squared_error;",
                            "mse = mean_squared_error(",
                            "y_test, predictions",
                            ");"
                        ],
                        "explanation": "MSE calculates the average squared difference between actual and predicted values."
                    },
                    {
                        "id": "ai-u4-8",
                        "title": "R-Squared Score (R²)",
                        "type": "choice",
                        "prompt": "What does an R² (coefficient of determination) score of 0.85 mean?",
                        "dialogText": "Chittu assesses goodness of fit:",
                        "codeSnippet": "R² = 0.85",
                        "options": [
                            "85% of variance in target y is explained by input features X",
                            "85% error rate",
                            "Model has 85 features",
                            "Accuracy is 15%"
                        ],
                        "correctAnswer": "85% of variance in target y is explained by input features X",
                        "explanation": "R² represents the proportion of target variance explained by linear model (1.0 is perfect)."
                    },
                    {
                        "id": "ai-u4-9",
                        "title": "Residuals Concept",
                        "type": "choice",
                        "prompt": "In regression, what is a \"residual\"?",
                        "dialogText": "Dr. Jhatka evaluates model residuals:",
                        "codeSnippet": "residual = y_actual - y_pred",
                        "options": [
                            "The difference between the actual observed value and the model predicted value",
                            "Leftover RAM",
                            "Unused features",
                            "Number of rows"
                        ],
                        "correctAnswer": "The difference between the actual observed value and the model predicted value",
                        "explanation": "Residuals represent the vertical distance between data points and regression line."
                    },
                    {
                        "id": "ai-u4-10",
                        "title": "Multiple Linear Regression",
                        "type": "choice",
                        "prompt": "What is Multiple Linear Regression?",
                        "dialogText": "Predicting chai sales using temperature, day of week, and price simultaneously:",
                        "codeSnippet": "y = w1*x1 + w2*x2 + w3*x3 + b",
                        "options": [
                            "Linear regression with two or more input features",
                            "Training multiple models",
                            "Multiple target columns only",
                            "Non-linear model"
                        ],
                        "correctAnswer": "Linear regression with two or more input features",
                        "explanation": "Multiple linear regression models target y using multiple explanatory input variables."
                    }
                ]
            },
            {
                "unitNumber": 5,
                "isPaid": true,
                "title": "Unit 5: Classification — Logistic Regression",
                "desc": "Master LogisticRegression, sigmoid activation, decision boundaries, and accuracy_score!",
                "guide": "<h4>Unit 5: Classification</h4><p>Classify discrete classes using <code>LogisticRegression()</code> and calculate <code>accuracy_score(y_test, y_pred)</code>.</p>",
                "lessons": [
                    {
                        "id": "ai-u5-1",
                        "title": "Logistic Regression Functionality",
                        "type": "choice",
                        "prompt": "Despite having \"Regression\" in its name, what primary task does Logistic Regression perform?",
                        "dialogText": "Hawa Singh clarifies algorithm purpose:",
                        "codeSnippet": "Logistic Regression for Classification",
                        "options": [
                            "Binary Classification (predicting discrete probability of belonging to class 0 or 1)",
                            "Predicting continuous house prices",
                            "Clustering images",
                            "Sorting arrays"
                        ],
                        "correctAnswer": "Binary Classification (predicting discrete probability of belonging to class 0 or 1)",
                        "explanation": "Logistic regression maps linear combinations through sigmoid function to output probabilities for classification."
                    },
                    {
                        "id": "ai-u5-2",
                        "title": "The Sigmoid Activation Function",
                        "type": "choice",
                        "prompt": "What is the output range of the Sigmoid activation function: 1 / (1 + e^-z)?",
                        "dialogText": "Dr. Jhatka graphs the S-shaped sigmoid curve:",
                        "codeSnippet": "Sigmoid output range",
                        "options": [
                            "Between 0.0 and 1.0 (interpretable as probability)",
                            "Between -1 and 1",
                            "From 0 to infinity",
                            "Any integer"
                        ],
                        "correctAnswer": "Between 0.0 and 1.0 (interpretable as probability)",
                        "explanation": "Sigmoid compresses any real number into the probability interval [0, 1]."
                    },
                    {
                        "id": "ai-u5-3",
                        "title": "Importing LogisticRegression",
                        "type": "fill_blank",
                        "prompt": "Import LogisticRegression from sklearn.linear_model:",
                        "dialogText": "Hawa Singh builds suspect classification model:",
                        "codeSnippet": "from sklearn.linear_model import _____;",
                        "options": [
                            "LogisticRegression",
                            "Logit",
                            "Classifier",
                            "BinaryClassifier"
                        ],
                        "correctAnswer": "LogisticRegression",
                        "explanation": "LogisticRegression classifies binary and multi-class categories."
                    },
                    {
                        "id": "ai-u5-4",
                        "title": "Fitting Logistic Classifier",
                        "type": "arrange",
                        "prompt": "Assemble call fitting classifier clf on X_train and y_train:",
                        "dialogText": "Train classifier to detect thief John:",
                        "codeSnippet": null,
                        "blocks": [
                            "clf = LogisticRegression();",
                            "clf.fit(",
                            "X_train, y_train",
                            ");",
                            "train()"
                        ],
                        "correctOrder": [
                            "clf = LogisticRegression();",
                            "clf.fit(",
                            "X_train, y_train",
                            ");"
                        ],
                        "explanation": "Fitting estimates optimal decision boundary separating classes."
                    },
                    {
                        "id": "ai-u5-5",
                        "title": "Predicting Probability (.predict_proba)",
                        "type": "fill_blank",
                        "prompt": "Predict class probabilities for test samples:",
                        "dialogText": "Check confidence percentage:",
                        "codeSnippet": "probs = clf._____(X_test);",
                        "options": [
                            "predict_proba",
                            "predict_prob",
                            "probability",
                            "get_probs"
                        ],
                        "correctAnswer": "predict_proba",
                        "explanation": ".predict_proba(X) returns probabilities for each discrete class."
                    },
                    {
                        "id": "ai-u5-6",
                        "title": "Decision Threshold",
                        "type": "choice",
                        "prompt": "What is the default probability threshold used by .predict() to assign class 1 vs class 0?",
                        "dialogText": "Chittu reviews decision boundary:",
                        "codeSnippet": "Default classification threshold",
                        "options": [
                            "0.5 (50% probability)",
                            "0.0",
                            "1.0",
                            "0.9"
                        ],
                        "correctAnswer": "0.5 (50% probability)",
                        "explanation": "Probabilities >= 0.5 are classified as positive class (1)."
                    },
                    {
                        "id": "ai-u5-7",
                        "title": "Calculating Accuracy Score",
                        "type": "arrange",
                        "prompt": "Assemble call measuring accuracy score between actual y_test and y_pred:",
                        "dialogText": "Measure model accuracy:",
                        "codeSnippet": null,
                        "blocks": [
                            "from sklearn.metrics import accuracy_score;",
                            "acc = accuracy_score(",
                            "y_test, y_pred",
                            ");",
                            "calc_acc()"
                        ],
                        "correctOrder": [
                            "from sklearn.metrics import accuracy_score;",
                            "acc = accuracy_score(",
                            "y_test, y_pred",
                            ");"
                        ],
                        "explanation": "accuracy_score() calculates fraction of correct predictions (TP + TN) / total."
                    },
                    {
                        "id": "ai-u5-8",
                        "title": "Accuracy Paradox Warning",
                        "type": "choice",
                        "prompt": "If 99% of emails are legitimate and 1% are spam, why is 99% accuracy misleading for a model that predicts \"Not Spam\" for every single email?",
                        "dialogText": "Chittu explains imbalanced classification pitfall:",
                        "codeSnippet": "Class imbalance trap",
                        "options": [
                            "The model has zero ability to identify actual spam despite 99% naive accuracy",
                            "The accuracy is too low",
                            "Spam emails are 0 bytes",
                            "The model is perfect"
                        ],
                        "correctAnswer": "The model has zero ability to identify actual spam despite 99% naive accuracy",
                        "explanation": "In highly skewed class distributions, accuracy is deceptive; precision and recall are mandatory."
                    },
                    {
                        "id": "ai-u5-9",
                        "title": "Multi-Class Classification",
                        "type": "choice",
                        "prompt": "How does Logistic Regression handle 3 or more classes (e.g. chai, Jalebi, Kachori)?",
                        "dialogText": "Dr. Jhatka inspects multi-class strategies:",
                        "codeSnippet": "One-vs-Rest (OvR) or Multinomial Softmax",
                        "options": [
                            "Using Multinomial Cross-Entropy (Softmax) or One-vs-Rest (OvR) binary classifiers",
                            "It cannot handle more than 2 classes",
                            "It converts strings to ints and uses regression",
                            "It averages classes"
                        ],
                        "correctAnswer": "Using Multinomial Cross-Entropy (Softmax) or One-vs-Rest (OvR) binary classifiers",
                        "explanation": "Scikit-learn automatically uses multinomial cross-entropy (softmax) for multi-class classification."
                    },
                    {
                        "id": "ai-u5-10",
                        "title": "Regularization (C Parameter)",
                        "type": "fill_blank",
                        "prompt": "In LogisticRegression, what parameter controls inverse regularization strength?",
                        "dialogText": "Tune model complexity:",
                        "codeSnippet": "clf = LogisticRegression(C=_____);",
                        "options": [
                            "1.0",
                            "alpha",
                            "lambda",
                            "pen"
                        ],
                        "correctAnswer": "1.0",
                        "explanation": "Smaller C values specify stronger regularization, preventing overfitting."
                    }
                ]
            },
            {
                "unitNumber": 6,
                "isPaid": true,
                "title": "Unit 6: Decision Trees & Random Forest Ensembles",
                "desc": "Master DecisionTreeClassifier, tree depth, gini impurity, and ensemble RandomForest!",
                "guide": "<h4>Unit 6: Tree Ensembles</h4><p>Combine multiple decision trees with <code>RandomForestClassifier(n_estimators=100)</code> for robust accuracy.</p>",
                "lessons": [
                    {
                        "id": "ai-u6-1",
                        "title": "Decision Tree Intuition",
                        "type": "choice",
                        "prompt": "How does a Decision Tree make classification predictions?",
                        "dialogText": "Chittu visualizes flowchart decision making:",
                        "codeSnippet": "If hunger > 5 AND money > 20 -> Buy chai",
                        "options": [
                            "By recursively splitting features with if-then-else thresholds that maximize purity",
                            "By calculating linear regression slope",
                            "By clustering centroids",
                            "By sorting numbers"
                        ],
                        "correctAnswer": "By recursively splitting features with if-then-else thresholds that maximize purity",
                        "explanation": "Decision trees partition feature space into pure leaf nodes via hierarchical decision rules."
                    },
                    {
                        "id": "ai-u6-2",
                        "title": "Importing DecisionTreeClassifier",
                        "type": "fill_blank",
                        "prompt": "Import DecisionTreeClassifier from sklearn.tree module:",
                        "dialogText": "Prepare decision tree model:",
                        "codeSnippet": "from sklearn.tree import _____;",
                        "options": [
                            "DecisionTreeClassifier",
                            "DecisionTree",
                            "TreeClassifier",
                            "Tree"
                        ],
                        "correctAnswer": "DecisionTreeClassifier",
                        "explanation": "DecisionTreeClassifier creates classification trees."
                    },
                    {
                        "id": "ai-u6-3",
                        "title": "Controlling Overfitting with max_depth",
                        "type": "arrange",
                        "prompt": "Assemble DecisionTreeClassifier with max_depth limited to 3 to prevent overfitting:",
                        "dialogText": "Prevent deep tree memorization:",
                        "codeSnippet": null,
                        "blocks": [
                            "tree = DecisionTreeClassifier(",
                            "max_depth=3",
                            ");",
                            "tree.fit(X_train, y_train);",
                            "unlimited"
                        ],
                        "correctOrder": [
                            "tree = DecisionTreeClassifier(",
                            "max_depth=3",
                            ");"
                        ],
                        "explanation": "Restricting max_depth prunes the tree, enhancing generalization."
                    },
                    {
                        "id": "ai-u6-4",
                        "title": "Gini Impurity vs Entropy",
                        "type": "choice",
                        "prompt": "What does Gini Impurity measure in a decision tree node?",
                        "dialogText": "Dr. Jhatka evaluates node split quality:",
                        "codeSnippet": "Gini = 0.0 (Pure Node)",
                        "options": [
                            "The probability of misclassifying a randomly chosen element if labeled randomly by class distribution",
                            "Tree height",
                            "Memory usage",
                            "Execution duration"
                        ],
                        "correctAnswer": "The probability of misclassifying a randomly chosen element if labeled randomly by class distribution",
                        "explanation": "Gini Impurity measures class heterogeneity (0.0 means 100% pure node of one class)."
                    },
                    {
                        "id": "ai-u6-5",
                        "title": "Random Forest Ensemble Concept",
                        "type": "choice",
                        "prompt": "What is a Random Forest?",
                        "dialogText": "Hawa Singh gathers collective intelligence of Furfuri police force:",
                        "codeSnippet": "Ensemble of Decision Trees",
                        "options": [
                            "An ensemble of many decision trees trained on random subsets of data and features that vote together",
                            "A single huge tree",
                            "An unsupervised clustering model",
                            "A neural network"
                        ],
                        "correctAnswer": "An ensemble of many decision trees trained on random subsets of data and features that vote together",
                        "explanation": "Random Forest uses bagging (Bootstrap Aggregating) and feature randomization to reduce variance."
                    },
                    {
                        "id": "ai-u6-6",
                        "title": "Importing RandomForestClassifier",
                        "type": "fill_blank",
                        "prompt": "Import RandomForestClassifier from sklearn.ensemble:",
                        "dialogText": "Import ensemble model:",
                        "codeSnippet": "from sklearn._____ import RandomForestClassifier;",
                        "options": [
                            "ensemble",
                            "tree",
                            "forest",
                            "models"
                        ],
                        "correctAnswer": "ensemble",
                        "explanation": "RandomForestClassifier lives inside sklearn.ensemble."
                    },
                    {
                        "id": "ai-u6-7",
                        "title": "Number of Trees (n_estimators)",
                        "type": "arrange",
                        "prompt": "Assemble RandomForestClassifier configuring 100 trees in forest:",
                        "dialogText": "Build 100-tree ensemble:",
                        "codeSnippet": null,
                        "blocks": [
                            "rf = RandomForestClassifier(",
                            "n_estimators=100,",
                            "random_state=42",
                            ");",
                            "trees=100"
                        ],
                        "correctOrder": [
                            "rf = RandomForestClassifier(",
                            "n_estimators=100,",
                            "random_state=42",
                            ");"
                        ],
                        "explanation": "n_estimators specifies the total number of trees to build in the forest ensemble."
                    },
                    {
                        "id": "ai-u6-8",
                        "title": "Feature Importance Attribute",
                        "type": "fill_blank",
                        "prompt": "Inspect relative predictive importance of every feature:",
                        "dialogText": "Chittu discovers which factors drive chai cravings most:",
                        "codeSnippet": "importances = rf._____;",
                        "options": [
                            "feature_importances_",
                            "feature_weights",
                            "importances",
                            "get_features()"
                        ],
                        "correctAnswer": "feature_importances_",
                        "explanation": "rf.feature_importances_ quantifies how much each feature contributed to tree splits."
                    },
                    {
                        "id": "ai-u6-9",
                        "title": "Tree Model Immunity to Scaling",
                        "type": "choice",
                        "prompt": "Do Decision Trees and Random Forests require feature scaling with StandardScaler?",
                        "dialogText": "Dr. Jhatka compares algorithm requirements:",
                        "codeSnippet": "Tree scaling requirements",
                        "options": [
                            "No, decision trees are invariant to monotonic feature scaling because splits depend only on ordering",
                            "Yes, scaling is strictly required",
                            "Only for negative numbers",
                            "Only in dark mode"
                        ],
                        "correctAnswer": "No, decision trees are invariant to monotonic feature scaling because splits depend only on ordering",
                        "explanation": "Threshold splits (e.g. age > 25) are identical whether age is raw or standardized."
                    },
                    {
                        "id": "ai-u6-10",
                        "title": "Ensemble Voting Principle",
                        "type": "choice",
                        "prompt": "How does a Random Forest decide final class prediction in classification?",
                        "dialogText": "All 100 trees cast their prediction ballot:",
                        "codeSnippet": "Majority Vote",
                        "options": [
                            "Majority voting among all trees in the ensemble",
                            "Only the first tree decides",
                            "The slowest tree decides",
                            "Random pick"
                        ],
                        "correctAnswer": "Majority voting among all trees in the ensemble",
                        "explanation": "Final predictions are decided by democratic majority vote across all constituent trees."
                    }
                ]
            },
            {
                "unitNumber": 7,
                "isPaid": true,
                "title": "Unit 7: Model Evaluation Metrics & Confusion Matrix",
                "desc": "Master Confusion Matrix, Precision, Recall, F1-Score, and classification_report!",
                "guide": "<h4>Unit 7: Evaluation</h4><p>Evaluate classifiers thoroughly: <code>print(classification_report(y_test, y_pred))</code>.</p>",
                "lessons": [
                    {
                        "id": "ai-u7-1",
                        "title": "Confusion Matrix Quadrants",
                        "type": "choice",
                        "prompt": "What are the 4 fundamental quadrants of a 2x2 binary Confusion Matrix?",
                        "dialogText": "Hawa Singh evaluates suspect detection scorecard:",
                        "codeSnippet": "TP, FP, FN, TN",
                        "options": [
                            "True Positives (TP), False Positives (FP), False Negatives (FN), True Negatives (TN)",
                            "High, Medium, Low, None",
                            "Accuracy, Loss, Epoch, Batch",
                            "Train, Test, Val, Split"
                        ],
                        "correctAnswer": "True Positives (TP), False Positives (FP), False Negatives (FN), True Negatives (TN)",
                        "explanation": "The confusion matrix cross-tabulates actual vs predicted binary outcomes."
                    },
                    {
                        "id": "ai-u7-2",
                        "title": "Precision Definition",
                        "type": "choice",
                        "prompt": "What does Precision measure mathematically: TP / (TP + FP)?",
                        "dialogText": "Hawa Singh measures arrest accuracy:",
                        "codeSnippet": "Precision = TP / (TP + FP)",
                        "options": [
                            "Of all samples predicted as positive, what fraction was actually positive?",
                            "What fraction of all actual positives were caught",
                            "Overall accuracy",
                            "Speed of inference"
                        ],
                        "correctAnswer": "Of all samples predicted as positive, what fraction was actually positive?",
                        "explanation": "Precision measures exactness: out of all alarms sounded, how many were genuine."
                    },
                    {
                        "id": "ai-u7-3",
                        "title": "Recall (Sensitivity) Definition",
                        "type": "choice",
                        "prompt": "What does Recall measure mathematically: TP / (TP + FN)?",
                        "dialogText": "Hawa Singh ensures no criminal escapes:",
                        "codeSnippet": "Recall = TP / (TP + FN)",
                        "options": [
                            "Of all actual positive cases in reality, what fraction did the model successfully catch?",
                            "False alarms only",
                            "Precision ratio",
                            "Model memory size"
                        ],
                        "correctAnswer": "Of all actual positive cases in reality, what fraction did the model successfully catch?",
                        "explanation": "Recall measures completeness: out of all actual criminals, how many were apprehended."
                    },
                    {
                        "id": "ai-u7-4",
                        "title": "F1-Score Harmonic Mean",
                        "type": "choice",
                        "prompt": "Why is F1-Score calculated as the harmonic mean (not arithmetic mean) of Precision and Recall?",
                        "dialogText": "Chittu balances Precision and Recall trade-off:",
                        "codeSnippet": "F1 = 2 * (P * R) / (P + R)",
                        "options": [
                            "Harmonic mean penalizes extreme values heavily, preventing high score if either Precision or Recall is poor",
                            "It is faster to compute",
                            "It ignores negative classes",
                            "It multiplies by 100"
                        ],
                        "correctAnswer": "Harmonic mean penalizes extreme values heavily, preventing high score if either Precision or Recall is poor",
                        "explanation": "F1-score drops sharply if either precision or recall collapses towards zero."
                    },
                    {
                        "id": "ai-u7-5",
                        "title": "Generating Classification Report",
                        "type": "arrange",
                        "prompt": "Assemble call printing full precision, recall, and F1-score report:",
                        "dialogText": "Chittu prints comprehensive diagnostic metrics:",
                        "codeSnippet": null,
                        "blocks": [
                            "from sklearn.metrics import classification_report;",
                            "print(classification_report(",
                            "y_test, y_pred",
                            "));",
                            "eval()"
                        ],
                        "correctOrder": [
                            "from sklearn.metrics import classification_report;",
                            "print(classification_report(",
                            "y_test, y_pred",
                            "));"
                        ],
                        "explanation": "classification_report() generates complete breakdown table of precision, recall, and f1 per class."
                    },
                    {
                        "id": "ai-u7-6",
                        "title": "Generating Confusion Matrix",
                        "type": "fill_blank",
                        "prompt": "Import confusion_matrix from sklearn.metrics:",
                        "dialogText": "Inspect raw quadrant counts:",
                        "codeSnippet": "from sklearn.metrics import _____;",
                        "options": [
                            "confusion_matrix",
                            "matrix",
                            "confusion",
                            "score_matrix"
                        ],
                        "correctAnswer": "confusion_matrix",
                        "explanation": "confusion_matrix(y_true, y_pred) outputs the 2D array of quadrant counts."
                    },
                    {
                        "id": "ai-u7-7",
                        "title": "ROC-AUC Curve Metric",
                        "type": "choice",
                        "prompt": "What does ROC-AUC measure for a binary classifier?",
                        "dialogText": "Dr. Jhatka evaluates classifier discrimination power across all thresholds:",
                        "codeSnippet": "ROC AUC score",
                        "options": [
                            "Area under the True Positive Rate vs False Positive Rate curve across all classification thresholds",
                            "Accuracy at threshold 0.5 only",
                            "Training speed in seconds",
                            "Data size"
                        ],
                        "correctAnswer": "Area under the True Positive Rate vs False Positive Rate curve across all classification thresholds",
                        "explanation": "ROC-AUC (0.5 to 1.0) measures how well model ranks positive instances above negatives."
                    },
                    {
                        "id": "ai-u7-8",
                        "title": "Optimizing for High Recall",
                        "type": "choice",
                        "prompt": "In medical cancer diagnosis or bank fraud detection, which metric is more critical to maximize?",
                        "dialogText": "Chittu chooses optimization priority:",
                        "codeSnippet": "Prioritize Recall over Precision",
                        "options": [
                            "Recall, because missing a real cancer or fraud (False Negative) has catastrophic consequences",
                            "Precision only",
                            "Accuracy only",
                            "Model download size"
                        ],
                        "correctAnswer": "Recall, because missing a real cancer or fraud (False Negative) has catastrophic consequences",
                        "explanation": "In high-stakes detection, False Negatives are unacceptable, making high Recall paramount."
                    },
                    {
                        "id": "ai-u7-9",
                        "title": "Displaying Confusion Matrix",
                        "type": "arrange",
                        "prompt": "Assemble ConfusionMatrixDisplay call to plot visual matrix heatmap:",
                        "dialogText": "Display visual diagnostic matrix:",
                        "codeSnippet": null,
                        "blocks": [
                            "from sklearn.metrics import ConfusionMatrixDisplay;",
                            "ConfusionMatrixDisplay.from_predictions(",
                            "y_test, y_pred",
                            ");",
                            "plt.show();"
                        ],
                        "correctOrder": [
                            "from sklearn.metrics import ConfusionMatrixDisplay;",
                            "ConfusionMatrixDisplay.from_predictions(",
                            "y_test, y_pred",
                            ");"
                        ],
                        "explanation": "ConfusionMatrixDisplay renders an elegant visual heatmap with annotated quadrant counts."
                    },
                    {
                        "id": "ai-u7-10",
                        "title": "Specificity (True Negative Rate)",
                        "type": "fill_blank",
                        "prompt": "Formula for Specificity: TN / (TN + _____):",
                        "dialogText": "Calculate true negative rate:",
                        "codeSnippet": "specificity = TN / (TN + _____);",
                        "options": [
                            "FP",
                            "TP",
                            "FN",
                            "TOTAL"
                        ],
                        "correctAnswer": "FP",
                        "explanation": "Specificity measures how accurately negative non-target cases are identified."
                    }
                ]
            },
            {
                "unitNumber": 8,
                "isPaid": true,
                "title": "Unit 8: Unsupervised Learning — K-Means Clustering",
                "desc": "Master K-Means clustering, centroids, inertia, the Elbow method, and customer segmentation!",
                "guide": "<h4>Unit 8: Clustering</h4><p>Cluster unlabeled data points with <code>kmeans = KMeans(n_clusters=3); kmeans.fit(X)</code>.</p>",
                "lessons": [
                    {
                        "id": "ai-u8-1",
                        "title": "K-Means Core Objective",
                        "type": "choice",
                        "prompt": "What is the goal of K-Means clustering algorithm?",
                        "dialogText": "Chittu segments Furfuri customer groups without prior labels:",
                        "codeSnippet": "K-Means clustering goal",
                        "options": [
                            "Partition data into K distinct clusters where points are close to their cluster centroid",
                            "Predict continuous target y",
                            "Classify with labels",
                            "Sort numbers"
                        ],
                        "correctAnswer": "Partition data into K distinct clusters where points are close to their cluster centroid",
                        "explanation": "K-Means minimizes within-cluster variance by iteratively updating centroid positions."
                    },
                    {
                        "id": "ai-u8-2",
                        "title": "Importing KMeans",
                        "type": "fill_blank",
                        "prompt": "Import KMeans from sklearn.cluster module:",
                        "dialogText": "Prepare clustering model:",
                        "codeSnippet": "from sklearn._____ import KMeans;",
                        "options": [
                            "cluster",
                            "clustering",
                            "unsupervised",
                            "models"
                        ],
                        "correctAnswer": "cluster",
                        "explanation": "KMeans lives inside sklearn.cluster."
                    },
                    {
                        "id": "ai-u8-3",
                        "title": "Initializing KMeans with 3 Clusters",
                        "type": "arrange",
                        "prompt": "Assemble KMeans instance configured for K=3 clusters:",
                        "dialogText": "Create 3 customer persona clusters:",
                        "codeSnippet": null,
                        "blocks": [
                            "kmeans = KMeans(",
                            "n_clusters=3,",
                            "random_state=42",
                            ");",
                            "clusters=3"
                        ],
                        "correctOrder": [
                            "kmeans = KMeans(",
                            "n_clusters=3,",
                            "random_state=42",
                            ");"
                        ],
                        "explanation": "n_clusters specifies the target number K of clusters to discover."
                    },
                    {
                        "id": "ai-u8-4",
                        "title": "Fitting Unsupervised Data (.fit)",
                        "type": "fill_blank",
                        "prompt": "Notice that K-Means fit takes ONLY feature matrix X without any y labels:",
                        "dialogText": "Train clustering algorithm:",
                        "codeSnippet": "kmeans._____(X);",
                        "options": [
                            "fit",
                            "train",
                            "cluster",
                            "fit_labels"
                        ],
                        "correctAnswer": "fit",
                        "explanation": "Unsupervised learning models fit purely on feature matrix X (no labels)."
                    },
                    {
                        "id": "ai-u8-5",
                        "title": "Accessing Cluster Labels",
                        "type": "fill_blank",
                        "prompt": "Retrieve array of assigned cluster IDs (0, 1, 2) for each sample:",
                        "dialogText": "Hawa Singh inspects which cluster each citizen belongs to:",
                        "codeSnippet": "labels = kmeans._____;",
                        "options": [
                            "labels_",
                            "clusters",
                            "classes_",
                            "assigned_"
                        ],
                        "correctAnswer": "labels_",
                        "explanation": "kmeans.labels_ contains the assigned cluster index for each sample."
                    },
                    {
                        "id": "ai-u8-6",
                        "title": "Accessing Cluster Centroids",
                        "type": "fill_blank",
                        "prompt": "Inspect coordinates of the K discovered cluster center points:",
                        "dialogText": "Dr. Jhatka maps centroid centers:",
                        "codeSnippet": "centers = kmeans._____;",
                        "options": [
                            "cluster_centers_",
                            "centroids_",
                            "centers",
                            "means"
                        ],
                        "correctAnswer": "cluster_centers_",
                        "explanation": "kmeans.cluster_centers_ stores the coordinates of the K centroids."
                    },
                    {
                        "id": "ai-u8-7",
                        "title": "The Elbow Method & Inertia",
                        "type": "choice",
                        "prompt": "How does the \"Elbow Method\" help choose the optimal number of clusters K?",
                        "dialogText": "Chittu graphs inertia across K=1 to K=10:",
                        "codeSnippet": "Elbow curve elbow inflection",
                        "options": [
                            "It plots inertia vs K to find the \"elbow\" point where adding more clusters yields diminishing returns",
                            "It measures accuracy",
                            "It picks highest K",
                            "It picks lowest K"
                        ],
                        "correctAnswer": "It plots inertia vs K to find the \"elbow\" point where adding more clusters yields diminishing returns",
                        "explanation": "The elbow point reveals the optimal balance of compact clusters without overfitting."
                    },
                    {
                        "id": "ai-u8-8",
                        "title": "Predicting Cluster for New Point",
                        "type": "fill_blank",
                        "prompt": "Assign a newly arrived customer to nearest existing centroid cluster:",
                        "dialogText": "Classify new shopper:",
                        "codeSnippet": "assigned_cluster = kmeans._____(new_customer_features);",
                        "options": [
                            "predict",
                            "transform",
                            "find",
                            "get_cluster"
                        ],
                        "correctAnswer": "predict",
                        "explanation": ".predict(X_new) assigns new points to the closest cluster centroid."
                    },
                    {
                        "id": "ai-u8-9",
                        "title": "Scaling Sensitivity in K-Means",
                        "type": "choice",
                        "prompt": "Why is feature scaling with StandardScaler CRITICAL before running K-Means?",
                        "dialogText": "Dr. Jhatka explains Euclidean distance calculations:",
                        "codeSnippet": "Distance = sqrt(dx^2 + dy^2)",
                        "options": [
                            "Because K-Means uses Euclidean distance, features with large numbers will completely dominate distance math",
                            "K-Means crashes without it",
                            "It makes K negative",
                            "It is optional"
                        ],
                        "correctAnswer": "Because K-Means uses Euclidean distance, features with large numbers will completely dominate distance math",
                        "explanation": "Distance-based clustering is distorted if features have unequal measurement scales."
                    },
                    {
                        "id": "ai-u8-10",
                        "title": "Silhouette Score Validation",
                        "type": "choice",
                        "prompt": "What does a Silhouette Score close to +1.0 indicate about clustering quality?",
                        "dialogText": "Chittu checks cluster separation:",
                        "codeSnippet": "Silhouette score -> +1.0",
                        "options": [
                            "Clusters are dense and well-separated from neighboring clusters",
                            "Overlapping messy clusters",
                            "Model failed",
                            "Zero clusters found"
                        ],
                        "correctAnswer": "Clusters are dense and well-separated from neighboring clusters",
                        "explanation": "Silhouette score measures cohesion within cluster versus separation from others."
                    }
                ]
            },
            {
                "unitNumber": 9,
                "isPaid": true,
                "title": "Unit 9: Deep Learning & Artificial Neural Networks",
                "desc": "Master artificial neurons, weights, bias, activation functions (ReLU, Sigmoid), and forward/backprop!",
                "guide": "<h4>Unit 9: Neural Networks</h4><p>Artificial Neural Networks mimic biological neurons: <code>output = activation(sum(weights * inputs) + bias)</code>.</p>",
                "lessons": [
                    {
                        "id": "ai-u9-1",
                        "title": "Artificial Neuron Math",
                        "type": "choice",
                        "prompt": "What mathematical computation occurs inside a single artificial neuron/perceptron?",
                        "dialogText": "Dr. Jhatka explains artificial brain cell mechanics:",
                        "codeSnippet": "z = w1*x1 + w2*x2 + ... + b; a = f(z)",
                        "options": [
                            "Weighted sum of inputs plus bias, passed through an activation function",
                            "Multiplies all numbers",
                            "Sorts input array",
                            "Generates random values"
                        ],
                        "correctAnswer": "Weighted sum of inputs plus bias, passed through an activation function",
                        "explanation": "Neurons compute dot product of weights and inputs, add bias, and apply non-linear activation."
                    },
                    {
                        "id": "ai-u9-2",
                        "title": "Why Non-Linear Activations Matter",
                        "type": "choice",
                        "prompt": "Why are non-linear activation functions (like ReLU) required in multi-layer deep neural networks?",
                        "dialogText": "Chittu explains non-linear representation capacity:",
                        "codeSnippet": "Stacking linear layers = single linear layer!",
                        "options": [
                            "Without non-linearity, stacking 100 layers collapses mathematically into a single basic linear model",
                            "To slow down GPU",
                            "To convert to binary only",
                            "To delete negative numbers"
                        ],
                        "correctAnswer": "Without non-linearity, stacking 100 layers collapses mathematically into a single basic linear model",
                        "explanation": "Non-linear activations allow deep networks to approximate arbitrarily complex non-linear functions."
                    },
                    {
                        "id": "ai-u9-3",
                        "title": "ReLU Activation Function",
                        "type": "choice",
                        "prompt": "What is the formula and output of the ReLU (Rectified Linear Unit) activation function?",
                        "dialogText": "Dr. Jhatka diagrams standard modern hidden layer activation:",
                        "codeSnippet": "f(x) = max(0, x)",
                        "options": [
                            "f(x) = max(0, x) (returns 0 for negative inputs, and x for positive inputs)",
                            "f(x) = x^2",
                            "f(x) = 1 / x",
                            "f(x) = sin(x)"
                        ],
                        "correctAnswer": "f(x) = max(0, x) (returns 0 for negative inputs, and x for positive inputs)",
                        "explanation": "ReLU outputs 0 for negative inputs and identity for positive inputs, solving vanishing gradients."
                    },
                    {
                        "id": "ai-u9-4",
                        "title": "Neural Network Layers Hierarchy",
                        "type": "arrange",
                        "prompt": "Assemble the 3 standard structural layer types of an Artificial Neural Network in order:",
                        "dialogText": "Information flow through deep network:",
                        "codeSnippet": null,
                        "blocks": [
                            "Input Layer",
                            "-> Hidden Layers",
                            "-> Output Layer",
                            "Reverse Layer",
                            "Kernel"
                        ],
                        "correctOrder": [
                            "Input Layer",
                            "-> Hidden Layers",
                            "-> Output Layer"
                        ],
                        "explanation": "Information passes from Input Layer through intermediate Hidden Layers to the Output Layer."
                    },
                    {
                        "id": "ai-u9-5",
                        "title": "Forward Propagation",
                        "type": "choice",
                        "prompt": "What occurs during \"Forward Propagation\" in a neural network?",
                        "dialogText": "Bittu traces data flowing forward:",
                        "codeSnippet": "Inputs -> Hidden -> Output -> Loss",
                        "options": [
                            "Inputs pass forward through layers calculating activations until producing final predictions and loss",
                            "Weights are updated",
                            "Data is shuffled",
                            "Network is deleted"
                        ],
                        "correctAnswer": "Inputs pass forward through layers calculating activations until producing final predictions and loss",
                        "explanation": "Forward pass transforms raw inputs into output predictions through matrix multiplications."
                    },
                    {
                        "id": "ai-u9-6",
                        "title": "Backpropagation with Gradient Descent",
                        "type": "choice",
                        "prompt": "What occurs during \"Backpropagation\" in deep learning?",
                        "dialogText": "Dr. Jhatka tunes millions of synaptic weights:",
                        "codeSnippet": "Chain Rule Gradient Descent",
                        "options": [
                            "Calculates gradients of loss with respect to all weights using calculus chain rule to update weights",
                            "Predictions are printed",
                            "Images are scaled",
                            "Neurons are deleted"
                        ],
                        "correctAnswer": "Calculates gradients of loss with respect to all weights using calculus chain rule to update weights",
                        "explanation": "Backprop propagates error gradients backwards to adjust synaptic weights via gradient descent."
                    },
                    {
                        "id": "ai-u9-7",
                        "title": "Learning Rate Parameter",
                        "type": "choice",
                        "prompt": "What happens if the gradient descent learning rate (alpha) is set too high?",
                        "dialogText": "Chittu warns of optimization instability:",
                        "codeSnippet": "High learning rate overshoot",
                        "options": [
                            "Gradient descent oscillates wildly and diverges, failing to converge to minimum loss",
                            "Model learns instantly in 1 second",
                            "Weights freeze at 0",
                            "Accuracy reaches 100%"
                        ],
                        "correctAnswer": "Gradient descent oscillates wildly and diverges, failing to converge to minimum loss",
                        "explanation": "An overly aggressive learning rate overshoots the minimum and destabilizes training."
                    },
                    {
                        "id": "ai-u9-8",
                        "title": "Epoch vs Batch Size",
                        "type": "choice",
                        "prompt": "What is the difference between an Epoch and a Batch in neural network training?",
                        "dialogText": "Chittu explains training terminology:",
                        "codeSnippet": "Epochs vs Batches",
                        "options": [
                            "An Epoch is one full pass through the entire dataset; a Batch is a small chunk processed per step",
                            "They are exact synonyms",
                            "Batch is total epochs * 10",
                            "Epoch is for images only"
                        ],
                        "correctAnswer": "An Epoch is one full pass through the entire dataset; a Batch is a small chunk processed per step",
                        "explanation": "Epoch represents full dataset iteration; batch is the mini-group processed before weight update."
                    },
                    {
                        "id": "ai-u9-9",
                        "title": "Softmax for Multi-Class Output",
                        "type": "fill_blank",
                        "prompt": "Which output activation function converts raw logits into normalized probabilities summing to 1.0?",
                        "dialogText": "Predict probability across 10 snack classes:",
                        "codeSnippet": "output_probabilities = _____(logits);",
                        "options": [
                            "softmax",
                            "sigmoid",
                            "relu",
                            "tanh"
                        ],
                        "correctAnswer": "softmax",
                        "explanation": "Softmax normalizes vector of scores into probability distribution summing to 1.0."
                    },
                    {
                        "id": "ai-u9-10",
                        "title": "MLPClassifier in Scikit-Learn",
                        "type": "arrange",
                        "prompt": "Assemble Scikit-Learn Multi-Layer Perceptron neural network with two hidden layers of (64, 32):",
                        "dialogText": "Train first neural network:",
                        "codeSnippet": null,
                        "blocks": [
                            "from sklearn.neural_network import MLPClassifier;",
                            "mlp = MLPClassifier(",
                            "hidden_layer_sizes=(64, 32), max_iter=500",
                            ");",
                            "mlp.fit(X_train, y_train);"
                        ],
                        "correctOrder": [
                            "from sklearn.neural_network import MLPClassifier;",
                            "mlp = MLPClassifier(",
                            "hidden_layer_sizes=(64, 32), max_iter=500",
                            ");"
                        ],
                        "explanation": "MLPClassifier trains multi-layer feedforward neural networks directly in scikit-learn."
                    }
                ]
            },
            {
                "unitNumber": 10,
                "isPaid": true,
                "title": "Unit 10: Generative AI, LLMs & Prompt Engineering",
                "desc": "Master Transformer architecture, Large Language Models (LLMs), embeddings, and prompt engineering!",
                "guide": "<h4>Unit 10: GenAI & LLMs</h4><p>Master modern Generative AI, embeddings, vector search, and few-shot prompt engineering.</p>",
                "lessons": [
                    {
                        "id": "ai-u10-1",
                        "title": "Transformer Self-Attention",
                        "type": "choice",
                        "prompt": "What revolutionary breakthrough architecture introduced in 2017 powers modern LLMs like ChatGPT and Gemini?",
                        "dialogText": "Chittu reviews the famous paper \"Attention Is All You Need\":",
                        "codeSnippet": "Transformer Architecture",
                        "options": [
                            "Transformer architecture based on Multi-Head Self-Attention mechanisms",
                            "Recurrent Neural Networks (RNN)",
                            "Convolutional Neural Networks",
                            "Genetic algorithms"
                        ],
                        "correctAnswer": "Transformer architecture based on Multi-Head Self-Attention mechanisms",
                        "explanation": "The Transformer architecture with self-attention enables parallel processing of contextual relationships."
                    },
                    {
                        "id": "ai-u10-2",
                        "title": "Tokenization Concept",
                        "type": "choice",
                        "prompt": "What is \"Tokenization\" in Large Language Models?",
                        "dialogText": "Dr. Jhatka inspects how AI reads text:",
                        "codeSnippet": "Text to Token IDs",
                        "options": [
                            "Breaking human text down into discrete sub-word units/tokens represented by integer IDs",
                            "Translating to Morse code",
                            "Deleting spaces",
                            "Encrypting text"
                        ],
                        "correctAnswer": "Breaking human text down into discrete sub-word units/tokens represented by integer IDs",
                        "explanation": "LLMs process text by converting words and sub-words into numerical token IDs."
                    },
                    {
                        "id": "ai-u10-3",
                        "title": "Vector Embeddings Concept",
                        "type": "choice",
                        "prompt": "What is a \"Vector Embedding\" in modern Generative AI?",
                        "dialogText": "Chittu searches semantic meaning of chai and chai:",
                        "codeSnippet": "Embeddings in high-dimensional vector space",
                        "options": [
                            "A high-dimensional numerical vector capturing semantic meaning where similar concepts are close in distance",
                            "An image thumbnail",
                            "A database primary key",
                            "A spell checker"
                        ],
                        "correctAnswer": "A high-dimensional numerical vector capturing semantic meaning where similar concepts are close in distance",
                        "explanation": "Embeddings map text concepts into semantic vector space where cosine similarity measures meaning."
                    },
                    {
                        "id": "ai-u10-4",
                        "title": "Cosine Similarity",
                        "type": "choice",
                        "prompt": "What does Cosine Similarity measure between two semantic embedding vectors A and B?",
                        "dialogText": "Dr. Jhatka compares question vector and knowledge base vector:",
                        "codeSnippet": "cos(theta) = (A . B) / (||A|| * ||B||)",
                        "options": [
                            "The cosine of the angle between vectors: 1.0 means identical meaning, 0 means unrelated",
                            "The physical length of text",
                            "The speed of vector math",
                            "Number of words"
                        ],
                        "correctAnswer": "The cosine of the angle between vectors: 1.0 means identical meaning, 0 means unrelated",
                        "explanation": "Cosine similarity measures directional alignment of vectors independent of vector magnitude."
                    },
                    {
                        "id": "ai-u10-5",
                        "title": "Retrieval-Augmented Generation (RAG)",
                        "type": "choice",
                        "prompt": "What is Retrieval-Augmented Generation (RAG)?",
                        "dialogText": "Chittu connects Bittu knowledge base to an LLM:",
                        "codeSnippet": "RAG Architecture",
                        "options": [
                            "Retrieving relevant proprietary factual documents from a vector database and injecting them into LLM prompt context",
                            "Training a new LLM from scratch",
                            "Using web search only",
                            "Deleting old tokens"
                        ],
                        "correctAnswer": "Retrieving relevant proprietary factual documents from a vector database and injecting them into LLM prompt context",
                        "explanation": "RAG supplements LLMs with dynamic external knowledge without retraining model weights."
                    },
                    {
                        "id": "ai-u10-6",
                        "title": "Few-Shot Prompt Engineering",
                        "type": "choice",
                        "prompt": "What is \"Few-Shot Prompting\"?",
                        "dialogText": "Bittu teaches AI how to speak like Furfuri heroes by example:",
                        "codeSnippet": "System Prompt + 2-3 examples + User Query",
                        "options": [
                            "Providing a few input-output demonstration examples inside the prompt before asking the model to perform the task",
                            "Prompting with 1 letter only",
                            "Running 5 prompts at once",
                            "Restarting model"
                        ],
                        "correctAnswer": "Providing a few input-output demonstration examples inside the prompt before asking the model to perform the task",
                        "explanation": "Few-shot prompting conditions the LLM on concrete examples of desired style and format."
                    },
                    {
                        "id": "ai-u10-7",
                        "title": "Chain-of-Thought (CoT) Prompting",
                        "type": "fill_blank",
                        "prompt": "Which prompt phrase encourages LLMs to show intermediate step-by-step reasoning for complex math/logic?",
                        "dialogText": "Chittu improves logic accuracy:",
                        "codeSnippet": "\"Think _____ by step before answering.\"",
                        "options": [
                            "step",
                            "word",
                            "line",
                            "token"
                        ],
                        "correctAnswer": "step",
                        "explanation": "\"Think step by step\" prompts the model to break reasoning down sequentially, drastically boosting accuracy."
                    },
                    {
                        "id": "ai-u10-8",
                        "title": "Temperature Parameter in LLMs",
                        "type": "choice",
                        "prompt": "What does the Temperature parameter (e.g. 0.0 vs 0.9) control when generating text with an LLM?",
                        "dialogText": "Dr. Jhatka tunes AI creativity:",
                        "codeSnippet": "Temperature setting",
                        "options": [
                            "0.0 produces deterministic, focused, predictable text; higher values (0.8+) produce creative, diverse responses",
                            "It cools the GPU hardware",
                            "It sets sentence length",
                            "It controls spelling accuracy"
                        ],
                        "correctAnswer": "0.0 produces deterministic, focused, predictable text; higher values (0.8+) produce creative, diverse responses",
                        "explanation": "Temperature scales the softmax logit distribution controlling randomness and creativity."
                    },
                    {
                        "id": "ai-u10-9",
                        "title": "Hallucination in LLMs",
                        "type": "choice",
                        "prompt": "What is \"Hallucination\" in the context of Large Language Models?",
                        "dialogText": "Hawa Singh verifies AI police report facts:",
                        "codeSnippet": "AI Hallucination",
                        "options": [
                            "When an LLM generates plausible-sounding but factually incorrect or completely fabricated statements with high confidence",
                            "When model runs out of RAM",
                            "When model repeats words",
                            "When internet disconnects"
                        ],
                        "correctAnswer": "When an LLM generates plausible-sounding but factually incorrect or completely fabricated statements with high confidence",
                        "explanation": "Hallucinations occur when statistical next-token prediction fabricates non-existent facts."
                    },
                    {
                        "id": "ai-u10-10",
                        "title": "AI & Machine Learning Master Capstone",
                        "type": "choice",
                        "prompt": "Congratulations! What defines ethical, world-class AI Engineering in 2026 and beyond?",
                        "dialogText": "Complete AI & Machine Learning Master Certification with Bittu & Chittu:",
                        "codeSnippet": "Rigorous validation + Transparent ethics + Robust RAG engineering + User-centric intelligent solutions",
                        "options": [
                            "Rigorous validation + Transparent ethics + Robust RAG engineering + User-centric intelligent solutions",
                            "Trusting AI without testing",
                            "Copying random code",
                            "Using 1000 GPUs without reason"
                        ],
                        "correctAnswer": "Rigorous validation + Transparent ethics + Robust RAG engineering + User-centric intelligent solutions",
                        "explanation": "True AI mastery blends rigorous statistical modeling, ethical safety, vector retrieval, and prompt engineering to solve real human problems!"
                    }
                ]
            }
        ]
    },
    "javascript": {
        "id": "javascript",
        "name": "JavaScript",
        "icon": "<i data-lucide=\"code-2\" style=\"width: 18px; height: 18px; color: #eab308;\"></i>",
        "units": [
            {
                "unitNumber": 1,
                "isPaid": false,
                "title": "Unit 1: JavaScript Basics & Console Output",
                "desc": "Master console.log(), let, const, strings and numbers with Bittu & Chittu!",
                "guide": "<h4>Unit 1: JavaScript Basics</h4><p>Use <code>console.log()</code> to print output in JS. Declare variables with <code>let</code> (reassignable) and <code>const</code> (fixed).</p>",
                "lessons": [
                    {
                        "id": "js-u1-1",
                        "title": "Log to Console",
                        "type": "arrange",
                        "prompt": "Arrange code blocks to log \"Hello Turkpur\" in JavaScript:",
                        "dialogText": "Bittu says: Khaali pet dimaag nahi chalta, let us write our first JavaScript command!",
                        "codeSnippet": null,
                        "blocks": [
                            "console.log(",
                            "\"Hello Turkpur\"",
                            ");",
                            "print",
                            "System.out"
                        ],
                        "correctOrder": [
                            "console.log(",
                            "\"Hello Turkpur\"",
                            ");"
                        ],
                        "explanation": "console.log() is used in JavaScript to print messages to the developer console."
                    },
                    {
                        "id": "js-u1-2",
                        "title": "Variable with let",
                        "type": "fill_blank",
                        "prompt": "Declare a variable named \"chai\" with value 10 using \"let\":",
                        "dialogText": "Chittu counts the chai prepared by Bittu:",
                        "codeSnippet": "_____ chai = 10;",
                        "options": [
                            "let",
                            "var",
                            "define",
                            "val"
                        ],
                        "correctAnswer": "let",
                        "explanation": "In modern JavaScript, \"let\" declares a block-scoped reassignable variable."
                    },
                    {
                        "id": "js-u1-3",
                        "title": "Constant with const",
                        "type": "choice",
                        "prompt": "Which keyword should be used for a value that should never be reassigned?",
                        "dialogText": "Dr. Jhatka warns that the speed of light must remain constant:",
                        "codeSnippet": "const SPEED_OF_LIGHT = 299792458;",
                        "options": [
                            "const",
                            "let",
                            "var",
                            "static"
                        ],
                        "correctAnswer": "const",
                        "explanation": "\"const\" creates an immutable variable identifier in JavaScript."
                    },
                    {
                        "id": "js-u1-4",
                        "title": "String Concatenation",
                        "type": "arrange",
                        "prompt": "Assemble code to join and print \"Bittu \" and \"Chittu\":",
                        "dialogText": "Join the names of the two heroes with the \"+\" operator:",
                        "codeSnippet": null,
                        "blocks": [
                            "console.log(",
                            "\"Bittu \" + \"Chittu\"",
                            ");",
                            "join",
                            "concat"
                        ],
                        "correctOrder": [
                            "console.log(",
                            "\"Bittu \" + \"Chittu\"",
                            ");"
                        ],
                        "explanation": "The + operator concatenates strings in JavaScript."
                    },
                    {
                        "id": "js-u1-5",
                        "title": "Template Literals",
                        "type": "fill_blank",
                        "prompt": "Complete the template literal to insert the hero variable:",
                        "dialogText": "Chittu prints a dynamic status message using backticks:",
                        "codeSnippet": "let hero = \"Bittu\";\nconsole.log(`Hero is: ${_____}`);",
                        "options": [
                            "hero",
                            "$hero",
                            "var hero",
                            "{hero}"
                        ],
                        "correctAnswer": "hero",
                        "explanation": "Template literals use ${variable} inside backticks (`) to interpolate expressions."
                    },
                    {
                        "id": "js-u1-6",
                        "title": "Checking Data Type",
                        "type": "choice",
                        "prompt": "Which operator returns the data type of a value in JavaScript?",
                        "dialogText": "Hawa Singh inspects the evidence type in his computer:",
                        "codeSnippet": "typeof \"chai\"",
                        "options": [
                            "typeof",
                            "typeOf",
                            "instance",
                            "checkType"
                        ],
                        "correctAnswer": "typeof",
                        "explanation": "The \"typeof\" operator in JavaScript returns a string indicating the type of the operand."
                    },
                    {
                        "id": "js-u1-7",
                        "title": "Number Arithmetic",
                        "type": "fill_blank",
                        "prompt": "Calculate total price of 5 chai at 15 rupees each:",
                        "dialogText": "Bittu calculates his snack bill:",
                        "codeSnippet": "let total = 5 _____ 15;",
                        "options": [
                            "*",
                            "x",
                            "^",
                            "times"
                        ],
                        "correctAnswer": "*",
                        "explanation": "The multiplication operator in JavaScript is the asterisk (*)."
                    },
                    {
                        "id": "js-u1-8",
                        "title": "Single-Line Comments",
                        "type": "choice",
                        "prompt": "Which symbol starts a single-line comment in JavaScript?",
                        "dialogText": "Ghasitaram adds a note that JavaScript will skip:",
                        "codeSnippet": "// Remember to add salt to chai",
                        "options": [
                            "//",
                            "#",
                            "<!--",
                            "/*"
                        ],
                        "correctAnswer": "//",
                        "explanation": "JavaScript uses // for single-line comments."
                    },
                    {
                        "id": "js-u1-9",
                        "title": "Multi-Line Comments",
                        "type": "arrange",
                        "prompt": "Assemble a multi-line comment block in JS:",
                        "dialogText": "Chittu documents the algorithm over multiple lines:",
                        "codeSnippet": null,
                        "blocks": [
                            "/*",
                            "Secret chai Formula",
                            "*/",
                            "#",
                            "//"
                        ],
                        "correctOrder": [
                            "/*",
                            "Secret chai Formula",
                            "*/"
                        ],
                        "explanation": "Multi-line comments in JS start with /* and end with */."
                    },
                    {
                        "id": "js-u1-10",
                        "title": "Unit 1 Capstone Challenge",
                        "type": "fill_blank",
                        "prompt": "Complete the script to declare count and print it:",
                        "dialogText": "Celebrate passing Unit 1 by completing the code:",
                        "codeSnippet": "const count = 50;\nconsole._____(count);",
                        "options": [
                            "log",
                            "print",
                            "write",
                            "display"
                        ],
                        "correctAnswer": "log",
                        "explanation": "console.log() prints the final variable output."
                    }
                ]
            },
            {
                "unitNumber": 2,
                "isPaid": true,
                "title": "Unit 2: Data Types & Operators",
                "desc": "Master Booleans, Null, Undefined, Strict Equality (===) and Logical Operators!",
                "guide": "<h4>Unit 2: Data Types & Operators</h4><p>Always use <code>===</code> for strict equality checking without type coercion.</p>",
                "lessons": [
                    {
                        "id": "js-u2-1",
                        "title": "Boolean Values",
                        "type": "choice",
                        "prompt": "Which of the following are valid primitive boolean values in JS?",
                        "dialogText": "Chittu checks if Bittu is currently hungry:",
                        "codeSnippet": "let isHungry = true;",
                        "options": [
                            "true and false",
                            "TRUE and FALSE",
                            "1 and 0 only",
                            "yes and no"
                        ],
                        "correctAnswer": "true and false",
                        "explanation": "Boolean primitives in JavaScript are lowercase \"true\" and \"false\"."
                    },
                    {
                        "id": "js-u2-2",
                        "title": "Strict Equality Operator",
                        "type": "choice",
                        "prompt": "Why is === preferred over == in JavaScript?",
                        "dialogText": "Dr. Jhatka explains safe equality comparison:",
                        "codeSnippet": "5 === \"5\" // returns false",
                        "options": [
                            "=== checks both value and type without coercion",
                            "== is faster",
                            "=== is for numbers only",
                            "== throws error"
                        ],
                        "correctAnswer": "=== checks both value and type without coercion",
                        "explanation": "The strict equality operator (===) prevents unexpected type coercion bugs."
                    },
                    {
                        "id": "js-u2-3",
                        "title": "Null vs Undefined",
                        "type": "choice",
                        "prompt": "What is the typeof null in JavaScript due to a historical legacy quirk?",
                        "dialogText": "Hawa Singh inspects an empty evidence locker:",
                        "codeSnippet": "let evidence = null;\nconsole.log(typeof evidence);",
                        "options": [
                            "\"object\"",
                            "\"null\"",
                            "\"undefined\"",
                            "\"number\""
                        ],
                        "correctAnswer": "\"object\"",
                        "explanation": "In JavaScript, typeof null returns \"object\", which is a famous legacy design quirk."
                    },
                    {
                        "id": "js-u2-4",
                        "title": "Undefined Variable",
                        "type": "fill_blank",
                        "prompt": "What is the initial value of a let variable declared without assignment?",
                        "dialogText": "Ghasitaram forgot to assign a value:",
                        "codeSnippet": "let myVar;\nconsole.log(myVar); // prints _____",
                        "options": [
                            "undefined",
                            "null",
                            "0",
                            "NaN"
                        ],
                        "correctAnswer": "undefined",
                        "explanation": "Variables declared with let or var without initialization hold \"undefined\"."
                    },
                    {
                        "id": "js-u2-5",
                        "title": "Logical AND Operator",
                        "type": "arrange",
                        "prompt": "Assemble the logical condition where both hungry and haschai are true:",
                        "dialogText": "Bittu will eat only if both conditions are met:",
                        "codeSnippet": null,
                        "blocks": [
                            "if (isHungry",
                            "&&",
                            "haschai) {",
                            "||",
                            "and"
                        ],
                        "correctOrder": [
                            "if (isHungry",
                            "&&",
                            "haschai) {"
                        ],
                        "explanation": "Logical AND (&&) returns true only when both expressions are truthy."
                    },
                    {
                        "id": "js-u2-6",
                        "title": "Logical OR Operator",
                        "type": "fill_blank",
                        "prompt": "Complete the check if Bittu has chai OR jalebi:",
                        "dialogText": "Bittu wants at least one sweet snack:",
                        "codeSnippet": "let canEat = haschai _____ hasJalebi;",
                        "options": [
                            "||",
                            "&&",
                            "or",
                            "|"
                        ],
                        "correctAnswer": "||",
                        "explanation": "The logical OR operator in JavaScript is \"||\"."
                    },
                    {
                        "id": "js-u2-7",
                        "title": "Logical NOT Operator",
                        "type": "choice",
                        "prompt": "What does !true evaluate to in JavaScript?",
                        "dialogText": "Hawa Singh turns the siren off:",
                        "codeSnippet": "!true",
                        "options": [
                            "false",
                            "true",
                            "null",
                            "undefined"
                        ],
                        "correctAnswer": "false",
                        "explanation": "The logical NOT (!) operator inverts truthiness."
                    },
                    {
                        "id": "js-u2-8",
                        "title": "Modulus Operator",
                        "type": "fill_blank",
                        "prompt": "Find the remainder when 17 chai are divided among 5 people:",
                        "dialogText": "Chittu calculates the leftover chai:",
                        "codeSnippet": "let remainder = 17 _____ 5;",
                        "options": [
                            "%",
                            "/",
                            "mod",
                            "rem"
                        ],
                        "correctAnswer": "%",
                        "explanation": "The modulus operator (%) returns the division remainder (2 in this case)."
                    },
                    {
                        "id": "js-u2-9",
                        "title": "Exponentiation Operator",
                        "type": "choice",
                        "prompt": "How do you calculate 2 to the power of 4 in modern JavaScript?",
                        "dialogText": "Dr. Jhatka calculates rocket fuel acceleration:",
                        "codeSnippet": "2 ** 4",
                        "options": [
                            "2 ** 4",
                            "2 ^ 4",
                            "2 ^^ 4",
                            "power(2, 4)"
                        ],
                        "correctAnswer": "2 ** 4",
                        "explanation": "** is the exponentiation operator introduced in ES2016."
                    },
                    {
                        "id": "js-u2-10",
                        "title": "Compound Assignment",
                        "type": "fill_blank",
                        "prompt": "Add 5 to current score using shorthand operator:",
                        "dialogText": "Bittu earns 5 bonus chai points:",
                        "codeSnippet": "score _____ 5;",
                        "options": [
                            "+=",
                            "=+",
                            "++",
                            "+"
                        ],
                        "correctAnswer": "+=",
                        "explanation": "score += 5 is shorthand for score = score + 5."
                    }
                ]
            },
            {
                "unitNumber": 3,
                "isPaid": true,
                "title": "Unit 3: Conditionals & Decision Making",
                "desc": "Master if-else statements, ternary operators, and switch-case branching!",
                "guide": "<h4>Unit 3: Conditionals</h4><p>Use <code>if</code>, <code>else if</code>, and <code>else</code> to execute different code branches.</p>",
                "lessons": [
                    {
                        "id": "js-u3-1",
                        "title": "Basic if Statement",
                        "type": "arrange",
                        "prompt": "Assemble an if statement checking if chai > 0:",
                        "dialogText": "Bittu checks if there are snacks in the shop:",
                        "codeSnippet": null,
                        "blocks": [
                            "if (chai > 0)",
                            "{",
                            "eatchai();",
                            "}",
                            "then"
                        ],
                        "correctOrder": [
                            "if (chai > 0)",
                            "{",
                            "eatchai();",
                            "}"
                        ],
                        "explanation": "Conditionals in JS require parentheses around condition and curly braces for block."
                    },
                    {
                        "id": "js-u3-2",
                        "title": "if-else Branching",
                        "type": "fill_blank",
                        "prompt": "Complete the else block for when tank is empty:",
                        "dialogText": "Dr. Jhatka checks the gadget battery:",
                        "codeSnippet": "if (battery > 20) { run(); } _____ { recharge(); }",
                        "options": [
                            "else",
                            "otherwise",
                            "then",
                            "default"
                        ],
                        "correctAnswer": "else",
                        "explanation": "The else keyword executes when the if condition evaluates to false."
                    },
                    {
                        "id": "js-u3-3",
                        "title": "else if Ladder",
                        "type": "choice",
                        "prompt": "Which keyword handles an additional condition check in JS?",
                        "dialogText": "Chittu checks exam marks range:",
                        "codeSnippet": "if (score > 90) {} ... {}",
                        "options": [
                            "else if",
                            "elif",
                            "elseif",
                            "otherwise"
                        ],
                        "correctAnswer": "else if",
                        "explanation": "JavaScript uses \"else if\" with a space."
                    },
                    {
                        "id": "js-u3-4",
                        "title": "Ternary Operator",
                        "type": "fill_blank",
                        "prompt": "Complete the ternary expression to check if age is >= 18:",
                        "dialogText": "Hawa Singh checks driving license eligibility:",
                        "codeSnippet": "let status = (age >= 18) _____ \"Adult\" : \"Minor\";",
                        "options": [
                            "?",
                            ":",
                            "if",
                            "then"
                        ],
                        "correctAnswer": "?",
                        "explanation": "The ternary operator syntax is: condition ? valIfTrue : valIfFalse."
                    },
                    {
                        "id": "js-u3-5",
                        "title": "Switch Statement Syntax",
                        "type": "arrange",
                        "prompt": "Assemble a switch statement header on variable \"day\":",
                        "dialogText": "Chittu determines the daily menu based on day:",
                        "codeSnippet": null,
                        "blocks": [
                            "switch (day) {",
                            "case \"Monday\":",
                            "eatSpecial();",
                            "break;",
                            "}"
                        ],
                        "correctOrder": [
                            "switch (day) {",
                            "case \"Monday\":",
                            "eatSpecial();",
                            "break;",
                            "}"
                        ],
                        "explanation": "switch evaluates an expression matching it against case clauses."
                    },
                    {
                        "id": "js-u3-6",
                        "title": "Switch Break Keyword",
                        "type": "choice",
                        "prompt": "What happens if you omit the \"break\" statement in a switch case?",
                        "dialogText": "Ghasitaram warns about fall-through bugs:",
                        "codeSnippet": "case \"A\": doSomething(); // missing break!",
                        "options": [
                            "Execution falls through to the next case clause",
                            "A syntax error occurs",
                            "The program crashes",
                            "The loop exits"
                        ],
                        "correctAnswer": "Execution falls through to the next case clause",
                        "explanation": "Omitting break causes execution to continue into subsequent cases (fall-through)."
                    },
                    {
                        "id": "js-u3-7",
                        "title": "Switch Default Case",
                        "type": "fill_blank",
                        "prompt": "Which keyword executes in switch when no cases match?",
                        "dialogText": "Hawa Singh handles unknown cases:",
                        "codeSnippet": "switch(code) { default: alert(\"Unknown\"); }",
                        "options": [
                            "default",
                            "else",
                            "fallback",
                            "otherwise"
                        ],
                        "correctAnswer": "default",
                        "explanation": "The default clause in switch handles all unhandled values."
                    },
                    {
                        "id": "js-u3-8",
                        "title": "Truthy and Falsy",
                        "type": "choice",
                        "prompt": "Which of the following values is FALSY in JavaScript?",
                        "dialogText": "Dr. Jhatka tests truthiness conditions:",
                        "codeSnippet": "Boolean(0)",
                        "options": [
                            "0",
                            "\"0\"",
                            "[]",
                            "{}"
                        ],
                        "correctAnswer": "0",
                        "explanation": "0, false, \"\", null, undefined, and NaN are the 6 standard falsy values in JS."
                    },
                    {
                        "id": "js-u3-9",
                        "title": "Nullish Coalescing (??)",
                        "type": "fill_blank",
                        "prompt": "Provide a fallback \"Bittu\" only if userName is null or undefined:",
                        "dialogText": "Set default hero profile:",
                        "codeSnippet": "let hero = userName _____ \"Bittu\";",
                        "options": [
                            "??",
                            "||",
                            "&&",
                            "?:"
                        ],
                        "correctAnswer": "??",
                        "explanation": "The nullish coalescing operator (??) only falls back for null or undefined."
                    },
                    {
                        "id": "js-u3-10",
                        "title": "Complex Condition",
                        "type": "choice",
                        "prompt": "What will this print: if (true && !false) { console.log(\"Success\"); }",
                        "dialogText": "Chittu validates security logic:",
                        "codeSnippet": "if (true && !false)",
                        "options": [
                            "Success",
                            "Nothing",
                            "false",
                            "Error"
                        ],
                        "correctAnswer": "Success",
                        "explanation": "true && true evaluates to true, so \"Success\" is printed."
                    }
                ]
            },
            {
                "unitNumber": 4,
                "isPaid": true,
                "title": "Unit 4: Loops & Repetition",
                "desc": "Master for loops, while loops, for...of arrays, and break/continue control!",
                "guide": "<h4>Unit 4: Loops</h4><p>Loops repeat code until a termination condition is satisfied.</p>",
                "lessons": [
                    {
                        "id": "js-u4-1",
                        "title": "Classic for Loop",
                        "type": "arrange",
                        "prompt": "Assemble a standard for loop iterating from i = 0 to i < 5:",
                        "dialogText": "Bittu does 5 chai repetitions in the gym:",
                        "codeSnippet": null,
                        "blocks": [
                            "for (let i = 0;",
                            "i < 5;",
                            "i++) {",
                            "console.log(i);",
                            "}"
                        ],
                        "correctOrder": [
                            "for (let i = 0;",
                            "i < 5;",
                            "i++) {",
                            "console.log(i);",
                            "}"
                        ],
                        "explanation": "for (init; condition; update) is the standard loop syntax."
                    },
                    {
                        "id": "js-u4-2",
                        "title": "While Loop Syntax",
                        "type": "fill_blank",
                        "prompt": "Complete the while loop to run while chai > 0:",
                        "dialogText": "Bittu keeps eating while snacks remain:",
                        "codeSnippet": "_____ (chai > 0) {\n  eat();\n  chai--;\n}",
                        "options": [
                            "while",
                            "until",
                            "loop",
                            "for"
                        ],
                        "correctAnswer": "while",
                        "explanation": "while (condition) executes code while the condition evaluates to true."
                    },
                    {
                        "id": "js-u4-3",
                        "title": "Do-While Loop",
                        "type": "choice",
                        "prompt": "What is guaranteed about a do...while loop?",
                        "dialogText": "Dr. Jhatka tests a prototype machine:",
                        "codeSnippet": "do { test(); } while (false);",
                        "options": [
                            "It always executes at least once",
                            "It never runs if false",
                            "It runs infinitely",
                            "It only works with numbers"
                        ],
                        "correctAnswer": "It always executes at least once",
                        "explanation": "do...while checks condition at the end, guaranteeing at least one execution."
                    },
                    {
                        "id": "js-u4-4",
                        "title": "Loop Break Statement",
                        "type": "fill_blank",
                        "prompt": "Stop the loop immediately when target thief John is found:",
                        "dialogText": "Hawa Singh stops patrolling upon spotting John:",
                        "codeSnippet": "if (suspect === \"John\") {\n  _____;\n}",
                        "options": [
                            "break",
                            "stop",
                            "exit",
                            "return"
                        ],
                        "correctAnswer": "break",
                        "explanation": "break terminates the loop immediately."
                    },
                    {
                        "id": "js-u4-5",
                        "title": "Loop Continue Statement",
                        "type": "choice",
                        "prompt": "What does the \"continue\" statement do inside a loop?",
                        "dialogText": "Chittu skips burnt chai in production:",
                        "codeSnippet": "if (isBurnt) continue;",
                        "options": [
                            "Skips current iteration and moves to next",
                            "Stops the loop completely",
                            "Restarts the loop from 0",
                            "Throws an error"
                        ],
                        "correctAnswer": "Skips current iteration and moves to next",
                        "explanation": "continue skips the rest of the current iteration and jumps to the next step."
                    },
                    {
                        "id": "js-u4-6",
                        "title": "for...of Array Loop",
                        "type": "arrange",
                        "prompt": "Assemble a for...of loop to iterate through snacks array:",
                        "dialogText": "Bittu reviews his menu items:",
                        "codeSnippet": null,
                        "blocks": [
                            "for (const snack",
                            "of",
                            "snacks) {",
                            "console.log(snack);",
                            "}"
                        ],
                        "correctOrder": [
                            "for (const snack",
                            "of",
                            "snacks) {",
                            "console.log(snack);",
                            "}"
                        ],
                        "explanation": "for...of iterates directly over the values of iterable objects like arrays."
                    },
                    {
                        "id": "js-u4-7",
                        "title": "Infinite Loop Danger",
                        "type": "choice",
                        "prompt": "What bug causes an infinite loop in a while statement?",
                        "dialogText": "Dr. Jhatka warns the coding apprentice:",
                        "codeSnippet": "let i = 0; while (i < 10) { console.log(i); }",
                        "options": [
                            "Forgetting to increment the loop counter i",
                            "Using let instead of const",
                            "Printing to console",
                            "Using curly braces"
                        ],
                        "correctAnswer": "Forgetting to increment the loop counter i",
                        "explanation": "If the condition never becomes false, the loop never terminates."
                    },
                    {
                        "id": "js-u4-8",
                        "title": "Nested Loop Matrix",
                        "type": "fill_blank",
                        "prompt": "Complete outer loop for row index r from 0 to 3:",
                        "dialogText": "Chittu prints a grid of Turkpur:",
                        "codeSnippet": "for (let r = 0; r < 3; r_____) {\n  for (let c = 0; c < 3; c++) {}\n}",
                        "options": [
                            "++",
                            "+= 1",
                            "+ 1",
                            "next"
                        ],
                        "correctAnswer": "++",
                        "explanation": "r++ increments the row counter."
                    },
                    {
                        "id": "js-u4-9",
                        "title": "Looping Backwards",
                        "type": "choice",
                        "prompt": "How do you loop from 10 down to 1 in JavaScript?",
                        "dialogText": "Countdown to Dr. Jhatka rocket launch:",
                        "codeSnippet": "for (let i = 10; i >= 1; i--)",
                        "options": [
                            "for (let i = 10; i >= 1; i--)",
                            "for (let i = 1; i <= 10; i--)",
                            "for (let i = 10; i < 1; i++)",
                            "loop(10 to 1)"
                        ],
                        "correctAnswer": "for (let i = 10; i >= 1; i--)",
                        "explanation": "Decreasing loop counter with i-- counts downward."
                    },
                    {
                        "id": "js-u4-10",
                        "title": "Accumulator Pattern",
                        "type": "fill_blank",
                        "prompt": "Calculate sum of numbers 1 through 5:",
                        "dialogText": "Chittu tallies total savings:",
                        "codeSnippet": "let sum = 0;\nfor (let i = 1; i <= 5; i++) {\n  sum _____ i;\n}",
                        "options": [
                            "+=",
                            "=",
                            "-=",
                            "*="
                        ],
                        "correctAnswer": "+=",
                        "explanation": "sum += i adds current number into the accumulator variable."
                    }
                ]
            },
            {
                "unitNumber": 5,
                "isPaid": true,
                "title": "Unit 5: Functions & Arrow Syntax",
                "desc": "Master function declarations, return statements, arrow functions, and default parameters!",
                "guide": "<h4>Unit 5: Functions</h4><p>Functions bundle reusable logic blocks. Arrow functions provide concise syntax: <code>(a, b) => a + b</code>.</p>",
                "lessons": [
                    {
                        "id": "js-u5-1",
                        "title": "Function Declaration",
                        "type": "arrange",
                        "prompt": "Assemble a function to greet Bittu:",
                        "dialogText": "Create a reusable greeting routine:",
                        "codeSnippet": null,
                        "blocks": [
                            "function greet(name) {",
                            "return \"Hello \" + name;",
                            "}",
                            "call greet;",
                            "def"
                        ],
                        "correctOrder": [
                            "function greet(name) {",
                            "return \"Hello \" + name;",
                            "}"
                        ],
                        "explanation": "function keyword defines named functions in JavaScript."
                    },
                    {
                        "id": "js-u5-2",
                        "title": "Return Statement",
                        "type": "fill_blank",
                        "prompt": "Return the double of chai count from function:",
                        "dialogText": "Dr. Jhatka chai duplicator invention:",
                        "codeSnippet": "function doublechai(n) {\n  _____ n * 2;\n}",
                        "options": [
                            "return",
                            "output",
                            "send",
                            "result"
                        ],
                        "correctAnswer": "return",
                        "explanation": "return specifies the value a function sends back to caller."
                    },
                    {
                        "id": "js-u5-3",
                        "title": "Calling a Function",
                        "type": "choice",
                        "prompt": "How do you invoke a function named \"soundSiren\"?",
                        "dialogText": "Hawa Singh triggers alert:",
                        "codeSnippet": "soundSiren()",
                        "options": [
                            "soundSiren()",
                            "call soundSiren",
                            "invoke soundSiren",
                            "soundSiren[]"
                        ],
                        "correctAnswer": "soundSiren()",
                        "explanation": "Parentheses () invoke a function in JavaScript."
                    },
                    {
                        "id": "js-u5-4",
                        "title": "Arrow Function Syntax",
                        "type": "arrange",
                        "prompt": "Assemble an arrow function that adds two numbers:",
                        "dialogText": "Chittu calculates quick mental addition:",
                        "codeSnippet": null,
                        "blocks": [
                            "const add =",
                            "(a, b) =>",
                            "a + b;",
                            "function",
                            "return"
                        ],
                        "correctOrder": [
                            "const add =",
                            "(a, b) =>",
                            "a + b;"
                        ],
                        "explanation": "Arrow functions (params) => expression offer implicit return for single expressions."
                    },
                    {
                        "id": "js-u5-5",
                        "title": "Default Parameters",
                        "type": "fill_blank",
                        "prompt": "Set default value for chaiCount to 1 if not passed:",
                        "dialogText": "Bittu order default setup:",
                        "codeSnippet": "function orderSnack(item, count = _____) {\n  return `${count} ${item}`;\n}",
                        "options": [
                            "1",
                            "0",
                            "null",
                            "undefined"
                        ],
                        "correctAnswer": "1",
                        "explanation": "Default parameter values apply when arguments are omitted or undefined."
                    },
                    {
                        "id": "js-u5-6",
                        "title": "Multiple Arguments",
                        "type": "choice",
                        "prompt": "If function multiply(a, b) is called with multiply(4, 5), what is returned?",
                        "dialogText": "Chittu calculates area of rectangle:",
                        "codeSnippet": "function multiply(a, b) { return a * b; }",
                        "options": [
                            "20",
                            "45",
                            "9",
                            "undefined"
                        ],
                        "correctAnswer": "20",
                        "explanation": "Arguments map positionally to parameters (4 * 5 = 20)."
                    },
                    {
                        "id": "js-u5-7",
                        "title": "Scope & Block Variables",
                        "type": "choice",
                        "prompt": "Can a variable declared with \"let\" inside a function be accessed outside it?",
                        "dialogText": "Hawa Singh secures private vault variables:",
                        "codeSnippet": "function vault() { let secret = 123; }",
                        "options": [
                            "No, it is scoped to the function block",
                            "Yes, it is automatically global",
                            "Only if declared with const",
                            "Yes if exported"
                        ],
                        "correctAnswer": "No, it is scoped to the function block",
                        "explanation": "Variables declared with let or const inside a function are local to that function."
                    },
                    {
                        "id": "js-u5-8",
                        "title": "Anonymous Functions",
                        "type": "fill_blank",
                        "prompt": "Pass an anonymous function to setTimeout to delay 1000ms:",
                        "dialogText": "Dr. Jhatka sets a timer for chai frying:",
                        "codeSnippet": "setTimeout(_____() {\n  alert(\"Ready!\");\n}, 1000);",
                        "options": [
                            "function",
                            "def",
                            "void",
                            "run"
                        ],
                        "correctAnswer": "function",
                        "explanation": "Functions without names can be passed as inline callbacks."
                    },
                    {
                        "id": "js-u5-9",
                        "title": "Arrow Function One-Liner",
                        "type": "choice",
                        "prompt": "Which arrow function correctly squares a number x?",
                        "dialogText": "Chittu squares calculations:",
                        "codeSnippet": "const square = x => x * x;",
                        "options": [
                            "const square = x => x * x;",
                            "const square = (x) -> x * x;",
                            "const square = x ==> x * x;",
                            "const square = (x) { x * x }"
                        ],
                        "correctAnswer": "const square = x => x * x;",
                        "explanation": "A single parameter does not even require parentheses."
                    },
                    {
                        "id": "js-u5-10",
                        "title": "Function Expression",
                        "type": "fill_blank",
                        "prompt": "Assign a function expression to variable eat:",
                        "dialogText": "Bittu assigns snack action:",
                        "codeSnippet": "const eat = _____() {\n  return \"chai finished!\";\n};",
                        "options": [
                            "function",
                            "action",
                            "def",
                            "proc"
                        ],
                        "correctAnswer": "function",
                        "explanation": "Functions assigned to variables are called function expressions."
                    }
                ]
            },
            {
                "unitNumber": 6,
                "isPaid": true,
                "title": "Unit 6: Arrays & Array Transformation",
                "desc": "Master array creation, indexing, push/pop, map(), filter(), and reduce()!",
                "guide": "<h4>Unit 6: Arrays</h4><p>Arrays store ordered collections. Use <code>map()</code> to transform and <code>filter()</code> to select elements.</p>",
                "lessons": [
                    {
                        "id": "js-u6-1",
                        "title": "Array Declaration",
                        "type": "arrange",
                        "prompt": "Assemble an array containing 3 Turkpur snacks:",
                        "dialogText": "Bittu builds his shopping cart list:",
                        "codeSnippet": null,
                        "blocks": [
                            "const snacks =",
                            "[",
                            "\"chai\", \"Jalebi\", \"Kachori\"",
                            "];",
                            "{"
                        ],
                        "correctOrder": [
                            "const snacks =",
                            "[",
                            "\"chai\", \"Jalebi\", \"Kachori\"",
                            "];"
                        ],
                        "explanation": "Arrays in JavaScript are declared with square brackets []."
                    },
                    {
                        "id": "js-u6-2",
                        "title": "Array Zero Indexing",
                        "type": "choice",
                        "prompt": "Which index accesses the first item in array [\"Bittu\", \"Chittu\"]?",
                        "dialogText": "Chittu inspects index position:",
                        "codeSnippet": "heroes[0]",
                        "options": [
                            "0",
                            "1",
                            "-1",
                            "first"
                        ],
                        "correctAnswer": "0",
                        "explanation": "JavaScript arrays are zero-indexed; the first item is at index 0."
                    },
                    {
                        "id": "js-u6-3",
                        "title": "Array Push Method",
                        "type": "fill_blank",
                        "prompt": "Add \"Chai\" to the end of the snacks array:",
                        "dialogText": "Bittu orders a cup of tea:",
                        "codeSnippet": "snacks._____(\"Chai\");",
                        "options": [
                            "push",
                            "add",
                            "append",
                            "insert"
                        ],
                        "correctAnswer": "push",
                        "explanation": ".push() appends new elements to the end of an array."
                    },
                    {
                        "id": "js-u6-4",
                        "title": "Array Pop Method",
                        "type": "choice",
                        "prompt": "What does snacks.pop() do to an array?",
                        "dialogText": "Chittu eats the last snack in the box:",
                        "codeSnippet": "snacks.pop()",
                        "options": [
                            "Removes and returns the last element",
                            "Removes the first element",
                            "Clears the whole array",
                            "Reverses the array"
                        ],
                        "correctAnswer": "Removes and returns the last element",
                        "explanation": ".pop() removes the last element and returns it."
                    },
                    {
                        "id": "js-u6-5",
                        "title": "Array Length Property",
                        "type": "fill_blank",
                        "prompt": "Get the total number of items in the array:",
                        "dialogText": "Hawa Singh counts total captured suspects:",
                        "codeSnippet": "let totalThieves = suspects._____;",
                        "options": [
                            "length",
                            "size",
                            "count",
                            "total"
                        ],
                        "correctAnswer": "length",
                        "explanation": ".length returns the total number of elements in an array."
                    },
                    {
                        "id": "js-u6-6",
                        "title": "Array map Method",
                        "type": "arrange",
                        "prompt": "Assemble map() to double every number in array:",
                        "dialogText": "Dr. Jhatka doubles all power levels:",
                        "codeSnippet": null,
                        "blocks": [
                            "const doubled =",
                            "nums.map(",
                            "x => x * 2",
                            ");",
                            "filter"
                        ],
                        "correctOrder": [
                            "const doubled =",
                            "nums.map(",
                            "x => x * 2",
                            ");"
                        ],
                        "explanation": "map() transforms each element and returns a new array."
                    },
                    {
                        "id": "js-u6-7",
                        "title": "Array filter Method",
                        "type": "fill_blank",
                        "prompt": "Keep only prices greater than 50 using filter:",
                        "dialogText": "Bittu filters out cheap chai:",
                        "codeSnippet": "let premium = prices._____(p => p > 50);",
                        "options": [
                            "filter",
                            "find",
                            "select",
                            "where"
                        ],
                        "correctAnswer": "filter",
                        "explanation": "filter() returns an array with only elements that satisfy condition."
                    },
                    {
                        "id": "js-u6-8",
                        "title": "Array includes Method",
                        "type": "choice",
                        "prompt": "How do you check if \"chai\" exists in snacks array?",
                        "dialogText": "Chittu checks inventory list:",
                        "codeSnippet": "snacks.includes(\"chai\")",
                        "options": [
                            "snacks.includes(\"chai\")",
                            "snacks.has(\"chai\")",
                            "snacks.contains(\"chai\")",
                            "snacks.in(\"chai\")"
                        ],
                        "correctAnswer": "snacks.includes(\"chai\")",
                        "explanation": "includes() returns true if the value is found in the array."
                    },
                    {
                        "id": "js-u6-9",
                        "title": "Array find Method",
                        "type": "fill_blank",
                        "prompt": "Find the first suspect with name \"John\":",
                        "dialogText": "Hawa Singh searches suspect roster:",
                        "codeSnippet": "let don = suspects._____(s => s.name === \"John\");",
                        "options": [
                            "find",
                            "search",
                            "get",
                            "locate"
                        ],
                        "correctAnswer": "find",
                        "explanation": "find() returns the first element satisfying the predicate function."
                    },
                    {
                        "id": "js-u6-10",
                        "title": "Array reduce Sum",
                        "type": "choice",
                        "prompt": "What does [10, 20, 30].reduce((acc, curr) => acc + curr, 0) evaluate to?",
                        "dialogText": "Chittu calculates total bill:",
                        "codeSnippet": "nums.reduce((acc, curr) => acc + curr, 0)",
                        "options": [
                            "60",
                            "0",
                            "30",
                            "102030"
                        ],
                        "correctAnswer": "60",
                        "explanation": "reduce() accumulates values across the array down to a single total (60)."
                    }
                ]
            },
            {
                "unitNumber": 7,
                "isPaid": true,
                "title": "Unit 7: Objects & Modern Destructuring",
                "desc": "Master key-value dictionaries, dot notation, destructuring, and spread operator!",
                "guide": "<h4>Unit 7: Objects</h4><p>Objects store keyed collections: <code>{ name: 'Bittu', age: 30 }</code>.</p>",
                "lessons": [
                    {
                        "id": "js-u7-1",
                        "title": "Object Declaration",
                        "type": "arrange",
                        "prompt": "Assemble an object representing hero Bittu:",
                        "dialogText": "Create character profile object:",
                        "codeSnippet": null,
                        "blocks": [
                            "const hero = {",
                            "name: \"Bittu\",",
                            "food: \"chai\"",
                            "};",
                            "["
                        ],
                        "correctOrder": [
                            "const hero = {",
                            "name: \"Bittu\",",
                            "food: \"chai\"",
                            "};"
                        ],
                        "explanation": "Objects are defined using curly braces { key: value }."
                    },
                    {
                        "id": "js-u7-2",
                        "title": "Dot Notation Access",
                        "type": "fill_blank",
                        "prompt": "Access the food property of hero object:",
                        "dialogText": "Chittu checks what Bittu is craving:",
                        "codeSnippet": "let favorite = hero._____;",
                        "options": [
                            "food",
                            "getFood()",
                            "value",
                            "key"
                        ],
                        "correctAnswer": "food",
                        "explanation": "Dot notation obj.property accesses object properties."
                    },
                    {
                        "id": "js-u7-3",
                        "title": "Bracket Notation Access",
                        "type": "choice",
                        "prompt": "When is bracket notation obj[\"key\"] required instead of dot notation?",
                        "dialogText": "Dr. Jhatka handles dynamic sensor data keys:",
                        "codeSnippet": "obj[dynamicKey]",
                        "options": [
                            "When the property name is stored in a variable or contains spaces",
                            "Only for numbers",
                            "It is never required",
                            "Only inside loops"
                        ],
                        "correctAnswer": "When the property name is stored in a variable or contains spaces",
                        "explanation": "Bracket notation allows evaluating variables or string names with hyphens/spaces."
                    },
                    {
                        "id": "js-u7-4",
                        "title": "Object Destructuring",
                        "type": "arrange",
                        "prompt": "Assemble destructuring syntax to extract name and role:",
                        "dialogText": "Chittu extracts profile properties in one line:",
                        "codeSnippet": null,
                        "blocks": [
                            "const { name, role } =",
                            "character;",
                            "from",
                            "extract",
                            "where"
                        ],
                        "correctOrder": [
                            "const { name, role } =",
                            "character;"
                        ],
                        "explanation": "Object destructuring pulls properties into standalone variables cleanly."
                    },
                    {
                        "id": "js-u7-5",
                        "title": "Spread Operator with Objects",
                        "type": "fill_blank",
                        "prompt": "Clone hero object and add city: \"Turkpur\" using spread (...):",
                        "dialogText": "Update character database record:",
                        "codeSnippet": "const updatedHero = { _____hero, city: \"Turkpur\" };",
                        "options": [
                            "...",
                            "..",
                            "*",
                            "clone"
                        ],
                        "correctAnswer": "...",
                        "explanation": "The spread operator (...) copies enumerable properties into a new object."
                    },
                    {
                        "id": "js-u7-6",
                        "title": "Object Methods",
                        "type": "choice",
                        "prompt": "How do you define a method inside an object in modern JS?",
                        "dialogText": "Bittu performs his signature cheer method:",
                        "codeSnippet": "const hero = { shout() { return \"chai!\"; } };",
                        "options": [
                            "shout() { return \"chai!\"; }",
                            "method shout: function()",
                            "def shout()",
                            "shout = func()"
                        ],
                        "correctAnswer": "shout() { return \"chai!\"; }",
                        "explanation": "ES6 allows concise method shorthand syntax inside object literals."
                    },
                    {
                        "id": "js-u7-7",
                        "title": "Object.keys() Utility",
                        "type": "fill_blank",
                        "prompt": "Get an array of all keys in the vehicle object:",
                        "dialogText": "Dr. Jhatka lists all helicopter gadget dials:",
                        "codeSnippet": "let dials = Object._____(gadget);",
                        "options": [
                            "keys",
                            "values",
                            "entries",
                            "names"
                        ],
                        "correctAnswer": "keys",
                        "explanation": "Object.keys(obj) returns an array of property names."
                    },
                    {
                        "id": "js-u7-8",
                        "title": "Object.values() Utility",
                        "type": "choice",
                        "prompt": "What does Object.values({ a: 1, b: 2 }) return?",
                        "dialogText": "Chittu sums all inventory counts:",
                        "codeSnippet": "Object.values(obj)",
                        "options": [
                            "[1, 2]",
                            "[\"a\", \"b\"]",
                            "[[\"a\", 1], [\"b\", 2]]",
                            "\"{ 1, 2 }\""
                        ],
                        "correctAnswer": "[1, 2]",
                        "explanation": "Object.values() extracts an array containing just the property values."
                    },
                    {
                        "id": "js-u7-9",
                        "title": "Checking Property Existence",
                        "type": "fill_blank",
                        "prompt": "Check if property \"chai\" exists in inventory using \"in\" operator:",
                        "dialogText": "Bittu searches the kitchen cupboard:",
                        "codeSnippet": "if (\"chai\" _____ inventory) {\n  eat();\n}",
                        "options": [
                            "in",
                            "has",
                            "exists",
                            "of"
                        ],
                        "correctAnswer": "in",
                        "explanation": "The \"in\" operator returns true if specified property is in object or its prototype."
                    },
                    {
                        "id": "js-u7-10",
                        "title": "Optional Chaining (?.)",
                        "type": "choice",
                        "prompt": "Why is optional chaining user?.address?.city safe in modern JS?",
                        "dialogText": "Chittu looks up citizen data safely without crashes:",
                        "codeSnippet": "hero?.gadget?.name",
                        "options": [
                            "It returns undefined instead of throwing error if intermediate object is null/undefined",
                            "It forces object to be created",
                            "It runs faster in loops",
                            "It converts null to empty string"
                        ],
                        "correctAnswer": "It returns undefined instead of throwing error if intermediate object is null/undefined",
                        "explanation": "Optional chaining (?.) prevents \"Cannot read property of undefined\" TypeError crashes."
                    }
                ]
            },
            {
                "unitNumber": 8,
                "isPaid": true,
                "title": "Unit 8: DOM Manipulation & Web Events",
                "desc": "Master querySelector(), addEventListener(), classList, and dynamic HTML injection!",
                "guide": "<h4>Unit 8: DOM Manipulation</h4><p>Interact with the webpage using <code>document.querySelector()</code> and attach event listeners.</p>",
                "lessons": [
                    {
                        "id": "js-u8-1",
                        "title": "Selecting an Element by ID",
                        "type": "arrange",
                        "prompt": "Assemble code to select element with id \"chaiBtn\":",
                        "dialogText": "Attach click behavior to the order button:",
                        "codeSnippet": null,
                        "blocks": [
                            "const btn =",
                            "document.getElementById(",
                            "\"chaiBtn\"",
                            ");",
                            "select"
                        ],
                        "correctOrder": [
                            "const btn =",
                            "document.getElementById(",
                            "\"chaiBtn\"",
                            ");"
                        ],
                        "explanation": "document.getElementById() retrieves element by its exact ID attribute."
                    },
                    {
                        "id": "js-u8-2",
                        "title": "querySelector with CSS Selector",
                        "type": "fill_blank",
                        "prompt": "Select the element with class .hero-title using querySelector:",
                        "dialogText": "Chittu updates website heading:",
                        "codeSnippet": "const heading = document.____(\".hero-title\");",
                        "options": [
                            "querySelector",
                            "getElement",
                            "find",
                            "query"
                        ],
                        "correctAnswer": "querySelector",
                        "explanation": "document.querySelector() accepts any standard CSS selector."
                    },
                    {
                        "id": "js-u8-3",
                        "title": "Click Event Listener",
                        "type": "arrange",
                        "prompt": "Assemble click event listener on orderBtn:",
                        "dialogText": "Bittu listens for clicks on chai order:",
                        "codeSnippet": null,
                        "blocks": [
                            "orderBtn.addEventListener(",
                            "\"click\",",
                            "() => { eat(); }",
                            ");",
                            "onclick"
                        ],
                        "correctOrder": [
                            "orderBtn.addEventListener(",
                            "\"click\",",
                            "() => { eat(); }",
                            ");"
                        ],
                        "explanation": "addEventListener(\"click\", callback) attaches click handlers cleanly."
                    },
                    {
                        "id": "js-u8-4",
                        "title": "Modifying textContent",
                        "type": "fill_blank",
                        "prompt": "Update text inside banner element to \"Victory!\":",
                        "dialogText": "Hawa Singh announces catch of the day:",
                        "codeSnippet": "banner._____ = \"Victory!\";",
                        "options": [
                            "textContent",
                            "text",
                            "value",
                            "innerText()"
                        ],
                        "correctAnswer": "textContent",
                        "explanation": ".textContent sets or retrieves clean text inside an element."
                    },
                    {
                        "id": "js-u8-5",
                        "title": "innerHTML vs textContent",
                        "type": "choice",
                        "prompt": "Which property should be used if you want to parse HTML tags like <b>bold</b>?",
                        "dialogText": "Dr. Jhatka formats rich alert badges:",
                        "codeSnippet": "badge.innerHTML = \"<b>ALERT</b>\"",
                        "options": [
                            "innerHTML",
                            "textContent",
                            "outerText",
                            "innerText"
                        ],
                        "correctAnswer": "innerHTML",
                        "explanation": "innerHTML parses HTML markup into real DOM nodes."
                    },
                    {
                        "id": "js-u8-6",
                        "title": "classList.add Method",
                        "type": "fill_blank",
                        "prompt": "Add active CSS class to the siren element:",
                        "dialogText": "Hawa Singh switches siren on:",
                        "codeSnippet": "siren.classList._____(\"active\");",
                        "options": [
                            "add",
                            "append",
                            "push",
                            "set"
                        ],
                        "correctAnswer": "add",
                        "explanation": "element.classList.add() adds a CSS class."
                    },
                    {
                        "id": "js-u8-7",
                        "title": "classList.toggle Method",
                        "type": "choice",
                        "prompt": "What does element.classList.toggle(\"dark\") do?",
                        "dialogText": "Switch between light and dark theme:",
                        "codeSnippet": "body.classList.toggle(\"dark\")",
                        "options": [
                            "Adds the class if missing, removes it if already present",
                            "Always adds class",
                            "Always deletes class",
                            "Throws error"
                        ],
                        "correctAnswer": "Adds the class if missing, removes it if already present",
                        "explanation": "classList.toggle() flips class state on each trigger."
                    },
                    {
                        "id": "js-u8-8",
                        "title": "Creating a New Element",
                        "type": "fill_blank",
                        "prompt": "Create a new div DOM element in memory:",
                        "dialogText": "Chittu constructs a new notification popup:",
                        "codeSnippet": "const newCard = document._____(\"div\");",
                        "options": [
                            "createElement",
                            "newElement",
                            "create",
                            "makeNode"
                        ],
                        "correctAnswer": "createElement",
                        "explanation": "document.createElement(\"tag\") creates unattached DOM element."
                    },
                    {
                        "id": "js-u8-9",
                        "title": "Appending Child Node",
                        "type": "arrange",
                        "prompt": "Assemble code to append newCard into parent container:",
                        "dialogText": "Add the freshly baked chai card to page:",
                        "codeSnippet": null,
                        "blocks": [
                            "container.appendChild(",
                            "newCard",
                            ");",
                            "insert",
                            "add"
                        ],
                        "correctOrder": [
                            "container.appendChild(",
                            "newCard",
                            ");"
                        ],
                        "explanation": "appendChild() attaches the child element into the container in the DOM tree."
                    },
                    {
                        "id": "js-u8-10",
                        "title": "Reading Input Value",
                        "type": "fill_blank",
                        "prompt": "Read user typed text from search input element:",
                        "dialogText": "Hawa Singh reads suspect name typed into form:",
                        "codeSnippet": "let query = searchBox._____;",
                        "options": [
                            "value",
                            "text",
                            "val",
                            "input"
                        ],
                        "correctAnswer": "value",
                        "explanation": "For form input fields, .value holds the user entered text."
                    }
                ]
            },
            {
                "unitNumber": 9,
                "isPaid": true,
                "title": "Unit 9: Asynchronous JS, Promises & async/await",
                "desc": "Master asynchronous timers, Promises, fetch() API, and async/await data fetching!",
                "guide": "<h4>Unit 9: Asynchronous JS</h4><p>Use <code>async/await</code> for clean asynchronous workflows when loading data from APIs.</p>",
                "lessons": [
                    {
                        "id": "js-u9-1",
                        "title": "setTimeout Timer",
                        "type": "arrange",
                        "prompt": "Assemble setTimeout to run alarm after 2000ms:",
                        "dialogText": "Dr. Jhatka sets countdown timer:",
                        "codeSnippet": null,
                        "blocks": [
                            "setTimeout(",
                            "() => { alert(\"Boom!\"); },",
                            "2000",
                            ");",
                            "wait"
                        ],
                        "correctOrder": [
                            "setTimeout(",
                            "() => { alert(\"Boom!\"); },",
                            "2000",
                            ");"
                        ],
                        "explanation": "setTimeout executes callback after the given delay in milliseconds."
                    },
                    {
                        "id": "js-u9-2",
                        "title": "Promise States",
                        "type": "choice",
                        "prompt": "What are the 3 states of a JavaScript Promise?",
                        "dialogText": "Chittu explains asynchronous state machine:",
                        "codeSnippet": "new Promise()",
                        "options": [
                            "Pending, Fulfilled, Rejected",
                            "Waiting, Running, Stopped",
                            "Start, Pause, End",
                            "Open, Closed, Error"
                        ],
                        "correctAnswer": "Pending, Fulfilled, Rejected",
                        "explanation": "A Promise starts Pending and settles to Fulfilled (resolved) or Rejected."
                    },
                    {
                        "id": "js-u9-3",
                        "title": "Async Function Declaration",
                        "type": "fill_blank",
                        "prompt": "Add keyword to declare an asynchronous function:",
                        "dialogText": "Fetch remote menu from Furfuri cloud server:",
                        "codeSnippet": "_____ function loadMenu() {\n  // async code\n}",
                        "options": [
                            "async",
                            "promise",
                            "await",
                            "defer"
                        ],
                        "correctAnswer": "async",
                        "explanation": "The \"async\" keyword enables the use of await inside the function."
                    },
                    {
                        "id": "js-u9-4",
                        "title": "Await Keyword",
                        "type": "fill_blank",
                        "prompt": "Pause execution until fetch completes response:",
                        "dialogText": "Wait for chai data packet to arrive:",
                        "codeSnippet": "const response = _____ fetch(url);",
                        "options": [
                            "await",
                            "wait",
                            "yield",
                            "pause"
                        ],
                        "correctAnswer": "await",
                        "explanation": "\"await\" halts async function execution until the Promise resolves."
                    },
                    {
                        "id": "js-u9-5",
                        "title": "Parsing JSON Response",
                        "type": "arrange",
                        "prompt": "Assemble async call to parse response body as JSON:",
                        "dialogText": "Chittu reads the structured JSON payload:",
                        "codeSnippet": null,
                        "blocks": [
                            "const data =",
                            "await",
                            "response.json();",
                            "parse",
                            "toObject"
                        ],
                        "correctOrder": [
                            "const data =",
                            "await",
                            "response.json();"
                        ],
                        "explanation": "response.json() returns a Promise that resolves with the parsed JavaScript object."
                    },
                    {
                        "id": "js-u9-6",
                        "title": "Try-Catch Error Handling",
                        "type": "arrange",
                        "prompt": "Assemble try-catch block to safeguard API calls:",
                        "dialogText": "Hawa Singh guards against network disconnections:",
                        "codeSnippet": null,
                        "blocks": [
                            "try {",
                            "const res = await fetch(url);",
                            "} catch (error) {",
                            "console.error(error);",
                            "}"
                        ],
                        "correctOrder": [
                            "try {",
                            "const res = await fetch(url);",
                            "} catch (error) {",
                            "console.error(error);",
                            "}"
                        ],
                        "explanation": "try-catch catches rejected promises and runtime exceptions in async functions."
                    },
                    {
                        "id": "js-u9-7",
                        "title": "Fetch HTTP GET Default",
                        "type": "choice",
                        "prompt": "What is the default HTTP method used when calling fetch(\"https://api.com\")?",
                        "dialogText": "Chittu checks network request type:",
                        "codeSnippet": "fetch(url)",
                        "options": [
                            "GET",
                            "POST",
                            "PUT",
                            "DELETE"
                        ],
                        "correctAnswer": "GET",
                        "explanation": "By default, fetch() performs an HTTP GET request."
                    },
                    {
                        "id": "js-u9-8",
                        "title": "Promise.all Concurrency",
                        "type": "fill_blank",
                        "prompt": "Execute multiple promises in parallel and wait for all:",
                        "dialogText": "Fetch Bittu profile and Chittu profile together:",
                        "codeSnippet": "const [motu, patlu] = await Promise._____([p1, p2]);",
                        "options": [
                            "all",
                            "race",
                            "any",
                            "together"
                        ],
                        "correctAnswer": "all",
                        "explanation": "Promise.all() runs promises concurrently and resolves when all succeed."
                    },
                    {
                        "id": "js-u9-9",
                        "title": "Creating a Promise",
                        "type": "choice",
                        "prompt": "Which two callback functions are passed into new Promise((____, ____) => {})?",
                        "dialogText": "Dr. Jhatka manufactures a custom promise:",
                        "codeSnippet": "new Promise(...)",
                        "options": [
                            "resolve, reject",
                            "success, fail",
                            "done, error",
                            "yes, no"
                        ],
                        "correctAnswer": "resolve, reject",
                        "explanation": "The Promise constructor takes an executor function with resolve and reject arguments."
                    },
                    {
                        "id": "js-u9-10",
                        "title": "Catching Rejections",
                        "type": "fill_blank",
                        "prompt": "Attach catch handler to a promise chain:",
                        "dialogText": "Handle delivery rejection gracefully:",
                        "codeSnippet": "fetchData()._____(err => alert(err));",
                        "options": [
                            "catch",
                            "error",
                            "fail",
                            "handle"
                        ],
                        "correctAnswer": "catch",
                        "explanation": ".catch() registers a callback for promise rejection."
                    }
                ]
            },
            {
                "unitNumber": 10,
                "isPaid": true,
                "title": "Unit 10: Modern ES6+, Modules & LocalStorage",
                "desc": "Master localStorage, export/import modules, JSON stringify/parse, and modern JS capstone!",
                "guide": "<h4>Unit 10: Modern JavaScript Mastery</h4><p>Store persistent client state with <code>localStorage</code> and organize files with ES Modules.</p>",
                "lessons": [
                    {
                        "id": "js-u10-1",
                        "title": "LocalStorage setItem",
                        "type": "arrange",
                        "prompt": "Assemble code to store high score in browser storage:",
                        "dialogText": "Bittu saves his chai eating record permanently:",
                        "codeSnippet": null,
                        "blocks": [
                            "localStorage.setItem(",
                            "\"chaicore\",",
                            "\"999\"",
                            ");",
                            "save"
                        ],
                        "correctOrder": [
                            "localStorage.setItem(",
                            "\"chaicore\",",
                            "\"999\"",
                            ");"
                        ],
                        "explanation": "localStorage.setItem(key, value) persists strings in browser storage across reloads."
                    },
                    {
                        "id": "js-u10-2",
                        "title": "LocalStorage getItem",
                        "type": "fill_blank",
                        "prompt": "Retrieve stored score from localStorage:",
                        "dialogText": "Chittu loads Bittu saved progress:",
                        "codeSnippet": "let score = localStorage._____(\"chaicore\");",
                        "options": [
                            "getItem",
                            "read",
                            "fetch",
                            "load"
                        ],
                        "correctAnswer": "getItem",
                        "explanation": "localStorage.getItem(key) returns the stored string or null if not found."
                    },
                    {
                        "id": "js-u10-3",
                        "title": "JSON.stringify",
                        "type": "choice",
                        "prompt": "Why must objects be passed through JSON.stringify before saving in localStorage?",
                        "dialogText": "Dr. Jhatka saves complex gadget state:",
                        "codeSnippet": "JSON.stringify(gadget)",
                        "options": [
                            "localStorage only stores strings, not raw objects",
                            "It encrypts the data",
                            "It makes it faster",
                            "It prevents browser crashes"
                        ],
                        "correctAnswer": "localStorage only stores strings, not raw objects",
                        "explanation": "localStorage only accepts string keys and string values; complex objects serialize with JSON.stringify."
                    },
                    {
                        "id": "js-u10-4",
                        "title": "JSON.parse",
                        "type": "fill_blank",
                        "prompt": "Convert stringified JSON back into a real JavaScript object:",
                        "dialogText": "Restore saved inventory from storage:",
                        "codeSnippet": "let inventory = JSON._____(savedString);",
                        "options": [
                            "parse",
                            "decode",
                            "object",
                            "fromJSON"
                        ],
                        "correctAnswer": "parse",
                        "explanation": "JSON.parse() deserializes a JSON string into JavaScript objects/arrays."
                    },
                    {
                        "id": "js-u10-5",
                        "title": "ES Module Export",
                        "type": "arrange",
                        "prompt": "Assemble export statement for helper function:",
                        "dialogText": "Share chai math formula across project files:",
                        "codeSnippet": null,
                        "blocks": [
                            "export function",
                            "calcCalories(chai) {",
                            "return chai * 250;",
                            "}",
                            "import"
                        ],
                        "correctOrder": [
                            "export function",
                            "calcCalories(chai) {",
                            "return chai * 250;",
                            "}"
                        ],
                        "explanation": "The export keyword shares functions, variables, or classes with other modules."
                    },
                    {
                        "id": "js-u10-6",
                        "title": "ES Module Import",
                        "type": "fill_blank",
                        "prompt": "Import calcCalories from ./chai.js:",
                        "dialogText": "Import math routine into main index script:",
                        "codeSnippet": "_____ { calcCalories } from \"./chai.js\";",
                        "options": [
                            "import",
                            "require",
                            "include",
                            "use"
                        ],
                        "correctAnswer": "import",
                        "explanation": "import { name } from \"path\" brings in exported bindings from ES modules."
                    },
                    {
                        "id": "js-u10-7",
                        "title": "Export Default",
                        "type": "choice",
                        "prompt": "How many \"export default\" declarations can a single module file have?",
                        "dialogText": "Chittu structures the main app module:",
                        "codeSnippet": "export default App;",
                        "options": [
                            "Exactly one",
                            "Up to three",
                            "Unlimited",
                            "Zero"
                        ],
                        "correctAnswer": "Exactly one",
                        "explanation": "A module can only have at most one default export."
                    },
                    {
                        "id": "js-u10-8",
                        "title": "Array Destructuring with Rest",
                        "type": "arrange",
                        "prompt": "Assemble array destructuring to grab first item and collect rest:",
                        "dialogText": "Bittu grabs head chai and packs the rest for Chittu:",
                        "codeSnippet": null,
                        "blocks": [
                            "const [first,",
                            "...rest]",
                            "= snacks;",
                            "spread",
                            "all"
                        ],
                        "correctOrder": [
                            "const [first,",
                            "...rest]",
                            "= snacks;"
                        ],
                        "explanation": "The rest pattern (...rest) gathers remaining elements into a new array."
                    },
                    {
                        "id": "js-u10-9",
                        "title": "LocalStorage removeItem",
                        "type": "fill_blank",
                        "prompt": "Clear the saved session token from localStorage on logout:",
                        "dialogText": "Hawa Singh logs out of police terminal:",
                        "codeSnippet": "localStorage._____(\"authToken\");",
                        "options": [
                            "removeItem",
                            "delete",
                            "clearItem",
                            "unset"
                        ],
                        "correctAnswer": "removeItem",
                        "explanation": "localStorage.removeItem(key) deletes the specific key-value pair."
                    },
                    {
                        "id": "js-u10-10",
                        "title": "JavaScript Master Capstone",
                        "type": "choice",
                        "prompt": "Congratulations! What core principle makes JavaScript event loop non-blocking?",
                        "dialogText": "Complete your JavaScript Master Certification with Bittu & Chittu:",
                        "codeSnippet": "Call stack + Web APIs + Callback Queue",
                        "options": [
                            "Event loop pushes asynchronous callbacks from task queue when call stack is empty",
                            "JavaScript has 100 threads",
                            "It runs only in compiled C++",
                            "Code runs backwards"
                        ],
                        "correctAnswer": "Event loop pushes asynchronous callbacks from task queue when call stack is empty",
                        "explanation": "The event loop continuously checks if call stack is clear to process asynchronous tasks!"
                    }
                ]
            }
        ]
    },
    "htmlcss": {
        "id": "htmlcss",
        "name": "HTML & CSS",
        "icon": "<i data-lucide=\"globe\" style=\"width: 18px; height: 18px; color: #ea580c;\"></i>",
        "units": [
            {
                "unitNumber": 1,
                "isPaid": false,
                "title": "Unit 1: HTML Document Skeleton & Headings",
                "desc": "Master <!DOCTYPE html>, <html>, <head>, <body>, <h1>-<h6> and <p> with Bittu & Chittu!",
                "guide": "<h4>Unit 1: HTML Skeleton</h4><p>Every webpage begins with <code>&lt;!DOCTYPE html&gt;</code> followed by <code>&lt;html&gt;</code>, <code>&lt;head&gt;</code>, and <code>&lt;body&gt;</code>.</p>",
                "lessons": [
                    {
                        "id": "hc-u1-1",
                        "title": "HTML Doctype",
                        "type": "choice",
                        "prompt": "What is the very first line of any modern HTML5 document?",
                        "dialogText": "Chittu sets up the Turkpur web server:",
                        "codeSnippet": "<!DOCTYPE html>",
                        "options": [
                            "<!DOCTYPE html>",
                            "<html>",
                            "<head>",
                            "<meta>"
                        ],
                        "correctAnswer": "<!DOCTYPE html>",
                        "explanation": "<!DOCTYPE html> informs browsers that document is HTML5 standard."
                    },
                    {
                        "id": "hc-u1-2",
                        "title": "HTML Root Element",
                        "type": "arrange",
                        "prompt": "Assemble the top-level html root tag with lang=\"en\":",
                        "dialogText": "Bittu opens the web page shell:",
                        "codeSnippet": null,
                        "blocks": [
                            "<html",
                            "lang=\"en\">",
                            "</html>",
                            "<body",
                            "div"
                        ],
                        "correctOrder": [
                            "<html",
                            "lang=\"en\">",
                            "</html>"
                        ],
                        "explanation": "<html> wraps all content on the entire page."
                    },
                    {
                        "id": "hc-u1-3",
                        "title": "Head vs Body",
                        "type": "choice",
                        "prompt": "Where do metadata, page titles, and linked stylesheets go?",
                        "dialogText": "Dr. Jhatka configures website backend headers:",
                        "codeSnippet": "<head><title>Furfuri App</title></head>",
                        "options": [
                            "Inside the <head> element",
                            "Inside the <body> element",
                            "Inside the <footer> element",
                            "Outside the <html> element"
                        ],
                        "correctAnswer": "Inside the <head> element",
                        "explanation": "<head> contains document metadata not directly rendered in the main viewport."
                    },
                    {
                        "id": "hc-u1-4",
                        "title": "Main Heading h1",
                        "type": "fill_blank",
                        "prompt": "Add the highest level heading tag for Bittu chai Shop:",
                        "dialogText": "Display store banner heading on page:",
                        "codeSnippet": "<_____>Bittu chai Corner</_____>",
                        "options": [
                            "h1",
                            "head",
                            "header",
                            "title"
                        ],
                        "correctAnswer": "h1",
                        "explanation": "<h1> represents the main primary heading on a page."
                    },
                    {
                        "id": "hc-u1-5",
                        "title": "Paragraph Element",
                        "type": "arrange",
                        "prompt": "Assemble a clean paragraph element describing chai:",
                        "dialogText": "Chittu writes the mouth-watering description:",
                        "codeSnippet": null,
                        "blocks": [
                            "<p>",
                            "Crispy hot chai fried fresh daily!",
                            "</p>",
                            "<div>",
                            "span"
                        ],
                        "correctOrder": [
                            "<p>",
                            "Crispy hot chai fried fresh daily!",
                            "</p>"
                        ],
                        "explanation": "<p> tags encapsulate textual paragraphs."
                    },
                    {
                        "id": "hc-u1-6",
                        "title": "Heading Hierarchy",
                        "type": "choice",
                        "prompt": "How many standard heading levels (h1 to h?) does HTML provide?",
                        "dialogText": "Hawa Singh organizes police department sections:",
                        "codeSnippet": "<h1> to <h6>",
                        "options": [
                            "6 levels (h1 to h6)",
                            "3 levels (h1 to h3)",
                            "10 levels",
                            "Unlimited"
                        ],
                        "correctAnswer": "6 levels (h1 to h6)",
                        "explanation": "HTML provides headings from <h1> (largest) to <h6> (smallest)."
                    },
                    {
                        "id": "hc-u1-7",
                        "title": "Line Break Tag",
                        "type": "fill_blank",
                        "prompt": "Which self-closing tag forces a line break inside a paragraph without starting a new paragraph?",
                        "dialogText": "Bittu enters street address lines:",
                        "codeSnippet": "Chai Road<_____>Turkpur",
                        "options": [
                            "br",
                            "hr",
                            "break",
                            "lb"
                        ],
                        "correctAnswer": "br",
                        "explanation": "<br> creates a line break within text flow."
                    },
                    {
                        "id": "hc-u1-8",
                        "title": "Horizontal Rule",
                        "type": "choice",
                        "prompt": "Which tag renders a thematic horizontal dividing line across the page?",
                        "dialogText": "Chittu divides the menu from customer reviews:",
                        "codeSnippet": "<hr>",
                        "options": [
                            "<hr>",
                            "<line>",
                            "<divider>",
                            "<border>"
                        ],
                        "correctAnswer": "<hr>",
                        "explanation": "<hr> renders a horizontal rule/divider."
                    },
                    {
                        "id": "hc-u1-9",
                        "title": "Strong & Emphasis",
                        "type": "fill_blank",
                        "prompt": "Mark the word \"FREE\" with strong importance:",
                        "dialogText": "Hawa Singh highlights special offer:",
                        "codeSnippet": "<strong>_____</strong> chai today!",
                        "options": [
                            "FREE",
                            "free",
                            "chai",
                            "bold"
                        ],
                        "correctAnswer": "FREE",
                        "explanation": "<strong> indicates strong importance, typically rendered bold."
                    },
                    {
                        "id": "hc-u1-10",
                        "title": "Unit 1 Web Skeleton Assembly",
                        "type": "arrange",
                        "prompt": "Assemble the complete mini HTML page structure:",
                        "dialogText": "Complete the first verified Turkpur web page:",
                        "codeSnippet": null,
                        "blocks": [
                            "<!DOCTYPE html>",
                            "<html>",
                            "<body><h1>Bittu & Chittu</h1></body>",
                            "</html>",
                            "<style>"
                        ],
                        "correctOrder": [
                            "<!DOCTYPE html>",
                            "<html>",
                            "<body><h1>Bittu & Chittu</h1></body>",
                            "</html>"
                        ],
                        "explanation": "A valid HTML document flows from doctype to html to body and closing html."
                    }
                ]
            },
            {
                "unitNumber": 2,
                "isPaid": true,
                "title": "Unit 2: Hyperlinks, Images & Media Elements",
                "desc": "Master <a> href links, <img> src and alt attributes, and audio/video embedding!",
                "guide": "<h4>Unit 2: Links & Media</h4><p>Use <code>&lt;a href=\"url\"&gt;</code> to create hyperlinks and always provide <code>alt</code> on images.</p>",
                "lessons": [
                    {
                        "id": "hc-u2-1",
                        "title": "Anchor Tag Link",
                        "type": "arrange",
                        "prompt": "Assemble a hyperlink linking to chai-menu.html:",
                        "dialogText": "Bittu directs customers to the delicious menu:",
                        "codeSnippet": null,
                        "blocks": [
                            "<a href=\"chai-menu.html\">",
                            "View Menu",
                            "</a>",
                            "link",
                            "to="
                        ],
                        "correctOrder": [
                            "<a href=\"chai-menu.html\">",
                            "View Menu",
                            "</a>"
                        ],
                        "explanation": "<a> with href attribute creates clickable hyperlinks."
                    },
                    {
                        "id": "hc-u2-2",
                        "title": "Target Blank Attribute",
                        "type": "fill_blank",
                        "prompt": "Make link open in a fresh new browser tab:",
                        "dialogText": "Open Tech Indro portal in new tab:",
                        "codeSnippet": "<a href=\"https://techindro.com\" target=\"_____\">Tech Indro</a>",
                        "options": [
                            "_blank",
                            "_new",
                            "_tab",
                            "_self"
                        ],
                        "correctAnswer": "_blank",
                        "explanation": "target=\"_blank\" instructs browsers to open linked URL in a new tab."
                    },
                    {
                        "id": "hc-u2-3",
                        "title": "Image Tag Syntax",
                        "type": "fill_blank",
                        "prompt": "Set the image source path to motu-eating.jpg:",
                        "dialogText": "Display photo of Bittu enjoying chai:",
                        "codeSnippet": "<img _____=\"motu-eating.jpg\" alt=\"Bittu eating chai\">",
                        "options": [
                            "src",
                            "href",
                            "url",
                            "path"
                        ],
                        "correctAnswer": "src",
                        "explanation": "The src (source) attribute specifies the image file path."
                    },
                    {
                        "id": "hc-u2-4",
                        "title": "Image Alt Text Accessibility",
                        "type": "choice",
                        "prompt": "Why is the \"alt\" attribute essential on all <img> tags?",
                        "dialogText": "Chittu explains web accessibility standards:",
                        "codeSnippet": "<img src=\"badge.png\" alt=\"Police Badge\">",
                        "options": [
                            "Screen readers read it for visually impaired users & shown if image fails",
                            "It increases image download speed",
                            "It adds a drop shadow",
                            "It is required only in dark mode"
                        ],
                        "correctAnswer": "Screen readers read it for visually impaired users & shown if image fails",
                        "explanation": "alt provides alternative description for accessibility and search indexing."
                    },
                    {
                        "id": "hc-u2-5",
                        "title": "Image Width & Height",
                        "type": "fill_blank",
                        "prompt": "Set image width to 200 pixels using HTML attribute:",
                        "dialogText": "Resize the chai icon:",
                        "codeSnippet": "<img src=\"chai.png\" _____=\"200\" alt=\"chai\">",
                        "options": [
                            "width",
                            "size",
                            "len",
                            "pixel"
                        ],
                        "correctAnswer": "width",
                        "explanation": "width=\"200\" restricts element display width."
                    },
                    {
                        "id": "hc-u2-6",
                        "title": "HTML5 Audio Player",
                        "type": "arrange",
                        "prompt": "Assemble audio player with controls enabled:",
                        "dialogText": "Dr. Jhatka embeds Turkpur theme song:",
                        "codeSnippet": null,
                        "blocks": [
                            "<audio",
                            "controls",
                            "src=\"theme.mp3\">",
                            "</audio>",
                            "<play>"
                        ],
                        "correctOrder": [
                            "<audio",
                            "controls",
                            "src=\"theme.mp3\">",
                            "</audio>"
                        ],
                        "explanation": "<audio controls> exposes native play/pause/volume controls."
                    },
                    {
                        "id": "hc-u2-7",
                        "title": "HTML5 Video Player",
                        "type": "choice",
                        "prompt": "Which tag is used to embed video clips natively in HTML5 without plugins?",
                        "dialogText": "Watch Hawa Singh motorcycle stunt video:",
                        "codeSnippet": "<video src=\"stunt.mp4\" controls></video>",
                        "options": [
                            "<video>",
                            "<movie>",
                            "<media>",
                            "<clip>"
                        ],
                        "correctAnswer": "<video>",
                        "explanation": "<video> is the native HTML5 video player tag."
                    },
                    {
                        "id": "hc-u2-8",
                        "title": "Email Mailto Link",
                        "type": "fill_blank",
                        "prompt": "Create a link that launches default email client:",
                        "dialogText": "Contact Bittu for catering inquiries:",
                        "codeSnippet": "<a href=\"_____patlu@furfuri.com\">Email Us</a>",
                        "options": [
                            "mailto:",
                            "email:",
                            "sendto:",
                            "mail:"
                        ],
                        "correctAnswer": "mailto:",
                        "explanation": "mailto: protocol opens user email application."
                    },
                    {
                        "id": "hc-u2-9",
                        "title": "Phone Number Link",
                        "type": "fill_blank",
                        "prompt": "Create a clickable phone dial link:",
                        "dialogText": "Call Hawa Singh police hotline:",
                        "codeSnippet": "<a href=\"_____911911911\">Call Police</a>",
                        "options": [
                            "tel:",
                            "call:",
                            "phone:",
                            "dial:"
                        ],
                        "correctAnswer": "tel:",
                        "explanation": "tel: protocol prompts smartphones to dial the number."
                    },
                    {
                        "id": "hc-u2-10",
                        "title": "Clickable Image Link",
                        "type": "arrange",
                        "prompt": "Nest an <img> inside an <a> anchor tag:",
                        "dialogText": "Make chai picture clickable to order:",
                        "codeSnippet": null,
                        "blocks": [
                            "<a href=\"order.html\">",
                            "<img src=\"chai.jpg\" alt=\"chai\">",
                            "</a>",
                            "</link>",
                            "<button>"
                        ],
                        "correctOrder": [
                            "<a href=\"order.html\">",
                            "<img src=\"chai.jpg\" alt=\"chai\">",
                            "</a>"
                        ],
                        "explanation": "Wrapping an image with anchor tags turns the entire image into a link."
                    }
                ]
            },
            {
                "unitNumber": 3,
                "isPaid": true,
                "title": "Unit 3: Lists, Tables & HTML5 Semantic Tags",
                "desc": "Master <ul>, <ol>, <li>, <table>, <header>, <main>, and <footer> tags!",
                "guide": "<h4>Unit 3: Semantic Layout</h4><p>Use semantic tags like <code>&lt;header&gt;</code>, <code>&lt;main&gt;</code>, and <code>&lt;footer&gt;</code> for accessible structure.</p>",
                "lessons": [
                    {
                        "id": "hc-u3-1",
                        "title": "Unordered Bullet List",
                        "type": "arrange",
                        "prompt": "Assemble an unordered list of snacks:",
                        "dialogText": "Bittu makes his snack wishlist:",
                        "codeSnippet": null,
                        "blocks": [
                            "<ul>",
                            "<li>chai</li>",
                            "<li>Jalebi</li>",
                            "</ul>",
                            "<ol>"
                        ],
                        "correctOrder": [
                            "<ul>",
                            "<li>chai</li>",
                            "<li>Jalebi</li>",
                            "</ul>"
                        ],
                        "explanation": "<ul> creates bulleted lists containing <li> items."
                    },
                    {
                        "id": "hc-u3-2",
                        "title": "Ordered Numbered List",
                        "type": "fill_blank",
                        "prompt": "Create a numbered steps list for baking chai:",
                        "dialogText": "Chittu writes recipe instructions:",
                        "codeSnippet": "<_____>\n  <li>Knead dough</li>\n  <li>Deep fry</li>\n</_____>",
                        "options": [
                            "ol",
                            "ul",
                            "list",
                            "num"
                        ],
                        "correctAnswer": "ol",
                        "explanation": "<ol> generates numbered ordered lists."
                    },
                    {
                        "id": "hc-u3-3",
                        "title": "Table Element Structure",
                        "type": "arrange",
                        "prompt": "Assemble a table row containing two table headers:",
                        "dialogText": "Hawa Singh creates suspect registry table:",
                        "codeSnippet": null,
                        "blocks": [
                            "<tr>",
                            "<th>Name</th>",
                            "<th>Crime</th>",
                            "</tr>",
                            "<td>"
                        ],
                        "correctOrder": [
                            "<tr>",
                            "<th>Name</th>",
                            "<th>Crime</th>",
                            "</tr>"
                        ],
                        "explanation": "<tr> defines rows and <th> defines header cells in tables."
                    },
                    {
                        "id": "hc-u3-4",
                        "title": "Table Data Cell",
                        "type": "fill_blank",
                        "prompt": "Add standard data cell tag for suspect John:",
                        "dialogText": "Record Rocky Bhaiya record in table row:",
                        "codeSnippet": "<tr><_____>Rocky Bhaiya</_____></tr>",
                        "options": [
                            "td",
                            "th",
                            "tr",
                            "tc"
                        ],
                        "correctAnswer": "td",
                        "explanation": "<td> represents standard table data cells."
                    },
                    {
                        "id": "hc-u3-5",
                        "title": "Semantic Header Tag",
                        "type": "choice",
                        "prompt": "Which semantic tag should wrap site logos, branding, and navigation bars?",
                        "dialogText": "Chittu designs modern website layout:",
                        "codeSnippet": "<header>",
                        "options": [
                            "<header>",
                            "<top>",
                            "<banner>",
                            "<head>"
                        ],
                        "correctAnswer": "<header>",
                        "explanation": "<header> semantically represents introductory or navigation content."
                    },
                    {
                        "id": "hc-u3-6",
                        "title": "Semantic Nav Tag",
                        "type": "fill_blank",
                        "prompt": "Wrap main site navigation links in semantic tag:",
                        "dialogText": "Create menu navigation bar:",
                        "codeSnippet": "<_____>\n  <a href=\"home\">Home</a>\n</_____>",
                        "options": [
                            "nav",
                            "navigation",
                            "menu",
                            "links"
                        ],
                        "correctAnswer": "nav",
                        "explanation": "<nav> defines a section containing major navigation links."
                    },
                    {
                        "id": "hc-u3-7",
                        "title": "Semantic Main Tag",
                        "type": "choice",
                        "prompt": "Can a webpage have more than one <main> element visible?",
                        "dialogText": "Dr. Jhatka explains HTML5 layout rules:",
                        "codeSnippet": "<main>Unique Page Content</main>",
                        "options": [
                            "No, there should only be one unique <main> per page",
                            "Yes, one per section",
                            "Yes, up to 10",
                            "It depends on CSS"
                        ],
                        "correctAnswer": "No, there should only be one unique <main> per page",
                        "explanation": "<main> must contain content that is unique to that document."
                    },
                    {
                        "id": "hc-u3-8",
                        "title": "Semantic Footer Tag",
                        "type": "fill_blank",
                        "prompt": "Wrap copyright and social links in semantic tag:",
                        "dialogText": "Add Turkpur copyright notice:",
                        "codeSnippet": "<_____>&copy; 2026 Tech Indro</_____>",
                        "options": [
                            "footer",
                            "bottom",
                            "foot",
                            "end"
                        ],
                        "correctAnswer": "footer",
                        "explanation": "<footer> marks footer content for nearest ancestor section or document."
                    },
                    {
                        "id": "hc-u3-9",
                        "title": "Semantic Article vs Section",
                        "type": "choice",
                        "prompt": "Which element is intended for self-contained, independently distributable content like a blog post or news story?",
                        "dialogText": "Ghasitaram writes a Furfuri news article:",
                        "codeSnippet": "<article>",
                        "options": [
                            "<article>",
                            "<section>",
                            "<div>",
                            "<span>"
                        ],
                        "correctAnswer": "<article>",
                        "explanation": "<article> represents self-contained syndicated content."
                    },
                    {
                        "id": "hc-u3-10",
                        "title": "Semantic Aside Tag",
                        "type": "fill_blank",
                        "prompt": "Wrap companion sidebar in semantic tag:",
                        "dialogText": "Bittu sidebar companion station:",
                        "codeSnippet": "<_____ class=\"companion-sidebar\"></_____>",
                        "options": [
                            "aside",
                            "sidebar",
                            "panel",
                            "drawer"
                        ],
                        "correctAnswer": "aside",
                        "explanation": "<aside> represents content tangentially related to main content."
                    }
                ]
            },
            {
                "unitNumber": 4,
                "isPaid": true,
                "title": "Unit 4: Forms, Inputs & Form Submission",
                "desc": "Master <form>, <input>, <select>, <textarea>, radio buttons, and submit buttons!",
                "guide": "<h4>Unit 4: HTML Forms</h4><p>Use <code>&lt;form action=\"url\" method=\"POST\"&gt;</code> to collect and transmit user data.</p>",
                "lessons": [
                    {
                        "id": "hc-u4-1",
                        "title": "Form Container",
                        "type": "arrange",
                        "prompt": "Assemble form tag with POST method for chai orders:",
                        "dialogText": "Bittu builds the online ordering form:",
                        "codeSnippet": null,
                        "blocks": [
                            "<form",
                            "action=\"/order\"",
                            "method=\"POST\">",
                            "</form>",
                            "<input>"
                        ],
                        "correctOrder": [
                            "<form",
                            "action=\"/order\"",
                            "method=\"POST\">",
                            "</form>"
                        ],
                        "explanation": "<form action=\"...\" method=\"...\"> wraps all form controls."
                    },
                    {
                        "id": "hc-u4-2",
                        "title": "Text Input Element",
                        "type": "fill_blank",
                        "prompt": "Specify type for user name input field:",
                        "dialogText": "Enter customer name:",
                        "codeSnippet": "<input type=\"_____\" name=\"customerName\">",
                        "options": [
                            "text",
                            "string",
                            "name",
                            "char"
                        ],
                        "correctAnswer": "text",
                        "explanation": "type=\"text\" provides single-line text input field."
                    },
                    {
                        "id": "hc-u4-3",
                        "title": "Input Label with for",
                        "type": "arrange",
                        "prompt": "Associate label with input using \"for\" attribute:",
                        "dialogText": "Chittu binds label to input for accessibility:",
                        "codeSnippet": null,
                        "blocks": [
                            "<label for=\"chaiQty\">",
                            "Quantity:",
                            "</label>",
                            "<input id=\"chaiQty\">",
                            "name="
                        ],
                        "correctOrder": [
                            "<label for=\"chaiQty\">",
                            "Quantity:",
                            "</label>",
                            "<input id=\"chaiQty\">"
                        ],
                        "explanation": "<label for=\"id\"> binds label clicks to the corresponding input."
                    },
                    {
                        "id": "hc-u4-4",
                        "title": "Password Input Field",
                        "type": "choice",
                        "prompt": "Which input type masks user keystrokes into dots or asterisks?",
                        "dialogText": "Hawa Singh types police secret vault PIN:",
                        "codeSnippet": "<input type=\"password\">",
                        "options": [
                            "password",
                            "secret",
                            "hidden",
                            "masked"
                        ],
                        "correctAnswer": "password",
                        "explanation": "type=\"password\" masks typed characters on screen."
                    },
                    {
                        "id": "hc-u4-5",
                        "title": "Number Input with Min/Max",
                        "type": "fill_blank",
                        "prompt": "Set input type for entering numeric chai order count:",
                        "dialogText": "Order between 1 and 50 chai:",
                        "codeSnippet": "<input type=\"_____\" min=\"1\" max=\"50\">",
                        "options": [
                            "number",
                            "num",
                            "integer",
                            "digit"
                        ],
                        "correctAnswer": "number",
                        "explanation": "type=\"number\" restricts input to numerical values and supports min/max."
                    },
                    {
                        "id": "hc-u4-6",
                        "title": "Submit Button",
                        "type": "arrange",
                        "prompt": "Assemble form submit button:",
                        "dialogText": "Bittu sends the order to the kitchen:",
                        "codeSnippet": null,
                        "blocks": [
                            "<button",
                            "type=\"submit\">",
                            "Order Now!",
                            "</button>",
                            "<input>"
                        ],
                        "correctOrder": [
                            "<button",
                            "type=\"submit\">",
                            "Order Now!",
                            "</button>"
                        ],
                        "explanation": "<button type=\"submit\"> submits form data to the server."
                    },
                    {
                        "id": "hc-u4-7",
                        "title": "Dropdown Select Tag",
                        "type": "fill_blank",
                        "prompt": "Complete select dropdown with option elements:",
                        "dialogText": "Pick chai flavor:",
                        "codeSnippet": "<select name=\"flavor\">\n  <_____ value=\"spicy\">Spicy</_____>\n</select>",
                        "options": [
                            "option",
                            "item",
                            "choice",
                            "selectItem"
                        ],
                        "correctAnswer": "option",
                        "explanation": "<option> tags define selectable items within a <select> menu."
                    },
                    {
                        "id": "hc-u4-8",
                        "title": "Textarea for Feedback",
                        "type": "choice",
                        "prompt": "Which tag is used for multi-line text comments or catering special requests?",
                        "dialogText": "Customer leaves review for Dr. Jhatka recipe:",
                        "codeSnippet": "<textarea rows=\"4\"></textarea>",
                        "options": [
                            "<textarea>",
                            "<input type=\"multiline\">",
                            "<text>",
                            "<textbox>"
                        ],
                        "correctAnswer": "<textarea>",
                        "explanation": "<textarea> provides a resizable multi-line text input area."
                    },
                    {
                        "id": "hc-u4-9",
                        "title": "Required Attribute",
                        "type": "fill_blank",
                        "prompt": "Make phone number field compulsory before submission:",
                        "dialogText": "Require customer phone number:",
                        "codeSnippet": "<input type=\"tel\" _____>",
                        "options": [
                            "required",
                            "compulsory",
                            "mandatory",
                            "validate"
                        ],
                        "correctAnswer": "required",
                        "explanation": "The \"required\" attribute prevents form submission if field is empty."
                    },
                    {
                        "id": "hc-u4-10",
                        "title": "Placeholder Attribute",
                        "type": "fill_blank",
                        "prompt": "Show gray hint text inside input field before user types:",
                        "dialogText": "Display hint in address field:",
                        "codeSnippet": "<input placeholder=\"_____\">",
                        "options": [
                            "Enter your address",
                            "value",
                            "label",
                            "text"
                        ],
                        "correctAnswer": "Enter your address",
                        "explanation": "placeholder displays helpful hint text inside empty inputs."
                    }
                ]
            },
            {
                "unitNumber": 5,
                "isPaid": true,
                "title": "Unit 5: CSS Selectors, Colors & Typography",
                "desc": "Master class & ID selectors, color codes, Google Fonts, and font-size/font-weight!",
                "guide": "<h4>Unit 5: CSS Fundamentals</h4><p>Target elements with classes (<code>.btn</code>), IDs (<code>#header</code>), or element tags.</p>",
                "lessons": [
                    {
                        "id": "hc-u5-1",
                        "title": "Linking External Stylesheet",
                        "type": "arrange",
                        "prompt": "Assemble <link> tag linking style.css inside <head>:",
                        "dialogText": "Connect style rules to Furfuri website:",
                        "codeSnippet": null,
                        "blocks": [
                            "<link rel=\"stylesheet\"",
                            "href=\"style.css\"",
                            ">",
                            "<style>",
                            "<css>"
                        ],
                        "correctOrder": [
                            "<link rel=\"stylesheet\"",
                            "href=\"style.css\"",
                            ">"
                        ],
                        "explanation": "<link rel=\"stylesheet\" href=\"...\"> attaches external CSS files."
                    },
                    {
                        "id": "hc-u5-2",
                        "title": "Class Selector",
                        "type": "fill_blank",
                        "prompt": "Target elements with class \"chai-card\" in CSS:",
                        "dialogText": "Style all chai product cards:",
                        "codeSnippet": "_____chai-card {\n  background: #ff6b35;\n}",
                        "options": [
                            ".",
                            "#",
                            "$",
                            "@"
                        ],
                        "correctAnswer": ".",
                        "explanation": "Class selectors in CSS are prefixed with a period (.)."
                    },
                    {
                        "id": "hc-u5-3",
                        "title": "ID Selector",
                        "type": "choice",
                        "prompt": "Which symbol prefixes an ID selector in CSS?",
                        "dialogText": "Style unique main hero banner:",
                        "codeSnippet": "#heroBanner { color: gold; }",
                        "options": [
                            "# (Hash)",
                            ". (Dot)",
                            "$ (Dollar)",
                            "! (Exclamation)"
                        ],
                        "correctAnswer": "# (Hash)",
                        "explanation": "ID selectors in CSS are prefixed with the hash (#) symbol."
                    },
                    {
                        "id": "hc-u5-4",
                        "title": "Setting Text Color",
                        "type": "fill_blank",
                        "prompt": "Set text color of heading to orange:",
                        "dialogText": "Bittu favorite color:",
                        "codeSnippet": "h1 {\n  _____: #ff6b35;\n}",
                        "options": [
                            "color",
                            "text-color",
                            "font-color",
                            "foreground"
                        ],
                        "correctAnswer": "color",
                        "explanation": "The \"color\" property sets text color in CSS."
                    },
                    {
                        "id": "hc-u5-5",
                        "title": "Setting Background Color",
                        "type": "arrange",
                        "prompt": "Assemble rule to give body dark blue background:",
                        "dialogText": "Apply Furfuri night mode:",
                        "codeSnippet": null,
                        "blocks": [
                            "body {",
                            "background-color:",
                            "#0f172a;",
                            "}",
                            "theme:"
                        ],
                        "correctOrder": [
                            "body {",
                            "background-color:",
                            "#0f172a;",
                            "}"
                        ],
                        "explanation": "background-color sets the background fill of an element."
                    },
                    {
                        "id": "hc-u5-6",
                        "title": "Font Family",
                        "type": "fill_blank",
                        "prompt": "Apply Google Font \"Plus Jakarta Sans\" with sans-serif fallback:",
                        "dialogText": "Chittu chooses modern typography:",
                        "codeSnippet": "font-family: \"Plus Jakarta Sans\", _____;",
                        "options": [
                            "sans-serif",
                            "serif",
                            "monospace",
                            "arial"
                        ],
                        "correctAnswer": "sans-serif",
                        "explanation": "sans-serif acts as a universal fallback for modern clean fonts."
                    },
                    {
                        "id": "hc-u5-7",
                        "title": "Font Weight Bold",
                        "type": "choice",
                        "prompt": "Which font-weight value corresponds to bold styling in modern CSS?",
                        "dialogText": "Make title bold and punchy:",
                        "codeSnippet": "font-weight: 700;",
                        "options": [
                            "700 (or bold)",
                            "100",
                            "400 (regular)",
                            "9999"
                        ],
                        "correctAnswer": "700 (or bold)",
                        "explanation": "700 is standard numerical font-weight for bold typography."
                    },
                    {
                        "id": "hc-u5-8",
                        "title": "Text Align Center",
                        "type": "fill_blank",
                        "prompt": "Center align Bittu banner title in CSS:",
                        "dialogText": "Center the headline:",
                        "codeSnippet": "text-align: _____;",
                        "options": [
                            "center",
                            "middle",
                            "justify",
                            "align-center"
                        ],
                        "correctAnswer": "center",
                        "explanation": "text-align: center centers inline content inside container."
                    },
                    {
                        "id": "hc-u5-9",
                        "title": "Line Height Spacing",
                        "type": "choice",
                        "prompt": "What does line-height: 1.5 do to a paragraph of text?",
                        "dialogText": "Chittu improves article reading comfort:",
                        "codeSnippet": "line-height: 1.5;",
                        "options": [
                            "Sets vertical spacing between lines of text to 1.5x font size",
                            "Shrinks font by 1.5px",
                            "Adds 1.5 columns",
                            "Speeds up scrolling"
                        ],
                        "correctAnswer": "Sets vertical spacing between lines of text to 1.5x font size",
                        "explanation": "line-height defines the height of line boxes, ensuring comfortable readability."
                    },
                    {
                        "id": "hc-u5-10",
                        "title": "CSS Specificity",
                        "type": "choice",
                        "prompt": "Between an element selector (p), a class selector (.text), and an ID selector (#intro), which has highest specificity?",
                        "dialogText": "Dr. Jhatka explains style conflict resolution:",
                        "codeSnippet": "#intro wins over .text and p",
                        "options": [
                            "ID selector (#intro)",
                            "Class selector (.text)",
                            "Element selector (p)",
                            "All are equal"
                        ],
                        "correctAnswer": "ID selector (#intro)",
                        "explanation": "IDs have higher specificity than classes, which in turn have higher specificity than element tags."
                    }
                ]
            },
            {
                "unitNumber": 6,
                "isPaid": true,
                "title": "Unit 6: The CSS Box Model & Sizing",
                "desc": "Master padding, margin, border, box-sizing: border-box, and overflow control!",
                "guide": "<h4>Unit 6: Box Model</h4><p>Every element is a box consisting of: Content, Padding, Border, and Margin.</p>",
                "lessons": [
                    {
                        "id": "hc-u6-1",
                        "title": "Padding vs Margin",
                        "type": "choice",
                        "prompt": "What is the fundamental difference between padding and margin in CSS?",
                        "dialogText": "Chittu explains box model architecture:",
                        "codeSnippet": "padding (inside) vs margin (outside)",
                        "options": [
                            "Padding is space INSIDE the border, Margin is space OUTSIDE the border",
                            "Padding is outside, margin is inside",
                            "They are exact synonyms",
                            "Padding only works for images"
                        ],
                        "correctAnswer": "Padding is space INSIDE the border, Margin is space OUTSIDE the border",
                        "explanation": "Padding breathes room inside the element boundary; margin separates element from neighbors."
                    },
                    {
                        "id": "hc-u6-2",
                        "title": "Border Box Reset",
                        "type": "arrange",
                        "prompt": "Assemble the universal CSS box-sizing rule recommended for all web projects:",
                        "dialogText": "Prevent width calculation headaches:",
                        "codeSnippet": null,
                        "blocks": [
                            "* {",
                            "box-sizing:",
                            "border-box;",
                            "}",
                            "margin: all"
                        ],
                        "correctOrder": [
                            "* {",
                            "box-sizing:",
                            "border-box;",
                            "}"
                        ],
                        "explanation": "box-sizing: border-box includes padding and border within specified width/height."
                    },
                    {
                        "id": "hc-u6-3",
                        "title": "Padding Shorthand",
                        "type": "fill_blank",
                        "prompt": "Set 20px top/bottom padding and 40px left/right padding:",
                        "dialogText": "Pad the chai order button:",
                        "codeSnippet": "padding: 20px _____px;",
                        "options": [
                            "40",
                            "20",
                            "0",
                            "10"
                        ],
                        "correctAnswer": "40",
                        "explanation": "padding: 20px 40px applies 20px vertically and 40px horizontally."
                    },
                    {
                        "id": "hc-u6-4",
                        "title": "Border Property",
                        "type": "arrange",
                        "prompt": "Assemble a 2px solid orange border rule:",
                        "dialogText": "Hawa Singh puts a protective border around badge:",
                        "codeSnippet": null,
                        "blocks": [
                            "border:",
                            "2px solid",
                            "#ff6b35;",
                            "dashed",
                            "3d"
                        ],
                        "correctOrder": [
                            "border:",
                            "2px solid",
                            "#ff6b35;"
                        ],
                        "explanation": "border shorthand accepts: width, style, and color."
                    },
                    {
                        "id": "hc-u6-5",
                        "title": "Border Radius",
                        "type": "fill_blank",
                        "prompt": "Create rounded pill corners with border-radius in CSS:",
                        "dialogText": "Round the chai button corners:",
                        "codeSnippet": "border-radius: _____px;",
                        "options": [
                            "999",
                            "-10",
                            "none",
                            "square"
                        ],
                        "correctAnswer": "999",
                        "explanation": "Large border-radius values like 999px create rounded pill capsules."
                    },
                    {
                        "id": "hc-u6-6",
                        "title": "Margin Auto Centering",
                        "type": "arrange",
                        "prompt": "Center a fixed 800px container horizontally on page:",
                        "dialogText": "Center the main Turkpur web card:",
                        "codeSnippet": null,
                        "blocks": [
                            "max-width: 800px;",
                            "margin:",
                            "0 auto;",
                            "padding: auto",
                            "float: center"
                        ],
                        "correctOrder": [
                            "max-width: 800px;",
                            "margin:",
                            "0 auto;"
                        ],
                        "explanation": "margin: 0 auto horizontally centers block elements with a set max-width."
                    },
                    {
                        "id": "hc-u6-7",
                        "title": "Box Shadow Effect",
                        "type": "fill_blank",
                        "prompt": "Add subtle drop shadow to chai card:",
                        "dialogText": "Dr. Jhatka adds 3D depth to card:",
                        "codeSnippet": "box-shadow: 0 4px _____px rgba(0,0,0,0.1);",
                        "options": [
                            "12",
                            "-5",
                            "auto",
                            "solid"
                        ],
                        "correctAnswer": "12",
                        "explanation": "box-shadow: x y blur color gives modern elevation."
                    },
                    {
                        "id": "hc-u6-8",
                        "title": "Overflow Hidden",
                        "type": "choice",
                        "prompt": "Which property hides child content that extends beyond container boundaries?",
                        "dialogText": "Prevent elements from poking out:",
                        "codeSnippet": "overflow: hidden;",
                        "options": [
                            "overflow: hidden;",
                            "overflow: auto;",
                            "clip: true;",
                            "display: none;"
                        ],
                        "correctAnswer": "overflow: hidden;",
                        "explanation": "overflow: hidden clips any child content spilling outside."
                    },
                    {
                        "id": "hc-u6-9",
                        "title": "Min-Width Property",
                        "type": "fill_blank",
                        "prompt": "Allow flex and grid items to shrink past auto content size:",
                        "dialogText": "Fix the cut-off bug on small screens:",
                        "codeSnippet": "min-width: _____;",
                        "options": [
                            "0",
                            "100%",
                            "auto",
                            "none"
                        ],
                        "correctAnswer": "0",
                        "explanation": "min-width: 0 overrides grid and flex default min-width: auto."
                    },
                    {
                        "id": "hc-u6-10",
                        "title": "Display None vs Visibility Hidden",
                        "type": "choice",
                        "prompt": "What happens when an element has display: none versus visibility: hidden?",
                        "dialogText": "Chittu explains rendering trees:",
                        "codeSnippet": "display: none removes from flow",
                        "options": [
                            "display: none removes element from layout flow entirely; visibility: hidden keeps its empty space",
                            "They are identical",
                            "visibility: none is valid",
                            "display: hidden is standard"
                        ],
                        "correctAnswer": "display: none removes element from layout flow entirely; visibility: hidden keeps its empty space",
                        "explanation": "display: none does not take up any space on screen."
                    }
                ]
            },
            {
                "unitNumber": 7,
                "isPaid": true,
                "title": "Unit 7: Modern CSS Flexbox Layout",
                "desc": "Master display: flex, justify-content, align-items, flex-direction, and flex-wrap!",
                "guide": "<h4>Unit 7: Flexbox</h4><p>Flexbox manages 1-dimensional layouts. Set <code>display: flex</code> on the parent container.</p>",
                "lessons": [
                    {
                        "id": "hc-u7-1",
                        "title": "Display Flex Activation",
                        "type": "fill_blank",
                        "prompt": "Turn a container into a flex container:",
                        "dialogText": "Bittu arranges chai row:",
                        "codeSnippet": ".container {\n  display: _____;\n}",
                        "options": [
                            "flex",
                            "grid",
                            "block",
                            "inline"
                        ],
                        "correctAnswer": "flex",
                        "explanation": "display: flex turns direct children into flex items."
                    },
                    {
                        "id": "hc-u7-2",
                        "title": "Flex Direction Column",
                        "type": "arrange",
                        "prompt": "Stack flex items vertically from top to bottom:",
                        "dialogText": "Stack login form inputs vertically:",
                        "codeSnippet": null,
                        "blocks": [
                            "flex-direction:",
                            "column;",
                            "align:",
                            "vertical",
                            "row"
                        ],
                        "correctOrder": [
                            "flex-direction:",
                            "column;"
                        ],
                        "explanation": "flex-direction: column stacks items along the vertical axis."
                    },
                    {
                        "id": "hc-u7-3",
                        "title": "Justify Content Space Between",
                        "type": "choice",
                        "prompt": "Which justify-content value places maximum equal space BETWEEN items with first and last at edges?",
                        "dialogText": "Navbar logo on left, avatar on right:",
                        "codeSnippet": "justify-content: space-between;",
                        "options": [
                            "space-between",
                            "space-around",
                            "center",
                            "flex-start"
                        ],
                        "correctAnswer": "space-between",
                        "explanation": "space-between pushes first item to start and last item to end."
                    },
                    {
                        "id": "hc-u7-4",
                        "title": "Align Items Center",
                        "type": "fill_blank",
                        "prompt": "Vertically center align items on cross axis in a row:",
                        "dialogText": "Center Bittu avatar and user name:",
                        "codeSnippet": "align-items: _____;",
                        "options": [
                            "center",
                            "middle",
                            "baseline",
                            "stretch"
                        ],
                        "correctAnswer": "center",
                        "explanation": "align-items: center aligns items along cross axis."
                    },
                    {
                        "id": "hc-u7-5",
                        "title": "Flex Wrap Enable",
                        "type": "arrange",
                        "prompt": "Allow flex items to wrap to next row when space runs out:",
                        "dialogText": "Keep stage buttons from cutting off:",
                        "codeSnippet": null,
                        "blocks": [
                            "flex-wrap:",
                            "wrap;",
                            "no-wrap",
                            "line-break",
                            "grid"
                        ],
                        "correctOrder": [
                            "flex-wrap:",
                            "wrap;"
                        ],
                        "explanation": "flex-wrap: wrap lets items flow onto multiple lines instead of shrinking/overflowing."
                    },
                    {
                        "id": "hc-u7-6",
                        "title": "Flex Gap Property",
                        "type": "fill_blank",
                        "prompt": "Set 16px uniform gap between all flex children:",
                        "dialogText": "Space out chai cards evenly:",
                        "codeSnippet": "gap: _____px;",
                        "options": [
                            "16",
                            "0",
                            "auto",
                            "pad"
                        ],
                        "correctAnswer": "16",
                        "explanation": "gap sets the gutter spacing between rows and columns in flex/grid."
                    },
                    {
                        "id": "hc-u7-7",
                        "title": "Flex Grow 1",
                        "type": "choice",
                        "prompt": "What does flex: 1 (or flex-grow: 1) do to a flex child item?",
                        "dialogText": "Chittu expands search input to take remaining space:",
                        "codeSnippet": "flex: 1;",
                        "options": [
                            "It grows to absorb all available empty space in container",
                            "It locks width to 1px",
                            "It scales font by 1",
                            "It duplicates element"
                        ],
                        "correctAnswer": "It grows to absorb all available empty space in container",
                        "explanation": "flex-grow: 1 allocates remaining container space to that element."
                    },
                    {
                        "id": "hc-u7-8",
                        "title": "Flex Shrink 0",
                        "type": "fill_blank",
                        "prompt": "Prevent guidebook button from being squeezed or cut off:",
                        "dialogText": "Keep button at full natural width:",
                        "codeSnippet": "flex-shrink: _____;",
                        "options": [
                            "0",
                            "1",
                            "auto",
                            "none"
                        ],
                        "correctAnswer": "0",
                        "explanation": "flex-shrink: 0 prevents the item from shrinking when space is tight."
                    },
                    {
                        "id": "hc-u7-9",
                        "title": "Centering an Element Perfectly",
                        "type": "arrange",
                        "prompt": "Assemble the 3-line flex snippet to center child both horizontally and vertically:",
                        "dialogText": "The ultimate CSS trick discovered by Chittu:",
                        "codeSnippet": null,
                        "blocks": [
                            "display: flex;",
                            "justify-content: center;",
                            "align-items: center;",
                            "float: center;",
                            "margin: 50%"
                        ],
                        "correctOrder": [
                            "display: flex;",
                            "justify-content: center;",
                            "align-items: center;"
                        ],
                        "explanation": "Flexbox centers children perfectly on both axes with 3 properties."
                    },
                    {
                        "id": "hc-u7-10",
                        "title": "Align Self Override",
                        "type": "fill_blank",
                        "prompt": "Align a single flex item to flex-end while others remain centered:",
                        "dialogText": "Hawa Singh aligns police badge to bottom:",
                        "codeSnippet": "align-self: _____;",
                        "options": [
                            "flex-end",
                            "bottom",
                            "end",
                            "right"
                        ],
                        "correctAnswer": "flex-end",
                        "explanation": "align-self overrides the parent align-items for a single child."
                    }
                ]
            },
            {
                "unitNumber": 8,
                "isPaid": true,
                "title": "Unit 8: CSS Grid Layout & Multi-Column Design",
                "desc": "Master display: grid, grid-template-columns, gap, fr units, and minmax()!",
                "guide": "<h4>Unit 8: CSS Grid</h4><p>CSS Grid manages 2-dimensional layouts (rows and columns simultaneously).</p>",
                "lessons": [
                    {
                        "id": "hc-u8-1",
                        "title": "Display Grid Activation",
                        "type": "fill_blank",
                        "prompt": "Activate CSS Grid on parent container:",
                        "dialogText": "Create a 2D recipe grid:",
                        "codeSnippet": ".grid-container {\n  display: _____;\n}",
                        "options": [
                            "grid",
                            "flex",
                            "table",
                            "columns"
                        ],
                        "correctAnswer": "grid",
                        "explanation": "display: grid turns container into a grid formatting context."
                    },
                    {
                        "id": "hc-u8-2",
                        "title": "Grid Template Columns",
                        "type": "arrange",
                        "prompt": "Assemble a 3-column equal grid using repeat() and 1fr:",
                        "dialogText": "Bittu displays 3 chai products side by side:",
                        "codeSnippet": null,
                        "blocks": [
                            "grid-template-columns:",
                            "repeat(3,",
                            "1fr);",
                            "3 columns",
                            "px"
                        ],
                        "correctOrder": [
                            "grid-template-columns:",
                            "repeat(3,",
                            "1fr);"
                        ],
                        "explanation": "repeat(3, 1fr) creates 3 equal flexible fraction columns."
                    },
                    {
                        "id": "hc-u8-3",
                        "title": "The fr Unit",
                        "type": "choice",
                        "prompt": "What does the \"fr\" unit represent in CSS Grid?",
                        "dialogText": "Dr. Jhatka explains proportional grid math:",
                        "codeSnippet": "grid-template-columns: 1fr 2fr;",
                        "options": [
                            "A fraction of available free space in the grid container",
                            "Frame rate",
                            "Fixed resolution",
                            "Font ratio"
                        ],
                        "correctAnswer": "A fraction of available free space in the grid container",
                        "explanation": "1fr represents one share of leftover free space."
                    },
                    {
                        "id": "hc-u8-4",
                        "title": "Sidebar Layout with Grid",
                        "type": "arrange",
                        "prompt": "Create main column with 1fr and fixed 320px sidebar:",
                        "dialogText": "Turkpur layout structure:",
                        "codeSnippet": null,
                        "blocks": [
                            "grid-template-columns:",
                            "minmax(0, 1fr)",
                            "320px;",
                            "repeat",
                            "px auto"
                        ],
                        "correctOrder": [
                            "grid-template-columns:",
                            "minmax(0, 1fr)",
                            "320px;"
                        ],
                        "explanation": "minmax(0, 1fr) 320px gives a fluid left column and fixed right sidebar."
                    },
                    {
                        "id": "hc-u8-5",
                        "title": "Grid Gap",
                        "type": "fill_blank",
                        "prompt": "Set 24px spacing between grid cells:",
                        "dialogText": "Space out grid items:",
                        "codeSnippet": "gap: _____px;",
                        "options": [
                            "24",
                            "0",
                            "auto",
                            "pad"
                        ],
                        "correctAnswer": "24",
                        "explanation": "gap sets gutters between both rows and columns in grid."
                    },
                    {
                        "id": "hc-u8-6",
                        "title": "Grid Column Span",
                        "type": "fill_blank",
                        "prompt": "Make hero banner span across 2 grid columns:",
                        "dialogText": "Hero banner takes double width:",
                        "codeSnippet": "grid-column: span _____;",
                        "options": [
                            "2",
                            "all",
                            "double",
                            "wide"
                        ],
                        "correctAnswer": "2",
                        "explanation": "grid-column: span 2 makes the item occupy 2 columns."
                    },
                    {
                        "id": "hc-u8-7",
                        "title": "Auto-Fit Responsive Grid",
                        "type": "arrange",
                        "prompt": "Assemble auto-fitting responsive columns without media queries:",
                        "dialogText": "Chittu creates dynamic cards grid:",
                        "codeSnippet": null,
                        "blocks": [
                            "grid-template-columns:",
                            "repeat(auto-fit,",
                            "minmax(250px, 1fr));",
                            "flex",
                            "wrap"
                        ],
                        "correctOrder": [
                            "grid-template-columns:",
                            "repeat(auto-fit,",
                            "minmax(250px, 1fr));"
                        ],
                        "explanation": "repeat(auto-fit, minmax(250px, 1fr)) wraps columns automatically based on screen width."
                    },
                    {
                        "id": "hc-u8-8",
                        "title": "Grid Row Property",
                        "type": "fill_blank",
                        "prompt": "Make Bittu companion widget span 2 vertical rows:",
                        "dialogText": "Sidebar card spans downward:",
                        "codeSnippet": "grid-row: span _____;",
                        "options": [
                            "2",
                            "down",
                            "vertical",
                            "rows"
                        ],
                        "correctAnswer": "2",
                        "explanation": "grid-row: span 2 spans item across multiple rows."
                    },
                    {
                        "id": "hc-u8-9",
                        "title": "Place Items Center",
                        "type": "choice",
                        "prompt": "Which shorthand property in CSS Grid centers children both vertically and horizontally?",
                        "dialogText": "Center chai icon in square tile:",
                        "codeSnippet": "place-items: center;",
                        "options": [
                            "place-items: center;",
                            "center-all: true;",
                            "grid-center: both;",
                            "align: center;"
                        ],
                        "correctAnswer": "place-items: center;",
                        "explanation": "place-items: center combines align-items and justify-items in one line."
                    },
                    {
                        "id": "hc-u8-10",
                        "title": "Minmax Protection",
                        "type": "choice",
                        "prompt": "Why is minmax(0, 1fr) safer than 1fr in CSS Grid columns?",
                        "dialogText": "Fix child overflow cut-off bugs:",
                        "codeSnippet": "minmax(0, 1fr)",
                        "options": [
                            "It allows the column to shrink below content min-size without breaking out of viewport",
                            "It makes grid 2x faster",
                            "It enables 3D GPU acceleration",
                            "It is required by dark mode"
                        ],
                        "correctAnswer": "It allows the column to shrink below content min-size without breaking out of viewport",
                        "explanation": "Default 1fr uses minmax(auto, 1fr) which cannot shrink past wide children."
                    }
                ]
            },
            {
                "unitNumber": 9,
                "isPaid": true,
                "title": "Unit 9: Responsive Design & Media Queries",
                "desc": "Master @media queries, viewport meta tag, mobile-first design, and fluid breakpoints!",
                "guide": "<h4>Unit 9: Responsive Design</h4><p>Use <code>@media (max-width: 768px)</code> to adapt desktop layouts to mobile screens.</p>",
                "lessons": [
                    {
                        "id": "hc-u9-1",
                        "title": "Viewport Meta Tag",
                        "type": "arrange",
                        "prompt": "Assemble the viewport meta tag required inside <head>:",
                        "dialogText": "Enable mobile zooming and scaling:",
                        "codeSnippet": null,
                        "blocks": [
                            "<meta name=\"viewport\"",
                            "content=\"width=device-width,",
                            "initial-scale=1.0\">",
                            "</head>",
                            "<css>"
                        ],
                        "correctOrder": [
                            "<meta name=\"viewport\"",
                            "content=\"width=device-width,",
                            "initial-scale=1.0\">"
                        ],
                        "explanation": "The viewport meta tag matches screen width to device independent pixels."
                    },
                    {
                        "id": "hc-u9-2",
                        "title": "Media Query Syntax",
                        "type": "arrange",
                        "prompt": "Assemble media query targeting screens 768px and narrower:",
                        "dialogText": "Apply mobile specific styles:",
                        "codeSnippet": null,
                        "blocks": [
                            "@media",
                            "(max-width: 768px)",
                            "{",
                            ".nav-bar { flex-direction: column; }",
                            "}"
                        ],
                        "correctOrder": [
                            "@media",
                            "(max-width: 768px)",
                            "{",
                            ".nav-bar { flex-direction: column; }",
                            "}"
                        ],
                        "explanation": "@media (max-width: 768px) triggers styles on screens <= 768px wide."
                    },
                    {
                        "id": "hc-u9-3",
                        "title": "Switching Grid to Single Column",
                        "type": "fill_blank",
                        "prompt": "Convert 2-column layout to single 1fr column on tablets:",
                        "dialogText": "Chittu stacks sidebar under main path:",
                        "codeSnippet": "@media (max-width: 960px) {\n  .lingo-layout {\n    grid-template-columns: _____;\n  }\n}",
                        "options": [
                            "1fr",
                            "none",
                            "auto",
                            "100%"
                        ],
                        "correctAnswer": "1fr",
                        "explanation": "grid-template-columns: 1fr stacks all grid items in a single column."
                    },
                    {
                        "id": "hc-u9-4",
                        "title": "Hiding Elements on Mobile",
                        "type": "fill_blank",
                        "prompt": "Hide heavy decorative background banner on small mobile screens:",
                        "dialogText": "Speed up mobile browsing:",
                        "codeSnippet": "@media (max-width: 480px) {\n  .heavy-banner {\n    display: _____;\n  }\n}",
                        "options": [
                            "none",
                            "hidden",
                            "invisible",
                            "collapse"
                        ],
                        "correctAnswer": "none",
                        "explanation": "display: none hides elements completely from screen display."
                    },
                    {
                        "id": "hc-u9-5",
                        "title": "Relative Font Sizing with rem",
                        "type": "choice",
                        "prompt": "What is 1.5rem if root html font-size is 16px?",
                        "dialogText": "Chittu calculates scalable font sizes:",
                        "codeSnippet": "1.5rem",
                        "options": [
                            "24px (1.5 * 16px)",
                            "15px",
                            "32px",
                            "16.5px"
                        ],
                        "correctAnswer": "24px (1.5 * 16px)",
                        "explanation": "rem scales relative to the root html element font-size (16px * 1.5 = 24px)."
                    },
                    {
                        "id": "hc-u9-6",
                        "title": "Fluid Width with max-width: 100%",
                        "type": "fill_blank",
                        "prompt": "Ensure images scale down on mobile without overflowing screen:",
                        "dialogText": "Responsive image rule:",
                        "codeSnippet": "img {\n  max-width: _____%;\n  height: auto;\n}",
                        "options": [
                            "100",
                            "50",
                            "200",
                            "auto"
                        ],
                        "correctAnswer": "100",
                        "explanation": "max-width: 100% prevents images from exceeding container width."
                    },
                    {
                        "id": "hc-u9-7",
                        "title": "Mobile-First vs Desktop-First",
                        "type": "choice",
                        "prompt": "What is the characteristic of Mobile-First responsive CSS design?",
                        "dialogText": "Chittu explains modern web design approach:",
                        "codeSnippet": "min-width media queries",
                        "options": [
                            "Writing base styles for mobile first, then adding @media (min-width: ...) for larger screens",
                            "Building desktop only",
                            "Using px units only",
                            "Disabling JavaScript"
                        ],
                        "correctAnswer": "Writing base styles for mobile first, then adding @media (min-width: ...) for larger screens",
                        "explanation": "Mobile-first designs for smallest screen first and enhances upwards with min-width."
                    },
                    {
                        "id": "hc-u9-8",
                        "title": "Reordering with CSS Order",
                        "type": "fill_blank",
                        "prompt": "Move sidebar below main learning path on small screens using flex/grid order:",
                        "dialogText": "Put learning path first on phone:",
                        "codeSnippet": ".sidebar-col {\n  order: _____;\n}",
                        "options": [
                            "2",
                            "0",
                            "-1",
                            "first"
                        ],
                        "correctAnswer": "2",
                        "explanation": "order: 2 positions the sidebar after items with order 1."
                    },
                    {
                        "id": "hc-u9-9",
                        "title": "Touch Target Size Standard",
                        "type": "choice",
                        "prompt": "What is the recommended minimum interactive touch target size for mobile buttons?",
                        "dialogText": "Hawa Singh inspects thumb-friendly button sizes:",
                        "codeSnippet": "44px to 48px",
                        "options": [
                            "At least 44px to 48px height and width",
                            "10px",
                            "100px",
                            "2px"
                        ],
                        "correctAnswer": "At least 44px to 48px height and width",
                        "explanation": "Apple and Google guidelines recommend minimum 44-48px touch targets for fingers."
                    },
                    {
                        "id": "hc-u9-10",
                        "title": "Preventing Horizontal Scroll",
                        "type": "fill_blank",
                        "prompt": "Add safeguard on body to prevent horizontal jitter:",
                        "dialogText": "Stop page cut-off:",
                        "codeSnippet": "body {\n  overflow-x: _____;\n}",
                        "options": [
                            "hidden",
                            "scroll",
                            "auto",
                            "visible"
                        ],
                        "correctAnswer": "hidden",
                        "explanation": "overflow-x: hidden prevents unintentional horizontal scrollbars."
                    }
                ]
            },
            {
                "unitNumber": 10,
                "isPaid": true,
                "title": "Unit 10: Transitions, Keyframe Animations & Glassmorphism",
                "desc": "Master transition, transform, @keyframes, backdrop-filter, and CSS custom properties!",
                "guide": "<h4>Unit 10: Modern CSS Polish</h4><p>Combine <code>transition: all 0.2s ease</code> with <code>transform: translateY(-2px)</code> for delightful hover micro-animations.</p>",
                "lessons": [
                    {
                        "id": "hc-u10-1",
                        "title": "CSS Transition Property",
                        "type": "arrange",
                        "prompt": "Assemble smooth transition on hoverable button:",
                        "dialogText": "Bittu button smooth hover feeling:",
                        "codeSnippet": null,
                        "blocks": [
                            "transition:",
                            "transform 0.2s ease,",
                            "background 0.2s ease;",
                            "speed: 0.2s;",
                            "delay"
                        ],
                        "correctOrder": [
                            "transition:",
                            "transform 0.2s ease,",
                            "background 0.2s ease;"
                        ],
                        "explanation": "transition smoothly interpolates property changes over specified duration."
                    },
                    {
                        "id": "hc-u10-2",
                        "title": "Hover Transform Translate",
                        "type": "fill_blank",
                        "prompt": "Elevate button by 3px on mouse hover:",
                        "dialogText": "Button floats up when hovered:",
                        "codeSnippet": ".btn:hover {\n  transform: translateY(_____px);\n}",
                        "options": [
                            "-3",
                            "3",
                            "0",
                            "10"
                        ],
                        "correctAnswer": "-3",
                        "explanation": "translateY(-3px) moves the element upward along vertical Y axis."
                    },
                    {
                        "id": "hc-u10-3",
                        "title": "Keyframe Animation Definition",
                        "type": "arrange",
                        "prompt": "Assemble @keyframes pulse animation definition:",
                        "dialogText": "Create pulsing heart animation:",
                        "codeSnippet": null,
                        "blocks": [
                            "@keyframes pulse {",
                            "0% { transform: scale(1); }",
                            "50% { transform: scale(1.1); }",
                            "100% { transform: scale(1); }",
                            "}"
                        ],
                        "correctOrder": [
                            "@keyframes pulse {",
                            "0% { transform: scale(1); }",
                            "50% { transform: scale(1.1); }",
                            "100% { transform: scale(1); }",
                            "}"
                        ],
                        "explanation": "@keyframes defines steps of a CSS animation."
                    },
                    {
                        "id": "hc-u10-4",
                        "title": "Applying Animation to Element",
                        "type": "fill_blank",
                        "prompt": "Apply pulse animation infinitely with 2s duration:",
                        "dialogText": "Heartbeat animation:",
                        "codeSnippet": "animation: pulse _____s infinite ease-in-out;",
                        "options": [
                            "2",
                            "0",
                            "-1",
                            "none"
                        ],
                        "correctAnswer": "2",
                        "explanation": "animation: name duration repeat timing binds animation to element."
                    },
                    {
                        "id": "hc-u10-5",
                        "title": "CSS Custom Variables",
                        "type": "arrange",
                        "prompt": "Declare primary brand color variable on :root:",
                        "dialogText": "Define global theme tokens in CSS:",
                        "codeSnippet": null,
                        "blocks": [
                            ":root {",
                            "--primary-orange:",
                            "#ff6b35;",
                            "}",
                            "var:"
                        ],
                        "correctOrder": [
                            ":root {",
                            "--primary-orange:",
                            "#ff6b35;",
                            "}"
                        ],
                        "explanation": "CSS custom properties are declared with -- prefix inside :root."
                    },
                    {
                        "id": "hc-u10-6",
                        "title": "Using var() in CSS",
                        "type": "fill_blank",
                        "prompt": "Read --primary-orange variable value in background:",
                        "dialogText": "Use theme variable:",
                        "codeSnippet": "background: var(_____);",
                        "options": [
                            "--primary-orange",
                            "primary-orange",
                            "$primary",
                            "orange"
                        ],
                        "correctAnswer": "--primary-orange",
                        "explanation": "var(--variable-name) reads declared CSS custom property."
                    },
                    {
                        "id": "hc-u10-7",
                        "title": "Glassmorphism Backdrop Filter",
                        "type": "fill_blank",
                        "prompt": "Apply 12px blur effect to blurred glass navbar:",
                        "dialogText": "Modern frosted glass aesthetic:",
                        "codeSnippet": "backdrop-filter: blur(_____px);",
                        "options": [
                            "12",
                            "0",
                            "solid",
                            "auto"
                        ],
                        "correctAnswer": "12",
                        "explanation": "backdrop-filter: blur() blurs content behind the semi-transparent element."
                    },
                    {
                        "id": "hc-u10-8",
                        "title": "Linear Gradient Background",
                        "type": "arrange",
                        "prompt": "Assemble vibrant purple-to-indigo gradient for Pro pass:",
                        "dialogText": "Design luxury Pro Pass banner:",
                        "codeSnippet": null,
                        "blocks": [
                            "background:",
                            "linear-gradient(135deg,",
                            "#9333ea, #4f46e5);",
                            "radial",
                            "color"
                        ],
                        "correctOrder": [
                            "background:",
                            "linear-gradient(135deg,",
                            "#9333ea, #4f46e5);"
                        ],
                        "explanation": "linear-gradient(angle, color1, color2) generates smooth multi-color gradients."
                    },
                    {
                        "id": "hc-u10-9",
                        "title": "Transform Scale Effect",
                        "type": "fill_blank",
                        "prompt": "Slightly enlarge mascot avatar on hover by 8%:",
                        "dialogText": "Bittu avatar reacts to mouse pointer:",
                        "codeSnippet": ".mascot:hover {\n  transform: scale(_____);\n}",
                        "options": [
                            "1.08",
                            "0.5",
                            "200",
                            "10"
                        ],
                        "correctAnswer": "1.08",
                        "explanation": "scale(1.08) expands element to 108% of its original size."
                    },
                    {
                        "id": "hc-u10-10",
                        "title": "HTML & CSS Master Capstone",
                        "type": "choice",
                        "prompt": "Congratulations! Which combination creates modern accessible production web apps?",
                        "dialogText": "Complete HTML & CSS Master Certification with Bittu & Chittu:",
                        "codeSnippet": "Semantic HTML5 + Accessible Forms + Responsive CSS Grid & Flexbox + Smooth Transitions",
                        "options": [
                            "Semantic HTML5 + Accessible Forms + Responsive CSS Grid & Flexbox + Smooth Transitions",
                            "Flash and tables layout",
                            "Single <div> for everything",
                            "Only inline style attributes"
                        ],
                        "correctAnswer": "Semantic HTML5 + Accessible Forms + Responsive CSS Grid & Flexbox + Smooth Transitions",
                        "explanation": "Semantic HTML structure combined with CSS Grid, Flexbox, and micro-animations creates elite modern web experiences!"
                    }
                ]
            }
        ]
    },
    "cpp": {
        "id": "cpp",
        "name": "C++ (DSA)",
        "icon": "<i data-lucide=\"cpu\" style=\"width: 18px; height: 18px; color: #2563eb;\"></i>",
        "units": [
            {
                "unitNumber": 1,
                "isPaid": false,
                "title": "Unit 1: C++ Foundations & Standard Output",
                "desc": "Master #include <iostream>, main(), std::cout, and endl with Bittu & Chittu!",
                "guide": "<h4>Unit 1: C++ Basics</h4><p>C++ programs begin at the <code>main()</code> function. Output text using <code>std::cout &lt;&lt; \"text\" &lt;&lt; std::endl;</code>.</p>",
                "lessons": [
                    {
                        "id": "cpp-u1-1",
                        "title": "Header Inclusion",
                        "type": "fill_blank",
                        "prompt": "Include the standard input-output stream library in C++:",
                        "dialogText": "Chittu prepares the C++ compilation header:",
                        "codeSnippet": "#include <_____>",
                        "options": [
                            "iostream",
                            "stdio.h",
                            "stream",
                            "conio.h"
                        ],
                        "correctAnswer": "iostream",
                        "explanation": "#include <iostream> provides access to std::cout and std::cin."
                    },
                    {
                        "id": "cpp-u1-2",
                        "title": "Main Function Signature",
                        "type": "arrange",
                        "prompt": "Assemble the entry point main function header:",
                        "dialogText": "Bittu starts C++ code execution:",
                        "codeSnippet": null,
                        "blocks": [
                            "int main() {",
                            "return 0;",
                            "}",
                            "void start()",
                            "def main:"
                        ],
                        "correctOrder": [
                            "int main() {",
                            "return 0;",
                            "}"
                        ],
                        "explanation": "Every C++ program starts execution in the main() function returning int."
                    },
                    {
                        "id": "cpp-u1-3",
                        "title": "Printing with std::cout",
                        "type": "arrange",
                        "prompt": "Assemble code to output \"Hello Turkpur\":",
                        "dialogText": "Display greeting on terminal:",
                        "codeSnippet": null,
                        "blocks": [
                            "std::cout <<",
                            "\"Hello Turkpur\"",
                            "<< std::endl;",
                            "print",
                            "cin >>"
                        ],
                        "correctOrder": [
                            "std::cout <<",
                            "\"Hello Turkpur\"",
                            "<< std::endl;"
                        ],
                        "explanation": "std::cout uses the stream insertion operator (<<) to print text."
                    },
                    {
                        "id": "cpp-u1-4",
                        "title": "Return Zero Exit Code",
                        "type": "fill_blank",
                        "prompt": "Return success status code from main function:",
                        "dialogText": "Chittu signals successful program execution:",
                        "codeSnippet": "return _____;",
                        "options": [
                            "0",
                            "1",
                            "null",
                            "void"
                        ],
                        "correctAnswer": "0",
                        "explanation": "return 0 signals to operating system that program executed successfully."
                    },
                    {
                        "id": "cpp-u1-5",
                        "title": "Stream Insertion Operator",
                        "type": "choice",
                        "prompt": "Which operator is used with std::cout to send data to output stream?",
                        "dialogText": "Dr. Jhatka explains C++ stream operators:",
                        "codeSnippet": "std::cout << \"chai\";",
                        "options": [
                            "<<",
                            ">>",
                            "<=",
                            "->"
                        ],
                        "correctAnswer": "<<",
                        "explanation": "<< is the stream insertion operator used with cout."
                    },
                    {
                        "id": "cpp-u1-6",
                        "title": "Using namespace std",
                        "type": "fill_blank",
                        "prompt": "Add declaration to use standard namespace symbols without \"std::\" prefix:",
                        "dialogText": "Shorten cout to standard syntax:",
                        "codeSnippet": "using _____ std;",
                        "options": [
                            "namespace",
                            "package",
                            "import",
                            "module"
                        ],
                        "correctAnswer": "namespace",
                        "explanation": "using namespace std; brings standard identifiers into global scope."
                    },
                    {
                        "id": "cpp-u1-7",
                        "title": "Newline with endl vs \\n",
                        "type": "choice",
                        "prompt": "What additional action does std::endl perform besides printing a newline?",
                        "dialogText": "Chittu compares terminal output speed:",
                        "codeSnippet": "std::endl vs \"\\n\"",
                        "options": [
                            "It flushes the output stream buffer",
                            "It clears the screen",
                            "It pauses execution",
                            "It adds a tab space"
                        ],
                        "correctAnswer": "It flushes the output stream buffer",
                        "explanation": "std::endl inserts a newline and flushes the stream buffer."
                    },
                    {
                        "id": "cpp-u1-8",
                        "title": "Single-Line Comment",
                        "type": "choice",
                        "prompt": "Which characters begin a single-line comment in C++?",
                        "dialogText": "Hawa Singh writes police code notes:",
                        "codeSnippet": "// Catch Rocky Bhaiya",
                        "options": [
                            "//",
                            "#",
                            "/*",
                            "<!--"
                        ],
                        "correctAnswer": "//",
                        "explanation": "C++ uses // for single-line comments."
                    },
                    {
                        "id": "cpp-u1-9",
                        "title": "Multi-Line Comment",
                        "type": "arrange",
                        "prompt": "Assemble a multi-line comment block in C++:",
                        "dialogText": "Document the chai algorithm across lines:",
                        "codeSnippet": null,
                        "blocks": [
                            "/*",
                            "Turkpur Secret Code",
                            "*/",
                            "##",
                            "//"
                        ],
                        "correctOrder": [
                            "/*",
                            "Turkpur Secret Code",
                            "*/"
                        ],
                        "explanation": "Multi-line comments in C++ start with /* and end with */."
                    },
                    {
                        "id": "cpp-u1-10",
                        "title": "Unit 1 Capstone Output",
                        "type": "fill_blank",
                        "prompt": "Complete the statement to print number 50:",
                        "dialogText": "Print Bittu chai counter:",
                        "codeSnippet": "cout << _____ << endl;",
                        "options": [
                            "50",
                            "\"50\"",
                            "print(50)",
                            "int(50)"
                        ],
                        "correctAnswer": "50",
                        "explanation": "Numbers can be passed directly to cout."
                    }
                ]
            },
            {
                "unitNumber": 2,
                "isPaid": true,
                "title": "Unit 2: Variables, Data Types & std::cin",
                "desc": "Master int, double, char, bool, string, and user terminal input with std::cin!",
                "guide": "<h4>Unit 2: Variables & Input</h4><p>C++ is strongly typed. Declare type before name: <code>int chai = 10;</code>. Read input using <code>std::cin &gt;&gt; var;</code>.</p>",
                "lessons": [
                    {
                        "id": "cpp-u2-1",
                        "title": "Integer Variable Declaration",
                        "type": "fill_blank",
                        "prompt": "Declare an integer variable named count initialized to 10:",
                        "dialogText": "Bittu tracks his chai count:",
                        "codeSnippet": "_____ count = 10;",
                        "options": [
                            "int",
                            "integer",
                            "num",
                            "var"
                        ],
                        "correctAnswer": "int",
                        "explanation": "int represents integer data types in C++."
                    },
                    {
                        "id": "cpp-u2-2",
                        "title": "Double Floating Point",
                        "type": "fill_blank",
                        "prompt": "Declare a variable for decimal price 15.50:",
                        "dialogText": "Price of one hot crispy chai:",
                        "codeSnippet": "_____ price = 15.50;",
                        "options": [
                            "double",
                            "float",
                            "decimal",
                            "real"
                        ],
                        "correctAnswer": "double",
                        "explanation": "double provides double-precision floating point numbers."
                    },
                    {
                        "id": "cpp-u2-3",
                        "title": "Character Data Type",
                        "type": "choice",
                        "prompt": "How are single characters enclosed in C++?",
                        "dialogText": "Chittu stores grade character:",
                        "codeSnippet": "char grade = 'A';",
                        "options": [
                            "Single quotes ('A')",
                            "Double quotes (\"A\")",
                            "Backticks (`A`)",
                            "Parentheses ((A))"
                        ],
                        "correctAnswer": "Single quotes ('A')",
                        "explanation": "Individual char literals must be enclosed in single quotes."
                    },
                    {
                        "id": "cpp-u2-4",
                        "title": "Boolean Type",
                        "type": "fill_blank",
                        "prompt": "Declare a boolean variable isHungry set to true:",
                        "dialogText": "Bittu appetite status:",
                        "codeSnippet": "_____ isHungry = true;",
                        "options": [
                            "bool",
                            "boolean",
                            "bit",
                            "flag"
                        ],
                        "correctAnswer": "bool",
                        "explanation": "bool stores true or false values in C++."
                    },
                    {
                        "id": "cpp-u2-5",
                        "title": "Reading Input with cin",
                        "type": "arrange",
                        "prompt": "Assemble code to read integer age from user keyboard:",
                        "dialogText": "Hawa Singh enters suspect age into terminal:",
                        "codeSnippet": null,
                        "blocks": [
                            "int age;",
                            "std::cin >>",
                            "age;",
                            "cout <<",
                            "scanf"
                        ],
                        "correctOrder": [
                            "int age;",
                            "std::cin >>",
                            "age;"
                        ],
                        "explanation": "std::cin >> var reads whitespace-delimited input from terminal into variable."
                    },
                    {
                        "id": "cpp-u2-6",
                        "title": "Stream Extraction Operator",
                        "type": "choice",
                        "prompt": "Which operator is used with std::cin to extract input into a variable?",
                        "dialogText": "Chittu explains stream direction:",
                        "codeSnippet": "std::cin >> x;",
                        "options": [
                            ">>",
                            "<<",
                            "->",
                            "=>"
                        ],
                        "correctAnswer": ">>",
                        "explanation": ">> is the stream extraction operator pointing towards the variable."
                    },
                    {
                        "id": "cpp-u2-7",
                        "title": "std::string Header",
                        "type": "fill_blank",
                        "prompt": "Include the standard library for using string objects:",
                        "dialogText": "Chittu prepares text handling:",
                        "codeSnippet": "#include <_____>",
                        "options": [
                            "string",
                            "strings",
                            "cstring",
                            "text"
                        ],
                        "correctAnswer": "string",
                        "explanation": "#include <string> gives access to std::string."
                    },
                    {
                        "id": "cpp-u2-8",
                        "title": "Const Qualifier",
                        "type": "fill_blank",
                        "prompt": "Make MAX_chai an immutable constant of value 100:",
                        "dialogText": "Dr. Jhatka sets oven safety limit:",
                        "codeSnippet": "_____ int MAX_chai = 100;",
                        "options": [
                            "const",
                            "final",
                            "static",
                            "val"
                        ],
                        "correctAnswer": "const",
                        "explanation": "const prevents the variable value from being modified."
                    },
                    {
                        "id": "cpp-u2-9",
                        "title": "Type Casting",
                        "type": "choice",
                        "prompt": "How do you safely cast an int to a double in modern C++?",
                        "dialogText": "Calculate fractional division:",
                        "codeSnippet": "static_cast<double>(total) / count",
                        "options": [
                            "static_cast<double>(total)",
                            "(double)total",
                            "double(total)",
                            "convert<double>(total)"
                        ],
                        "correctAnswer": "static_cast<double>(total)",
                        "explanation": "static_cast<type>(expression) is the explicit, type-safe C++ cast."
                    },
                    {
                        "id": "cpp-u2-10",
                        "title": "Reading Full Line with getline",
                        "type": "fill_blank",
                        "prompt": "Read an entire line of text including spaces into string heroName:",
                        "dialogText": "Bittu enters his full title:",
                        "codeSnippet": "getline(std::cin, _____);",
                        "options": [
                            "heroName",
                            "string",
                            "text",
                            "line"
                        ],
                        "correctAnswer": "heroName",
                        "explanation": "getline(cin, str) reads an entire line including spaces until Enter."
                    }
                ]
            },
            {
                "unitNumber": 3,
                "isPaid": true,
                "title": "Unit 3: Operators & Decision Making",
                "desc": "Master arithmetic, relational comparisons, if-else chains, and switch-case!",
                "guide": "<h4>Unit 3: Conditionals</h4><p>Use <code>if (condition) { } else if { } else { }</code> for branching logic in C++.</p>",
                "lessons": [
                    {
                        "id": "cpp-u3-1",
                        "title": "Basic if Condition",
                        "type": "arrange",
                        "prompt": "Assemble if statement checking if chai > 0:",
                        "dialogText": "Bittu checks stock before ordering:",
                        "codeSnippet": null,
                        "blocks": [
                            "if (chai > 0) {",
                            "std::cout << \"Available!\";",
                            "}",
                            "then",
                            "fi"
                        ],
                        "correctOrder": [
                            "if (chai > 0) {",
                            "std::cout << \"Available!\";",
                            "}"
                        ],
                        "explanation": "C++ if statements wrap condition in parentheses and code in braces."
                    },
                    {
                        "id": "cpp-u3-2",
                        "title": "else Branch",
                        "type": "fill_blank",
                        "prompt": "Complete the else block when chai are 0:",
                        "dialogText": "Shop closed notice:",
                        "codeSnippet": "if (chai > 0) { eat(); } _____ { wait(); }",
                        "options": [
                            "else",
                            "otherwise",
                            "then",
                            "default"
                        ],
                        "correctAnswer": "else",
                        "explanation": "else executes when the preceding if condition is false."
                    },
                    {
                        "id": "cpp-u3-3",
                        "title": "else if Ladder",
                        "type": "choice",
                        "prompt": "Which syntax checks multiple conditions sequentially in C++?",
                        "dialogText": "Hawa Singh inspects threat level:",
                        "codeSnippet": "if ... else if ... else",
                        "options": [
                            "else if",
                            "elif",
                            "elseif",
                            "or if"
                        ],
                        "correctAnswer": "else if",
                        "explanation": "C++ uses \"else if\" with space."
                    },
                    {
                        "id": "cpp-u3-4",
                        "title": "Logical AND Operator",
                        "type": "fill_blank",
                        "prompt": "Check if hunger > 5 AND hasMoney is true:",
                        "dialogText": "Bittu buys snacks:",
                        "codeSnippet": "if (hunger > 5 _____ hasMoney) { buy(); }",
                        "options": [
                            "&&",
                            "and",
                            "&",
                            "AND"
                        ],
                        "correctAnswer": "&&",
                        "explanation": "&& is the logical AND operator in C++."
                    },
                    {
                        "id": "cpp-u3-5",
                        "title": "Logical OR Operator",
                        "type": "fill_blank",
                        "prompt": "Check if isMotu OR isPatlu is true:",
                        "dialogText": "Allow VIP entry to Furfuri heroes:",
                        "codeSnippet": "if (isMotu _____ isPatlu) { enter(); }",
                        "options": [
                            "||",
                            "or",
                            "|",
                            "OR"
                        ],
                        "correctAnswer": "||",
                        "explanation": "|| is the logical OR operator in C++."
                    },
                    {
                        "id": "cpp-u3-6",
                        "title": "Switch Statement Syntax",
                        "type": "arrange",
                        "prompt": "Assemble switch statement checking character choice:",
                        "dialogText": "Order by letter code:",
                        "codeSnippet": null,
                        "blocks": [
                            "switch (choice) {",
                            "case 'S':",
                            "orderchai();",
                            "break;",
                            "}"
                        ],
                        "correctOrder": [
                            "switch (choice) {",
                            "case 'S':",
                            "orderchai();",
                            "break;",
                            "}"
                        ],
                        "explanation": "switch tests integral/char expressions against case constants."
                    },
                    {
                        "id": "cpp-u3-7",
                        "title": "Switch Break Statement",
                        "type": "choice",
                        "prompt": "What occurs if break is omitted from a switch case?",
                        "dialogText": "Chittu warns of fall-through bugs:",
                        "codeSnippet": "case 1: doSomething(); // no break!",
                        "options": [
                            "Execution falls through into the next case",
                            "Program crashes",
                            "Compile error",
                            "Loop resets"
                        ],
                        "correctAnswer": "Execution falls through into the next case",
                        "explanation": "Omitting break causes execution to fall through into subsequent cases."
                    },
                    {
                        "id": "cpp-u3-8",
                        "title": "Switch Default Case",
                        "type": "fill_blank",
                        "prompt": "Specify fallback case in switch for invalid choices:",
                        "dialogText": "Handle unknown menu options:",
                        "codeSnippet": "default: cout << \"Invalid\"; _____",
                        "options": [
                            "break;",
                            "exit;",
                            "return;",
                            "stop;"
                        ],
                        "correctAnswer": "break;",
                        "explanation": "default handles unmatched cases in a switch."
                    },
                    {
                        "id": "cpp-u3-9",
                        "title": "Ternary Operator",
                        "type": "fill_blank",
                        "prompt": "Select \"Pass\" if score >= 40 else \"Fail\":",
                        "dialogText": "Chittu grades exams:",
                        "codeSnippet": "string res = (score >= 40) _____ \"Pass\" : \"Fail\";",
                        "options": [
                            "?",
                            ":",
                            "if",
                            "then"
                        ],
                        "correctAnswer": "?",
                        "explanation": "Ternary syntax: condition ? valTrue : valFalse."
                    },
                    {
                        "id": "cpp-u3-10",
                        "title": "Equality vs Assignment Bug",
                        "type": "choice",
                        "prompt": "What common bug occurs when typing if (x = 5) instead of if (x == 5)?",
                        "dialogText": "Dr. Jhatka debugs robot sensor logic:",
                        "codeSnippet": "if (x = 5)",
                        "options": [
                            "It assigns 5 to x and always evaluates to true (non-zero)",
                            "It checks equality",
                            "It throws a syntax error",
                            "It sets x to 0"
                        ],
                        "correctAnswer": "It assigns 5 to x and always evaluates to true (non-zero)",
                        "explanation": "= assigns whereas == compares equality."
                    }
                ]
            },
            {
                "unitNumber": 4,
                "isPaid": true,
                "title": "Unit 4: Loops & Iterations",
                "desc": "Master for loops, while loops, do-while loops, and break/continue control in C++!",
                "guide": "<h4>Unit 4: Loops</h4><p>Use <code>for (int i = 0; i &lt; n; i++)</code> for counted repetitions.</p>",
                "lessons": [
                    {
                        "id": "cpp-u4-1",
                        "title": "Standard for Loop",
                        "type": "arrange",
                        "prompt": "Assemble for loop running from i = 0 to i < 5:",
                        "dialogText": "Bittu counts 5 pushups:",
                        "codeSnippet": null,
                        "blocks": [
                            "for (int i = 0;",
                            "i < 5;",
                            "i++) {",
                            "cout << i << endl;",
                            "}"
                        ],
                        "correctOrder": [
                            "for (int i = 0;",
                            "i < 5;",
                            "i++) {",
                            "cout << i << endl;",
                            "}"
                        ],
                        "explanation": "for (init; condition; increment) controls loop execution."
                    },
                    {
                        "id": "cpp-u4-2",
                        "title": "While Loop Syntax",
                        "type": "fill_blank",
                        "prompt": "Execute loop while fuel > 0:",
                        "dialogText": "Dr. Jhatka helicopter flight loop:",
                        "codeSnippet": "_____ (fuel > 0) {\n  fly();\n  fuel--;\n}",
                        "options": [
                            "while",
                            "until",
                            "loop",
                            "for"
                        ],
                        "correctAnswer": "while",
                        "explanation": "while checks condition before each iteration."
                    },
                    {
                        "id": "cpp-u4-3",
                        "title": "Do-While Loop",
                        "type": "choice",
                        "prompt": "When is a do-while loop preferred over a standard while loop in C++?",
                        "dialogText": "Bittu interactive menu prompt:",
                        "codeSnippet": "do { showMenu(); } while (choice != 'Q');",
                        "options": [
                            "When the loop body must execute at least once before testing condition",
                            "When speed is 2x faster",
                            "When looping through strings",
                            "Never"
                        ],
                        "correctAnswer": "When the loop body must execute at least once before testing condition",
                        "explanation": "do-while evaluates the termination condition at the end of the block."
                    },
                    {
                        "id": "cpp-u4-4",
                        "title": "Loop Break Statement",
                        "type": "fill_blank",
                        "prompt": "Exit loop immediately when John is captured:",
                        "dialogText": "Hawa Singh ends patrol:",
                        "codeSnippet": "if (caughtJohn) {\n  _____;\n}",
                        "options": [
                            "break",
                            "exit",
                            "stop",
                            "return"
                        ],
                        "correctAnswer": "break",
                        "explanation": "break terminates the enclosing loop immediately."
                    },
                    {
                        "id": "cpp-u4-5",
                        "title": "Loop Continue Statement",
                        "type": "choice",
                        "prompt": "What does the continue statement do in a C++ loop?",
                        "dialogText": "Skip cold chai in frying loop:",
                        "codeSnippet": "if (isCold) continue;",
                        "options": [
                            "Skips remaining statements in current iteration and starts next",
                            "Exits program",
                            "Restarts loop from 0",
                            "Breaks the loop"
                        ],
                        "correctAnswer": "Skips remaining statements in current iteration and starts next",
                        "explanation": "continue skips the rest of the current iteration."
                    },
                    {
                        "id": "cpp-u4-6",
                        "title": "Range-Based for Loop",
                        "type": "arrange",
                        "prompt": "Assemble C++11 range-based for loop over vector numbers:",
                        "dialogText": "Chittu iterates cleanly over elements:",
                        "codeSnippet": null,
                        "blocks": [
                            "for (int num :",
                            "numbers) {",
                            "cout << num << \" \";",
                            "}",
                            "in"
                        ],
                        "correctOrder": [
                            "for (int num :",
                            "numbers) {",
                            "cout << num << \" \";",
                            "}"
                        ],
                        "explanation": "Range-based for (type var : collection) iterates smoothly over containers."
                    },
                    {
                        "id": "cpp-u4-7",
                        "title": "Increment Operators",
                        "type": "choice",
                        "prompt": "What is the difference between ++i (prefix) and i++ (postfix)?",
                        "dialogText": "Chittu explains expression evaluation:",
                        "codeSnippet": "++i vs i++",
                        "options": [
                            "++i increments and returns the new value; i++ returns original value then increments",
                            "They are completely identical in all expressions",
                            "i++ is only for floats",
                            "++i is invalid in C++"
                        ],
                        "correctAnswer": "++i increments and returns the new value; i++ returns original value then increments",
                        "explanation": "Prefix increments before evaluation; postfix increments after evaluation."
                    },
                    {
                        "id": "cpp-u4-8",
                        "title": "Nested Loops for 2D Grid",
                        "type": "fill_blank",
                        "prompt": "Complete outer loop for row index r from 0 to 4:",
                        "dialogText": "Draw 5x5 Furfuri grid:",
                        "codeSnippet": "for (int r = 0; r < 5; r_____) {\n  for (int c = 0; c < 5; c++) {}\n}",
                        "options": [
                            "++",
                            "+= 1",
                            "+ 1",
                            "next"
                        ],
                        "correctAnswer": "++",
                        "explanation": "r++ increments outer loop counter."
                    },
                    {
                        "id": "cpp-u4-9",
                        "title": "Infinite While Loop",
                        "type": "fill_blank",
                        "prompt": "Create an intentional server listen loop running forever:",
                        "dialogText": "Furfuri radio station broadcast loop:",
                        "codeSnippet": "while (_____) {\n  broadcast();\n}",
                        "options": [
                            "true",
                            "1",
                            "always",
                            "loop"
                        ],
                        "correctAnswer": "true",
                        "explanation": "while (true) runs indefinitely until break or exit."
                    },
                    {
                        "id": "cpp-u4-10",
                        "title": "Accumulator Sum",
                        "type": "fill_blank",
                        "prompt": "Add current element x to total sum variable:",
                        "dialogText": "Chittu sums total bills:",
                        "codeSnippet": "total _____ x;",
                        "options": [
                            "+=",
                            "=",
                            "-=",
                            "*="
                        ],
                        "correctAnswer": "+=",
                        "explanation": "total += x is shorthand for total = total + x."
                    }
                ]
            },
            {
                "unitNumber": 5,
                "isPaid": true,
                "title": "Unit 5: Functions & Pass by Reference",
                "desc": "Master return types, parameters, pass-by-value vs pass-by-reference (&), and overloading!",
                "guide": "<h4>Unit 5: Functions</h4><p>Pass large structures or modify caller arguments using references: <code>void swap(int &amp;a, int &amp;b);</code>.</p>",
                "lessons": [
                    {
                        "id": "cpp-u5-1",
                        "title": "Function Declaration",
                        "type": "arrange",
                        "prompt": "Assemble a function that takes int chai and returns total calories:",
                        "dialogText": "Calculate Bittu energy intake:",
                        "codeSnippet": null,
                        "blocks": [
                            "int getCalories(int chai) {",
                            "return chai * 250;",
                            "}",
                            "def",
                            "function"
                        ],
                        "correctOrder": [
                            "int getCalories(int chai) {",
                            "return chai * 250;",
                            "}"
                        ],
                        "explanation": "Function declaration starts with return type followed by name and parameter list."
                    },
                    {
                        "id": "cpp-u5-2",
                        "title": "Void Return Type",
                        "type": "fill_blank",
                        "prompt": "Specify return type for function that does not return any value:",
                        "dialogText": "Hawa Singh sounds police siren:",
                        "codeSnippet": "_____ soundSiren() {\n  cout << \"WEE WOO!\";\n}",
                        "options": [
                            "void",
                            "null",
                            "empty",
                            "none"
                        ],
                        "correctAnswer": "void",
                        "explanation": "void indicates that the function does not return a value."
                    },
                    {
                        "id": "cpp-u5-3",
                        "title": "Function Prototype",
                        "type": "choice",
                        "prompt": "Why are function prototypes placed above main() in C++?",
                        "dialogText": "Dr. Jhatka organizes multi-function files:",
                        "codeSnippet": "void calculateEnergy(double mass);",
                        "options": [
                            "To inform the compiler about function signature before its actual definition",
                            "To allocate heap memory",
                            "To speed up CPU clock",
                            "Prototypes are optional and ignored"
                        ],
                        "correctAnswer": "To inform the compiler about function signature before its actual definition",
                        "explanation": "Prototypes declare function existence allowing calls before definition."
                    },
                    {
                        "id": "cpp-u5-4",
                        "title": "Pass by Value",
                        "type": "choice",
                        "prompt": "What happens to the original caller variable in pass-by-value: void addOne(int x) { x++; }?",
                        "dialogText": "Chittu tests variable mutation:",
                        "codeSnippet": "addOne(a)",
                        "options": [
                            "The original variable a is unchanged because a copy was modified",
                            "The original variable a is incremented",
                            "Compiler error",
                            "Memory leak"
                        ],
                        "correctAnswer": "The original variable a is unchanged because a copy was modified",
                        "explanation": "Pass by value copies the argument into function local parameter."
                    },
                    {
                        "id": "cpp-u5-5",
                        "title": "Pass by Reference with &",
                        "type": "arrange",
                        "prompt": "Assemble a swap function that modifies caller variables directly using references (&):",
                        "dialogText": "Swap Bittu chai plate with Chittu tea cup:",
                        "codeSnippet": null,
                        "blocks": [
                            "void swap(int &a,",
                            "int &b) {",
                            "int temp = a; a = b; b = temp;",
                            "}",
                            "ref"
                        ],
                        "correctOrder": [
                            "void swap(int &a,",
                            "int &b) {",
                            "int temp = a; a = b; b = temp;",
                            "}"
                        ],
                        "explanation": "& in parameter type binds reference to caller original variable."
                    },
                    {
                        "id": "cpp-u5-6",
                        "title": "Const Reference for Efficiency",
                        "type": "choice",
                        "prompt": "Why pass large strings by const reference: const std::string &text?",
                        "dialogText": "Dr. Jhatka optimizes memory bandwidth:",
                        "codeSnippet": "void inspect(const string &s)",
                        "options": [
                            "Avoids expensive string copy while preventing accidental modification",
                            "Makes string editable",
                            "Converts string to uppercase",
                            "Allows multiple returns"
                        ],
                        "correctAnswer": "Avoids expensive string copy while preventing accidental modification",
                        "explanation": "const & avoids copying overhead while ensuring read-only safety."
                    },
                    {
                        "id": "cpp-u5-7",
                        "title": "Default Argument Values",
                        "type": "fill_blank",
                        "prompt": "Set default value for chaiCount to 2 in function header:",
                        "dialogText": "Default order size:",
                        "codeSnippet": "void order(int chaiCount = _____);",
                        "options": [
                            "2",
                            "0",
                            "null",
                            "void"
                        ],
                        "correctAnswer": "2",
                        "explanation": "Default parameter values apply when caller omits the argument."
                    },
                    {
                        "id": "cpp-u5-8",
                        "title": "Function Overloading",
                        "type": "choice",
                        "prompt": "What is function overloading in C++?",
                        "dialogText": "Chittu calculates area for circles and rectangles:",
                        "codeSnippet": "area(radius) vs area(width, height)",
                        "options": [
                            "Multiple functions with the same name but different parameter signatures",
                            "A function that runs infinitely",
                            "A function with multiple return types",
                            "Calling a function inside itself"
                        ],
                        "correctAnswer": "Multiple functions with the same name but different parameter signatures",
                        "explanation": "Overloaded functions share a name but differ in number or types of parameters."
                    },
                    {
                        "id": "cpp-u5-9",
                        "title": "Inline Functions",
                        "type": "fill_blank",
                        "prompt": "Add keyword suggesting compiler substitute function body at call site for speed:",
                        "dialogText": "Dr. Jhatka micro-optimization:",
                        "codeSnippet": "_____ int min(int a, int b) { return a < b ? a : b; }",
                        "options": [
                            "inline",
                            "fast",
                            "macro",
                            "direct"
                        ],
                        "correctAnswer": "inline",
                        "explanation": "inline suggests compiler replace call with function body to eliminate call overhead."
                    },
                    {
                        "id": "cpp-u5-10",
                        "title": "Recursive Function Base Case",
                        "type": "choice",
                        "prompt": "What happens if a recursive function is missing a base condition?",
                        "dialogText": "Calculate factorial recursively:",
                        "codeSnippet": "factorial(n)",
                        "options": [
                            "Infinite recursion leading to a stack overflow crash",
                            "Returns 0",
                            "Compiles with warning",
                            "Runs once only"
                        ],
                        "correctAnswer": "Infinite recursion leading to a stack overflow crash",
                        "explanation": "Without a base case, recursion consumes all call stack memory (stack overflow)."
                    }
                ]
            },
            {
                "unitNumber": 6,
                "isPaid": true,
                "title": "Unit 6: Arrays & Dynamic std::vector",
                "desc": "Master fixed arrays, std::vector, push_back(), size(), and dynamic resizing!",
                "guide": "<h4>Unit 6: Vectors</h4><p>Use <code>#include &lt;vector&gt;</code> for dynamic resizable arrays in C++.</p>",
                "lessons": [
                    {
                        "id": "cpp-u6-1",
                        "title": "Fixed Array Declaration",
                        "type": "arrange",
                        "prompt": "Assemble declaration of fixed array holding 5 integers:",
                        "dialogText": "Bittu stores 5 chai ratings:",
                        "codeSnippet": null,
                        "blocks": [
                            "int ratings[5] =",
                            "{5, 4, 5, 5, 4};",
                            "array<int>",
                            "dim",
                            "int[]"
                        ],
                        "correctOrder": [
                            "int ratings[5] =",
                            "{5, 4, 5, 5, 4};"
                        ],
                        "explanation": "int arr[N] declares fixed array of size N in C++."
                    },
                    {
                        "id": "cpp-u6-2",
                        "title": "Array Zero Indexing",
                        "type": "choice",
                        "prompt": "Which index accesses the third element in an array arr?",
                        "dialogText": "Chittu checks index formula:",
                        "codeSnippet": "arr[index]",
                        "options": [
                            "arr[2]",
                            "arr[3]",
                            "arr[1]",
                            "arr[0]"
                        ],
                        "correctAnswer": "arr[2]",
                        "explanation": "Zero-based indexing means element 1 is at [0], 2 is at [1], 3 is at [2]."
                    },
                    {
                        "id": "cpp-u6-3",
                        "title": "Including Vector Header",
                        "type": "fill_blank",
                        "prompt": "Include the standard C++ vector container library:",
                        "dialogText": "Chittu prepares dynamic array collection:",
                        "codeSnippet": "#include <_____>",
                        "options": [
                            "vector",
                            "vectors",
                            "array",
                            "list"
                        ],
                        "correctAnswer": "vector",
                        "explanation": "#include <vector> provides std::vector container."
                    },
                    {
                        "id": "cpp-u6-4",
                        "title": "Declaring std::vector",
                        "type": "arrange",
                        "prompt": "Assemble declaration of empty vector of integers:",
                        "dialogText": "Bittu creates expandable snack cart:",
                        "codeSnippet": null,
                        "blocks": [
                            "std::vector<int>",
                            "chai;",
                            "list",
                            "new",
                            "array"
                        ],
                        "correctOrder": [
                            "std::vector<int>",
                            "chai;"
                        ],
                        "explanation": "std::vector<T> declares dynamic vector holding elements of type T."
                    },
                    {
                        "id": "cpp-u6-5",
                        "title": "Adding Element with push_back",
                        "type": "fill_blank",
                        "prompt": "Append price 25 to the end of prices vector:",
                        "dialogText": "Add snack price:",
                        "codeSnippet": "prices._____(25);",
                        "options": [
                            "push_back",
                            "add",
                            "append",
                            "insert"
                        ],
                        "correctAnswer": "push_back",
                        "explanation": ".push_back() appends an element to the end of a vector."
                    },
                    {
                        "id": "cpp-u6-6",
                        "title": "Vector Size Method",
                        "type": "fill_blank",
                        "prompt": "Get current number of elements in the vector:",
                        "dialogText": "Hawa Singh counts total captured suspects:",
                        "codeSnippet": "int total = suspects._____();",
                        "options": [
                            "size",
                            "length",
                            "count",
                            "capacity"
                        ],
                        "correctAnswer": "size",
                        "explanation": ".size() returns the number of elements currently stored."
                    },
                    {
                        "id": "cpp-u6-7",
                        "title": "Vector at() vs [] Indexing",
                        "type": "choice",
                        "prompt": "Why is vec.at(i) safer than vec[i]?",
                        "dialogText": "Chittu explains bounds checking:",
                        "codeSnippet": "vec.at(i) vs vec[i]",
                        "options": [
                            "vec.at(i) performs bounds checking and throws std::out_of_range exception",
                            "vec.at(i) is faster",
                            "vec[i] is deprecated",
                            "vec.at(i) is for strings only"
                        ],
                        "correctAnswer": "vec.at(i) performs bounds checking and throws std::out_of_range exception",
                        "explanation": ".at() guarantees bounds checking against out-of-range memory access."
                    },
                    {
                        "id": "cpp-u6-8",
                        "title": "Vector pop_back Method",
                        "type": "fill_blank",
                        "prompt": "Remove the last element from vector:",
                        "dialogText": "Bittu eats the last chai from cart:",
                        "codeSnippet": "chai._____();",
                        "options": [
                            "pop_back",
                            "pop",
                            "removeLast",
                            "delete"
                        ],
                        "correctAnswer": "pop_back",
                        "explanation": ".pop_back() removes the last element from the vector."
                    },
                    {
                        "id": "cpp-u6-9",
                        "title": "Vector clear Method",
                        "type": "choice",
                        "prompt": "What does vec.clear() do to a vector?",
                        "dialogText": "Clean the plate after dinner:",
                        "codeSnippet": "chai.clear();",
                        "options": [
                            "Removes all elements, reducing size to 0",
                            "Deletes vector from RAM",
                            "Fills vector with zeros",
                            "Reverses elements"
                        ],
                        "correctAnswer": "Removes all elements, reducing size to 0",
                        "explanation": ".clear() empties the vector completely."
                    },
                    {
                        "id": "cpp-u6-10",
                        "title": "Vector empty Method",
                        "type": "fill_blank",
                        "prompt": "Check if inventory vector has zero elements:",
                        "dialogText": "Chittu alerts Bittu if plate is empty:",
                        "codeSnippet": "if (chai._____()) {\n  cout << \"Plate is empty!\";\n}",
                        "options": [
                            "empty",
                            "isEmpty",
                            "size == 0",
                            "blank"
                        ],
                        "correctAnswer": "empty",
                        "explanation": ".empty() returns true if size() is 0."
                    }
                ]
            },
            {
                "unitNumber": 7,
                "isPaid": true,
                "title": "Unit 7: Pointers, Addresses & Memory",
                "desc": "Master & address-of, * dereference, nullptr, dynamic new/delete, and memory safety!",
                "guide": "<h4>Unit 7: Pointers</h4><p>Pointers hold memory addresses. Use <code>&amp;</code> to get address, <code>*</code> to dereference.</p>",
                "lessons": [
                    {
                        "id": "cpp-u7-1",
                        "title": "Address-of Operator (&)",
                        "type": "fill_blank",
                        "prompt": "Get memory address of variable chaiCount:",
                        "dialogText": "Dr. Jhatka locates memory cell:",
                        "codeSnippet": "int* ptr = _____chaiCount;",
                        "options": [
                            "&",
                            "*",
                            "@",
                            "address"
                        ],
                        "correctAnswer": "&",
                        "explanation": "& retrieves the hexadecimal memory address of a variable."
                    },
                    {
                        "id": "cpp-u7-2",
                        "title": "Pointer Declaration",
                        "type": "arrange",
                        "prompt": "Assemble pointer ptr pointing to integer value:",
                        "dialogText": "Hawa Singh points to suspect record:",
                        "codeSnippet": null,
                        "blocks": [
                            "int val = 42;",
                            "int* ptr =",
                            "&val;",
                            "ref",
                            "pointer"
                        ],
                        "correctOrder": [
                            "int val = 42;",
                            "int* ptr =",
                            "&val;"
                        ],
                        "explanation": "int* ptr declares a pointer capable of holding an int address."
                    },
                    {
                        "id": "cpp-u7-3",
                        "title": "Dereference Operator (*)",
                        "type": "fill_blank",
                        "prompt": "Read the value stored at the address ptr points to:",
                        "dialogText": "Bittu accesses the chai in memory:",
                        "codeSnippet": "int eaten = _____ptr;",
                        "options": [
                            "*",
                            "&",
                            "@",
                            "val"
                        ],
                        "correctAnswer": "*",
                        "explanation": "Dereferencing (*ptr) accesses the actual value at the pointed address."
                    },
                    {
                        "id": "cpp-u7-4",
                        "title": "Null Pointer in C++11",
                        "type": "choice",
                        "prompt": "What is the modern, type-safe null pointer literal in C++?",
                        "dialogText": "Chittu initializes an empty pointer:",
                        "codeSnippet": "int* ptr = nullptr;",
                        "options": [
                            "nullptr",
                            "NULL",
                            "0",
                            "nil"
                        ],
                        "correctAnswer": "nullptr",
                        "explanation": "nullptr is the dedicated type-safe null pointer constant in modern C++."
                    },
                    {
                        "id": "cpp-u7-5",
                        "title": "Modifying Value via Pointer",
                        "type": "arrange",
                        "prompt": "Update value of secret to 100 through pointer ptr:",
                        "dialogText": "Hawa Singh updates evidence value:",
                        "codeSnippet": null,
                        "blocks": [
                            "*ptr =",
                            "100;",
                            "&ptr = 100;",
                            "ptr = 100;",
                            "val"
                        ],
                        "correctOrder": [
                            "*ptr =",
                            "100;"
                        ],
                        "explanation": "Assigning to *ptr mutates the underlying variable in place."
                    },
                    {
                        "id": "cpp-u7-6",
                        "title": "Dynamic Memory Allocation (new)",
                        "type": "fill_blank",
                        "prompt": "Allocate a single integer on heap memory:",
                        "dialogText": "Dr. Jhatka allocates memory for new gadget:",
                        "codeSnippet": "int* p = _____ int(50);",
                        "options": [
                            "new",
                            "malloc",
                            "alloc",
                            "create"
                        ],
                        "correctAnswer": "new",
                        "explanation": "The \"new\" operator dynamically allocates memory on the heap."
                    },
                    {
                        "id": "cpp-u7-7",
                        "title": "Deallocation with delete",
                        "type": "fill_blank",
                        "prompt": "Free heap memory pointed to by p to prevent memory leaks:",
                        "dialogText": "Clean up heap RAM:",
                        "codeSnippet": "_____ p;",
                        "options": [
                            "delete",
                            "free",
                            "release",
                            "destroy"
                        ],
                        "correctAnswer": "delete",
                        "explanation": "The \"delete\" operator deallocates heap memory allocated with new."
                    },
                    {
                        "id": "cpp-u7-8",
                        "title": "Dynamic Array Allocation",
                        "type": "arrange",
                        "prompt": "Allocate an array of 10 integers on heap:",
                        "dialogText": "Bittu reserves memory for 10 chai:",
                        "codeSnippet": null,
                        "blocks": [
                            "int* arr =",
                            "new int[10];",
                            "malloc",
                            "calloc",
                            "dim"
                        ],
                        "correctOrder": [
                            "int* arr =",
                            "new int[10];"
                        ],
                        "explanation": "new type[size] allocates a dynamic array on the heap."
                    },
                    {
                        "id": "cpp-u7-9",
                        "title": "Deleting Dynamic Array (delete[])",
                        "type": "choice",
                        "prompt": "How must an array allocated with new int[N] be deallocated?",
                        "dialogText": "Clean up dynamic array safely:",
                        "codeSnippet": "delete[] arr;",
                        "options": [
                            "delete[] arr;",
                            "delete arr;",
                            "free(arr);",
                            "arr.delete();"
                        ],
                        "correctAnswer": "delete[] arr;",
                        "explanation": "Arrays allocated with new[] must strictly be released with delete[]."
                    },
                    {
                        "id": "cpp-u7-10",
                        "title": "Dangling Pointer Danger",
                        "type": "choice",
                        "prompt": "What is a \"dangling pointer\" in C++?",
                        "dialogText": "Dr. Jhatka warns the coding apprentice:",
                        "codeSnippet": "delete ptr; // ptr still points to old memory!",
                        "options": [
                            "A pointer pointing to deallocated memory that has already been freed",
                            "A null pointer",
                            "A pointer to const",
                            "A pointer inside a loop"
                        ],
                        "correctAnswer": "A pointer pointing to deallocated memory that has already been freed",
                        "explanation": "Dangling pointers point to invalid freed addresses and cause undefined behavior."
                    }
                ]
            },
            {
                "unitNumber": 8,
                "isPaid": true,
                "title": "Unit 8: Strings & Character Manipulation",
                "desc": "Master std::string methods, length(), substr(), find(), and character inspection!",
                "guide": "<h4>Unit 8: C++ Strings</h4><p>Use <code>std::string</code> for safe text manipulation. Access methods with dot notation.</p>",
                "lessons": [
                    {
                        "id": "cpp-u8-1",
                        "title": "String Concatenation with +",
                        "type": "arrange",
                        "prompt": "Assemble string concatenation of \"Bittu \" and \"Chittu\":",
                        "dialogText": "Join the names of the two heroes:",
                        "codeSnippet": null,
                        "blocks": [
                            "std::string team =",
                            "\"Bittu \" +",
                            "\"Chittu\";",
                            "join",
                            "concat"
                        ],
                        "correctOrder": [
                            "std::string team =",
                            "\"Bittu \" +",
                            "\"Chittu\";"
                        ],
                        "explanation": "The + operator concatenates std::string objects in C++."
                    },
                    {
                        "id": "cpp-u8-2",
                        "title": "String Length Method",
                        "type": "fill_blank",
                        "prompt": "Get number of characters in heroName string:",
                        "dialogText": "Chittu measures name character count:",
                        "codeSnippet": "int len = heroName._____();",
                        "options": [
                            "length",
                            "size()",
                            "count",
                            "sizeof"
                        ],
                        "correctAnswer": "length",
                        "explanation": ".length() (or .size()) returns string character count."
                    },
                    {
                        "id": "cpp-u8-3",
                        "title": "String Character Indexing",
                        "type": "fill_blank",
                        "prompt": "Read first character of string password:",
                        "dialogText": "Hawa Singh verifies first letter:",
                        "codeSnippet": "char first = password[_____];",
                        "options": [
                            "0",
                            "1",
                            "first",
                            "-1"
                        ],
                        "correctAnswer": "0",
                        "explanation": "Strings are zero-indexed; the first character is at [0]."
                    },
                    {
                        "id": "cpp-u8-4",
                        "title": "String Substring (substr)",
                        "type": "choice",
                        "prompt": "What does s.substr(0, 4) return on string \"Turkpur\"?",
                        "dialogText": "Extract city prefix:",
                        "codeSnippet": "s.substr(0, 4)",
                        "options": [
                            "\"Furf\"",
                            "\"Furfuri\"",
                            "\"Nagar\"",
                            "\"urfu\""
                        ],
                        "correctAnswer": "\"Furf\"",
                        "explanation": "s.substr(start, length) extracts 4 characters starting at index 0."
                    },
                    {
                        "id": "cpp-u8-5",
                        "title": "String find Method",
                        "type": "fill_blank",
                        "prompt": "Search for position of \"John\" inside suspectList string:",
                        "dialogText": "Hawa Singh tracks the criminal Don:",
                        "codeSnippet": "size_t pos = suspectList._____(\"John\");",
                        "options": [
                            "find",
                            "search",
                            "indexOf",
                            "locate"
                        ],
                        "correctAnswer": "find",
                        "explanation": ".find(str) returns starting index of substring or std::string::npos."
                    },
                    {
                        "id": "cpp-u8-6",
                        "title": "string::npos Constant",
                        "type": "choice",
                        "prompt": "What does std::string::npos represent when returned by str.find()?",
                        "dialogText": "Check if search failed:",
                        "codeSnippet": "if (pos == string::npos)",
                        "options": [
                            "Substring was not found in string",
                            "Position 0",
                            "End of string reached",
                            "String is empty"
                        ],
                        "correctAnswer": "Substring was not found in string",
                        "explanation": "string::npos is returned when the target substring is not found."
                    },
                    {
                        "id": "cpp-u8-7",
                        "title": "Appends with +=",
                        "type": "fill_blank",
                        "prompt": "Append \" chai\" to order string using += operator:",
                        "dialogText": "Bittu adds extra snack to order:",
                        "codeSnippet": "order _____ \" chai\";",
                        "options": [
                            "+=",
                            "=+",
                            "++",
                            "+"
                        ],
                        "correctAnswer": "+=",
                        "explanation": "+= appends text to the existing string in place."
                    },
                    {
                        "id": "cpp-u8-8",
                        "title": "Character isdigit Function",
                        "type": "choice",
                        "prompt": "Which header provides character check functions like isdigit(), isalpha(), toupper()?",
                        "dialogText": "Validate input characters:",
                        "codeSnippet": "isdigit(c)",
                        "options": [
                            "<cctype>",
                            "<cstring>",
                            "<iostream>",
                            "<algorithm>"
                        ],
                        "correctAnswer": "<cctype>",
                        "explanation": "<cctype> provides character classification functions."
                    },
                    {
                        "id": "cpp-u8-9",
                        "title": "Converting String to Integer (stoi)",
                        "type": "fill_blank",
                        "prompt": "Convert numeric string \"150\" into int count:",
                        "dialogText": "Convert price text to integer:",
                        "codeSnippet": "int count = std::_____(\"150\");",
                        "options": [
                            "stoi",
                            "toInt",
                            "atoi",
                            "parseInt"
                        ],
                        "correctAnswer": "stoi",
                        "explanation": "std::stoi() converts string to signed integer in C++11."
                    },
                    {
                        "id": "cpp-u8-10",
                        "title": "Converting Number to String (to_string)",
                        "type": "fill_blank",
                        "prompt": "Convert integer 99 into a string:",
                        "dialogText": "Format score as text:",
                        "codeSnippet": "string s = std::_____(99);",
                        "options": [
                            "to_string",
                            "str",
                            "format",
                            "convert"
                        ],
                        "correctAnswer": "to_string",
                        "explanation": "std::to_string() converts numbers to std::string."
                    }
                ]
            },
            {
                "unitNumber": 9,
                "isPaid": true,
                "title": "Unit 9: Object-Oriented C++ (Classes & Objects)",
                "desc": "Master classes, private/public access, constructors, methods, and encapsulation!",
                "guide": "<h4>Unit 9: C++ Classes</h4><p>Classes encapsulate state and behavior. Semicolon after class definition is mandatory: <code>class Hero { };</code>.</p>",
                "lessons": [
                    {
                        "id": "cpp-u9-1",
                        "title": "Class Declaration Syntax",
                        "type": "arrange",
                        "prompt": "Assemble basic class definition for Hero with mandatory semicolon:",
                        "dialogText": "Create Hero class model:",
                        "codeSnippet": null,
                        "blocks": [
                            "class Hero {",
                            "public:",
                            "std::string name;",
                            "};",
                            "end class"
                        ],
                        "correctOrder": [
                            "class Hero {",
                            "public:",
                            "std::string name;",
                            "};"
                        ],
                        "explanation": "C++ classes require a terminating semicolon after closing brace };."
                    },
                    {
                        "id": "cpp-u9-2",
                        "title": "Public vs Private Access",
                        "type": "choice",
                        "prompt": "What is the default access specifier for members of a class in C++?",
                        "dialogText": "Chittu explains data protection in classes:",
                        "codeSnippet": "class Secret { int pin; };",
                        "options": [
                            "private",
                            "public",
                            "protected",
                            "package"
                        ],
                        "correctAnswer": "private",
                        "explanation": "Members of a C++ class are private by default (unlike struct which is public)."
                    },
                    {
                        "id": "cpp-u9-3",
                        "title": "Constructor Definition",
                        "type": "arrange",
                        "prompt": "Assemble constructor initializing hero name:",
                        "dialogText": "Initialize Bittu character on instantiation:",
                        "codeSnippet": null,
                        "blocks": [
                            "Hero(std::string n) {",
                            "name = n;",
                            "}",
                            "void Hero()",
                            "init()"
                        ],
                        "correctOrder": [
                            "Hero(std::string n) {",
                            "name = n;",
                            "}"
                        ],
                        "explanation": "Constructors have the exact same name as class with no return type."
                    },
                    {
                        "id": "cpp-u9-4",
                        "title": "Instantiating an Object",
                        "type": "fill_blank",
                        "prompt": "Create Hero object named motu passing \"Bittu\" to constructor:",
                        "dialogText": "Bring Bittu to life in memory:",
                        "codeSnippet": "Hero motu(\"_____\");",
                        "options": [
                            "Bittu",
                            "name",
                            "Hero",
                            "new"
                        ],
                        "correctAnswer": "Bittu",
                        "explanation": "Hero motu(\"Bittu\") instantiates an automatic object on the stack."
                    },
                    {
                        "id": "cpp-u9-5",
                        "title": "Calling Object Method",
                        "type": "fill_blank",
                        "prompt": "Call eatchai() method on motu instance using dot operator:",
                        "dialogText": "Trigger snack eating action:",
                        "codeSnippet": "motu._____();",
                        "options": [
                            "eatchai",
                            "eat",
                            "action",
                            "run"
                        ],
                        "correctAnswer": "eatchai",
                        "explanation": "Dot operator (.) calls member methods on object instances."
                    },
                    {
                        "id": "cpp-u9-6",
                        "title": "Arrow Operator (->) for Pointers",
                        "type": "choice",
                        "prompt": "When is the arrow operator (->) used instead of dot (.)?",
                        "dialogText": "Dr. Jhatka inspects pointer to gadget:",
                        "codeSnippet": "ptr->activate();",
                        "options": [
                            "When accessing members through a pointer to an object (*ptr).method()",
                            "Only inside constructors",
                            "Only for static methods",
                            "Never"
                        ],
                        "correctAnswer": "When accessing members through a pointer to an object (*ptr).method()",
                        "explanation": "ptr->member is shorthand syntax for (*ptr).member."
                    },
                    {
                        "id": "cpp-u9-7",
                        "title": "Getter Method Encapsulation",
                        "type": "arrange",
                        "prompt": "Assemble getter method returning private health attribute:",
                        "dialogText": "Safe read-only access to health:",
                        "codeSnippet": null,
                        "blocks": [
                            "int getHealth() const {",
                            "return health;",
                            "}",
                            "setHealth",
                            "void"
                        ],
                        "correctOrder": [
                            "int getHealth() const {",
                            "return health;",
                            "}"
                        ],
                        "explanation": "Getters return private member values; const marks method as non-mutating."
                    },
                    {
                        "id": "cpp-u9-8",
                        "title": "The this Pointer",
                        "type": "choice",
                        "prompt": "What does the \"this\" pointer represent inside a member method?",
                        "dialogText": "Chittu explains self-referencing:",
                        "codeSnippet": "this->name = name;",
                        "options": [
                            "A pointer to the current calling object instance",
                            "The parent class",
                            "The compiler instance",
                            "A null pointer"
                        ],
                        "correctAnswer": "A pointer to the current calling object instance",
                        "explanation": "\"this\" holds the address of the specific object on which method was invoked."
                    },
                    {
                        "id": "cpp-u9-9",
                        "title": "Destructor Syntax",
                        "type": "fill_blank",
                        "prompt": "Which symbol prefixes a class destructor in C++?",
                        "dialogText": "Dr. Jhatka cleans up robot resources on destruction:",
                        "codeSnippet": "_____Robot() {\n  // cleanup\n}",
                        "options": [
                            "~",
                            "!",
                            "#",
                            "^"
                        ],
                        "correctAnswer": "~",
                        "explanation": "Tilde (~) prefixes the destructor (~ClassName)."
                    },
                    {
                        "id": "cpp-u9-10",
                        "title": "Basic Inheritance with :",
                        "type": "fill_blank",
                        "prompt": "Make PoliceOfficer class inherit publicly from Hero:",
                        "dialogText": "Hawa Singh inherits Hero traits:",
                        "codeSnippet": "class PoliceOfficer : _____ Hero {\n  // extra traits\n};",
                        "options": [
                            "public",
                            "extends",
                            "implements",
                            "inherit"
                        ],
                        "correctAnswer": "public",
                        "explanation": "class Derived : public Base sets up public inheritance."
                    }
                ]
            },
            {
                "unitNumber": 10,
                "isPaid": true,
                "title": "Unit 10: Data Structures & Algorithms in C++",
                "desc": "Master std::stack, std::queue, binary search, and Big-O efficiency with Bittu & Chittu!",
                "guide": "<h4>Unit 10: C++ DSA Mastery</h4><p>Master standard library containers like <code>std::stack</code> (LIFO) and <code>std::queue</code> (FIFO).</p>",
                "lessons": [
                    {
                        "id": "cpp-u10-1",
                        "title": "Stack Container (LIFO)",
                        "type": "choice",
                        "prompt": "What principle does std::stack operate on?",
                        "dialogText": "chai plate stack in Furfuri canteen:",
                        "codeSnippet": "std::stack<chai>",
                        "options": [
                            "LIFO (Last In, First Out)",
                            "FIFO (First In, First Out)",
                            "Random Access",
                            "Sorted Order"
                        ],
                        "correctAnswer": "LIFO (Last In, First Out)",
                        "explanation": "Stacks operate on Last-In, First-Out (top element is removed first)."
                    },
                    {
                        "id": "cpp-u10-2",
                        "title": "Stack Push & Top",
                        "type": "arrange",
                        "prompt": "Assemble code pushing 100 onto stack s and reading top:",
                        "dialogText": "Chittu pushes snack calorie record:",
                        "codeSnippet": null,
                        "blocks": [
                            "s.push(100);",
                            "int t =",
                            "s.top();",
                            "s.pop();",
                            "get()"
                        ],
                        "correctOrder": [
                            "s.push(100);",
                            "int t =",
                            "s.top();"
                        ],
                        "explanation": "s.push() puts item on top, s.top() reads current top element."
                    },
                    {
                        "id": "cpp-u10-3",
                        "title": "Queue Container (FIFO)",
                        "type": "choice",
                        "prompt": "What principle does std::queue operate on?",
                        "dialogText": "Customer queue waiting for hot chai:",
                        "codeSnippet": "std::queue<Customer>",
                        "options": [
                            "FIFO (First In, First Out)",
                            "LIFO (Last In, First Out)",
                            "Priority Order",
                            "Binary Tree"
                        ],
                        "correctAnswer": "FIFO (First In, First Out)",
                        "explanation": "Queues process items First-In, First-Out (front element leaves first)."
                    },
                    {
                        "id": "cpp-u10-4",
                        "title": "Queue Front Method",
                        "type": "fill_blank",
                        "prompt": "Read first customer at the front of queue without removing:",
                        "dialogText": "Serve first customer:",
                        "codeSnippet": "Customer c = q._____();",
                        "options": [
                            "front",
                            "top",
                            "first",
                            "peek"
                        ],
                        "correctAnswer": "front",
                        "explanation": ".front() accesses first element in a queue."
                    },
                    {
                        "id": "cpp-u10-5",
                        "title": "Binary Search Prerequisite",
                        "type": "choice",
                        "prompt": "What is the strict prerequisite before running Binary Search on an array or vector?",
                        "dialogText": "Chittu optimizes suspect search speed:",
                        "codeSnippet": "std::binary_search()",
                        "options": [
                            "The collection must be sorted in ascending order",
                            "The collection must have even number of items",
                            "All numbers must be positive",
                            "Size must be power of 2"
                        ],
                        "correctAnswer": "The collection must be sorted in ascending order",
                        "explanation": "Binary search requires sorted data to eliminate half the search space per step."
                    },
                    {
                        "id": "cpp-u10-6",
                        "title": "Binary Search Time Complexity",
                        "type": "choice",
                        "prompt": "What is the time complexity of Binary Search on N sorted elements?",
                        "dialogText": "Dr. Jhatka evaluates algorithm speed:",
                        "codeSnippet": "O(?)",
                        "options": [
                            "O(log N)",
                            "O(N)",
                            "O(N^2)",
                            "O(1)"
                        ],
                        "correctAnswer": "O(log N)",
                        "explanation": "Binary search halves the search space at each iteration, giving O(log N) time."
                    },
                    {
                        "id": "cpp-u10-7",
                        "title": "std::sort Algorithm",
                        "type": "arrange",
                        "prompt": "Assemble standard library sort call to sort vector v from begin to end:",
                        "dialogText": "Sort chai prices ascending:",
                        "codeSnippet": null,
                        "blocks": [
                            "#include <algorithm>",
                            "std::sort(",
                            "v.begin(), v.end()",
                            ");",
                            "order()"
                        ],
                        "correctOrder": [
                            "#include <algorithm>",
                            "std::sort(",
                            "v.begin(), v.end()",
                            ");"
                        ],
                        "explanation": "std::sort(begin, end) from <algorithm> sorts containers in O(N log N) time."
                    },
                    {
                        "id": "cpp-u10-8",
                        "title": "Two-Pointer Technique",
                        "type": "fill_blank",
                        "prompt": "Initialize left pointer at 0 and right pointer at size - 1:",
                        "dialogText": "Check if string is palindrome:",
                        "codeSnippet": "int left = 0;\nint right = s.size() _____ 1;",
                        "options": [
                            "-",
                            "+",
                            "/",
                            "*"
                        ],
                        "correctAnswer": "-",
                        "explanation": "right = s.size() - 1 points to the final index of container."
                    },
                    {
                        "id": "cpp-u10-9",
                        "title": "Hash Map (unordered_map)",
                        "type": "choice",
                        "prompt": "What is the average time complexity of lookups in std::unordered_map?",
                        "dialogText": "Chittu looks up citizen telephone directory:",
                        "codeSnippet": "unordered_map<string, string>",
                        "options": [
                            "O(1) constant time on average",
                            "O(N)",
                            "O(N^2)",
                            "O(log N)"
                        ],
                        "correctAnswer": "O(1) constant time on average",
                        "explanation": "Hash-table based unordered_map provides average O(1) time complexity."
                    },
                    {
                        "id": "cpp-u10-10",
                        "title": "C++ Master Capstone",
                        "type": "choice",
                        "prompt": "Congratulations! Why is C++ chosen for high-performance game engines and robotics?",
                        "dialogText": "Complete C++ Master Certification with Bittu & Chittu:",
                        "codeSnippet": "Zero-cost abstractions + Direct hardware memory control + High execution speed",
                        "options": [
                            "Zero-cost abstractions + Direct hardware memory control + High execution speed",
                            "Because it has no types",
                            "Because it only runs in browsers",
                            "Because it requires no compilation"
                        ],
                        "correctAnswer": "Zero-cost abstractions + Direct hardware memory control + High execution speed",
                        "explanation": "C++ combines object-oriented abstractions with direct pointer memory control and bare-metal execution speed!"
                    }
                ]
            }
        ]
    },
    "java": {
        "id": "java",
        "name": "Java",
        "icon": "<i data-lucide=\"coffee\" style=\"width: 18px; height: 18px; color: #dc2626;\"></i>",
        "units": [
            {
                "unitNumber": 1,
                "isPaid": false,
                "title": "Unit 1: Java Foundations & Screen Output",
                "desc": "Master class structure, main() method, System.out.println(), and Java Virtual Machine with Bittu & Chittu!",
                "guide": "<h4>Unit 1: Java Basics</h4><p>Every Java application requires at least one class and a <code>public static void main(String[] args)</code> entry point.</p>",
                "lessons": [
                    {
                        "id": "java-u1-1",
                        "title": "Main Method Signature",
                        "type": "arrange",
                        "prompt": "Assemble the standard Java entry point method header:",
                        "dialogText": "Bittu starts the Java JVM engine:",
                        "codeSnippet": null,
                        "blocks": [
                            "public static void",
                            "main(",
                            "String[] args) {",
                            "}",
                            "int main()"
                        ],
                        "correctOrder": [
                            "public static void",
                            "main(",
                            "String[] args) {",
                            "}"
                        ],
                        "explanation": "public static void main(String[] args) is the required entry point in standard Java programs."
                    },
                    {
                        "id": "java-u1-2",
                        "title": "System.out.println Output",
                        "type": "arrange",
                        "prompt": "Assemble statement to print \"Hello Turkpur\" in Java:",
                        "dialogText": "Display greeting from Java console:",
                        "codeSnippet": null,
                        "blocks": [
                            "System.out.println(",
                            "\"Hello Turkpur\"",
                            ");",
                            "Console.write",
                            "print()"
                        ],
                        "correctOrder": [
                            "System.out.println(",
                            "\"Hello Turkpur\"",
                            ");"
                        ],
                        "explanation": "System.out.println() prints a line of text to standard output."
                    },
                    {
                        "id": "java-u1-3",
                        "title": "Class Name Matching File Name",
                        "type": "choice",
                        "prompt": "In Java, if a public class is named chaiApp, what must the source code file name be?",
                        "dialogText": "Chittu explains compiler file conventions:",
                        "codeSnippet": "public class chaiApp { }",
                        "options": [
                            "chaiApp.java",
                            "chai.java",
                            "Main.java",
                            "app.class"
                        ],
                        "correctAnswer": "chaiApp.java",
                        "explanation": "A public class must reside in a file with the exact matching name ending in .java."
                    },
                    {
                        "id": "java-u1-4",
                        "title": "JVM Meaning",
                        "type": "choice",
                        "prompt": "What does JVM stand for in Java architecture?",
                        "dialogText": "Dr. Jhatka explains cross-platform portability:",
                        "codeSnippet": "\"Write Once, Run Anywhere\"",
                        "options": [
                            "Java Virtual Machine",
                            "Java Visual Mode",
                            "Java Variable Manager",
                            "Java Vector Memory"
                        ],
                        "correctAnswer": "Java Virtual Machine",
                        "explanation": "The JVM (Java Virtual Machine) executes compiled Java bytecode on any platform."
                    },
                    {
                        "id": "java-u1-5",
                        "title": "Print vs Println",
                        "type": "choice",
                        "prompt": "What is the difference between System.out.print() and System.out.println()?",
                        "dialogText": "Hawa Singh formats police terminal logs:",
                        "codeSnippet": "print vs println",
                        "options": [
                            "println appends a newline at the end; print stays on the same line",
                            "print is for strings only",
                            "println is faster",
                            "They are exact aliases"
                        ],
                        "correctAnswer": "println appends a newline at the end; print stays on the same line",
                        "explanation": "println moves cursor to the next line after printing."
                    },
                    {
                        "id": "java-u1-6",
                        "title": "Single-Line Comment",
                        "type": "choice",
                        "prompt": "Which characters represent a single-line comment in Java?",
                        "dialogText": "Chittu leaves note for Bittu:",
                        "codeSnippet": "// chai stock count",
                        "options": [
                            "//",
                            "#",
                            "<!--",
                            "REM"
                        ],
                        "correctAnswer": "//",
                        "explanation": "Java uses // for single-line comments."
                    },
                    {
                        "id": "java-u1-7",
                        "title": "String Concatenation",
                        "type": "fill_blank",
                        "prompt": "Concatenate \"chai \" and 10 to print \"chai 10\":",
                        "dialogText": "Bittu prints order bill:",
                        "codeSnippet": "System.out.println(\"chai \" _____ 10);",
                        "options": [
                            "+",
                            "&",
                            ".",
                            "concat"
                        ],
                        "correctAnswer": "+",
                        "explanation": "The + operator concatenates strings with other primitives in Java."
                    },
                    {
                        "id": "java-u1-8",
                        "title": "Compiling Java Code",
                        "type": "choice",
                        "prompt": "Which command line tool compiles Java source files into .class bytecode files?",
                        "dialogText": "Chittu compiles Furfuri app:",
                        "codeSnippet": "javac App.java",
                        "options": [
                            "javac",
                            "java",
                            "javavm",
                            "compile"
                        ],
                        "correctAnswer": "javac",
                        "explanation": "javac is the standard Java compiler command."
                    },
                    {
                        "id": "java-u1-9",
                        "title": "Executing Bytecode",
                        "type": "fill_blank",
                        "prompt": "Which command executes the compiled class bytecode:",
                        "dialogText": "Run the chaiApp:",
                        "codeSnippet": "_____ chaiApp",
                        "options": [
                            "java",
                            "javac",
                            "run",
                            "start"
                        ],
                        "correctAnswer": "java",
                        "explanation": "The java command starts the JVM to execute compiled bytecode."
                    },
                    {
                        "id": "java-u1-10",
                        "title": "Unit 1 Capstone Class",
                        "type": "arrange",
                        "prompt": "Assemble complete Hello World Java class:",
                        "dialogText": "Finish first certified Java program:",
                        "codeSnippet": null,
                        "blocks": [
                            "public class Hello {",
                            "public static void main(String[] args) {",
                            "System.out.println(\"Ready!\");",
                            "}",
                            "}"
                        ],
                        "correctOrder": [
                            "public class Hello {",
                            "public static void main(String[] args) {",
                            "System.out.println(\"Ready!\");",
                            "}",
                            "}"
                        ],
                        "explanation": "Complete Java class structure containing entry point and print command."
                    }
                ]
            },
            {
                "unitNumber": 2,
                "isPaid": true,
                "title": "Unit 2: Primitive Data Types & Scanner Input",
                "desc": "Master int, double, boolean, char, String, and keyboard input with java.util.Scanner!",
                "guide": "<h4>Unit 2: Java Data Types</h4><p>Use <code>Scanner scanner = new Scanner(System.in);</code> to read user input from terminal.</p>",
                "lessons": [
                    {
                        "id": "java-u2-1",
                        "title": "Integer Variable",
                        "type": "fill_blank",
                        "prompt": "Declare an integer variable chaiCount initialized to 20:",
                        "dialogText": "Bittu counts inventory:",
                        "codeSnippet": "_____ chaiCount = 20;",
                        "options": [
                            "int",
                            "Integer",
                            "num",
                            "var"
                        ],
                        "correctAnswer": "int",
                        "explanation": "int represents standard 32-bit signed integers in Java."
                    },
                    {
                        "id": "java-u2-2",
                        "title": "Double Floating Point",
                        "type": "fill_blank",
                        "prompt": "Declare double price for 12.75 rupees:",
                        "dialogText": "chai price declaration:",
                        "codeSnippet": "_____ price = 12.75;",
                        "options": [
                            "double",
                            "float",
                            "decimal",
                            "real"
                        ],
                        "correctAnswer": "double",
                        "explanation": "double stores 64-bit double precision floating point numbers."
                    },
                    {
                        "id": "java-u2-3",
                        "title": "Boolean Type",
                        "type": "fill_blank",
                        "prompt": "Declare boolean isHungry set to true:",
                        "dialogText": "Bittu snack appetite indicator:",
                        "codeSnippet": "_____ isHungry = true;",
                        "options": [
                            "boolean",
                            "bool",
                            "bit",
                            "flag"
                        ],
                        "correctAnswer": "boolean",
                        "explanation": "Java uses the keyword \"boolean\" (not bool)."
                    },
                    {
                        "id": "java-u2-4",
                        "title": "Char Literal Quotes",
                        "type": "choice",
                        "prompt": "How are char literals enclosed in Java?",
                        "dialogText": "Chittu stores section code:",
                        "codeSnippet": "char section = 'A';",
                        "options": [
                            "Single quotes ('A')",
                            "Double quotes (\"A\")",
                            "Backticks (`A`)",
                            "Parentheses ((A))"
                        ],
                        "correctAnswer": "Single quotes ('A')",
                        "explanation": "Single characters must strictly use single quotes ('A')."
                    },
                    {
                        "id": "java-u2-5",
                        "title": "String Object Type",
                        "type": "choice",
                        "prompt": "Is String a primitive data type or an object/class in Java?",
                        "dialogText": "Dr. Jhatka explains Java type system:",
                        "codeSnippet": "String name = \"Bittu\";",
                        "options": [
                            "String is a reference class/object, not a primitive",
                            "String is a primitive type",
                            "String is a struct",
                            "String is a byte array only"
                        ],
                        "correctAnswer": "String is a reference class/object, not a primitive",
                        "explanation": "String is a java.lang.String class, capitalized as an object reference."
                    },
                    {
                        "id": "java-u2-6",
                        "title": "Importing Scanner",
                        "type": "fill_blank",
                        "prompt": "Import Scanner class from java.util package:",
                        "dialogText": "Chittu prepares keyboard input handling:",
                        "codeSnippet": "import java.util._____;",
                        "options": [
                            "Scanner",
                            "Input",
                            "Console",
                            "Reader"
                        ],
                        "correctAnswer": "Scanner",
                        "explanation": "java.util.Scanner reads primitive types and strings from input streams."
                    },
                    {
                        "id": "java-u2-7",
                        "title": "Instantiating Scanner",
                        "type": "arrange",
                        "prompt": "Assemble Scanner instance connected to System.in:",
                        "dialogText": "Read customer orders from console:",
                        "codeSnippet": null,
                        "blocks": [
                            "Scanner sc =",
                            "new Scanner(",
                            "System.in);",
                            "read()",
                            "System.out"
                        ],
                        "correctOrder": [
                            "Scanner sc =",
                            "new Scanner(",
                            "System.in);"
                        ],
                        "explanation": "new Scanner(System.in) binds scanner to standard input stream."
                    },
                    {
                        "id": "java-u2-8",
                        "title": "Reading Int with nextInt",
                        "type": "fill_blank",
                        "prompt": "Read an integer from scanner sc:",
                        "dialogText": "Read chai count entered by user:",
                        "codeSnippet": "int qty = sc._____();",
                        "options": [
                            "nextInt",
                            "readInt",
                            "getInt",
                            "next"
                        ],
                        "correctAnswer": "nextInt",
                        "explanation": "sc.nextInt() reads the next integer token."
                    },
                    {
                        "id": "java-u2-9",
                        "title": "Constants with final Keyword",
                        "type": "fill_blank",
                        "prompt": "Make MAX_CAPACITY an unmodifiable constant:",
                        "dialogText": "Dr. Jhatka sets robot threshold:",
                        "codeSnippet": "_____ int MAX_CAPACITY = 500;",
                        "options": [
                            "final",
                            "const",
                            "static",
                            "val"
                        ],
                        "correctAnswer": "final",
                        "explanation": "The \"final\" keyword prevents reassignment of a variable in Java."
                    },
                    {
                        "id": "java-u2-10",
                        "title": "Type Casting Double to Int",
                        "type": "choice",
                        "prompt": "How do you explicitly cast double d = 9.99 to an integer in Java?",
                        "dialogText": "Truncate decimal portion:",
                        "codeSnippet": "(int)d",
                        "options": [
                            "(int) d",
                            "int(d)",
                            "d.toInt()",
                            "cast<int>(d)"
                        ],
                        "correctAnswer": "(int) d",
                        "explanation": "(int) expression truncates fractional part to integer."
                    }
                ]
            },
            {
                "unitNumber": 3,
                "isPaid": true,
                "title": "Unit 3: Conditionals & Logical Branching",
                "desc": "Master if, else if, else, switch-case, and string equality with .equals()!",
                "guide": "<h4>Unit 3: Conditionals</h4><p>Always compare Strings with <code>str1.equals(str2)</code>, NOT with <code>==</code>.</p>",
                "lessons": [
                    {
                        "id": "java-u3-1",
                        "title": "Basic if Condition",
                        "type": "arrange",
                        "prompt": "Assemble if statement checking if chai > 0:",
                        "dialogText": "Bittu checks if snacks are ready:",
                        "codeSnippet": null,
                        "blocks": [
                            "if (chai > 0) {",
                            "System.out.println(\"Snack time!\");",
                            "}",
                            "then",
                            "end if"
                        ],
                        "correctOrder": [
                            "if (chai > 0) {",
                            "System.out.println(\"Snack time!\");",
                            "}"
                        ],
                        "explanation": "if statement evaluates boolean condition inside parentheses."
                    },
                    {
                        "id": "java-u3-2",
                        "title": "else if Ladder",
                        "type": "choice",
                        "prompt": "Which keyword introduces secondary condition checks in Java?",
                        "dialogText": "Chittu checks exam grades:",
                        "codeSnippet": "if (score > 90) {} ...",
                        "options": [
                            "else if",
                            "elif",
                            "elseif",
                            "or if"
                        ],
                        "correctAnswer": "else if",
                        "explanation": "Java uses \"else if\" with space."
                    },
                    {
                        "id": "java-u3-3",
                        "title": "String Comparison with .equals()",
                        "type": "choice",
                        "prompt": "Why should you NEVER use == to compare string content in Java?",
                        "dialogText": "Chittu warns of famous Java beginner bug:",
                        "codeSnippet": "name.equals(\"Bittu\") vs name == \"Bittu\"",
                        "options": [
                            "== compares memory reference addresses, while .equals() compares actual character content",
                            "== throws compile error",
                            "== is slower",
                            ".equals() only works for numbers"
                        ],
                        "correctAnswer": "== compares memory reference addresses, while .equals() compares actual character content",
                        "explanation": "== checks object identity (reference equality); .equals() checks content equivalence."
                    },
                    {
                        "id": "java-u3-4",
                        "title": "Logical AND Operator",
                        "type": "fill_blank",
                        "prompt": "Check if hunger > 5 AND hasMoney is true:",
                        "dialogText": "Bittu buys snacks:",
                        "codeSnippet": "if (hunger > 5 _____ hasMoney) { buy(); }",
                        "options": [
                            "&&",
                            "and",
                            "&",
                            "AND"
                        ],
                        "correctAnswer": "&&",
                        "explanation": "&& is logical AND in Java."
                    },
                    {
                        "id": "java-u3-5",
                        "title": "Logical OR Operator",
                        "type": "fill_blank",
                        "prompt": "Check if isMotu OR isPatlu is true:",
                        "dialogText": "Furfuri VIP pass:",
                        "codeSnippet": "if (isMotu _____ isPatlu) { pass(); }",
                        "options": [
                            "||",
                            "or",
                            "|",
                            "OR"
                        ],
                        "correctAnswer": "||",
                        "explanation": "|| is logical OR in Java."
                    },
                    {
                        "id": "java-u3-6",
                        "title": "Switch Statement Syntax",
                        "type": "arrange",
                        "prompt": "Assemble switch statement checking character grade:",
                        "dialogText": "Check student marks grade:",
                        "codeSnippet": null,
                        "blocks": [
                            "switch (grade) {",
                            "case 'A':",
                            "System.out.println(\"Excellent\");",
                            "break;",
                            "}"
                        ],
                        "correctOrder": [
                            "switch (grade) {",
                            "case 'A':",
                            "System.out.println(\"Excellent\");",
                            "break;",
                            "}"
                        ],
                        "explanation": "switch branches execution based on matching case values."
                    },
                    {
                        "id": "java-u3-7",
                        "title": "Switch Break Statement",
                        "type": "choice",
                        "prompt": "What happens if break is omitted from a switch case?",
                        "dialogText": "Chittu explains fall-through execution:",
                        "codeSnippet": "case 1: doWork(); // missing break!",
                        "options": [
                            "Execution falls through into the next case",
                            "Program crashes",
                            "Compile error",
                            "Loop terminates"
                        ],
                        "correctAnswer": "Execution falls through into the next case",
                        "explanation": "Omitting break causes execution to fall through into subsequent cases."
                    },
                    {
                        "id": "java-u3-8",
                        "title": "Switch Default Clause",
                        "type": "fill_blank",
                        "prompt": "Specify default fallback case in switch:",
                        "dialogText": "Handle unknown order:",
                        "codeSnippet": "switch(choice) { _____: System.out.println(\"Invalid\"); }",
                        "options": [
                            "default",
                            "else",
                            "fallback",
                            "otherwise"
                        ],
                        "correctAnswer": "default",
                        "explanation": "default executes when no cases match."
                    },
                    {
                        "id": "java-u3-9",
                        "title": "Ternary Operator",
                        "type": "fill_blank",
                        "prompt": "Assign \"Adult\" if age >= 18 else \"Minor\":",
                        "dialogText": "Hawa Singh checks voting eligibility:",
                        "codeSnippet": "String status = (age >= 18) _____ \"Adult\" : \"Minor\";",
                        "options": [
                            "?",
                            ":",
                            "if",
                            "then"
                        ],
                        "correctAnswer": "?",
                        "explanation": "Ternary syntax: condition ? valTrue : valFalse."
                    },
                    {
                        "id": "java-u3-10",
                        "title": "Logical NOT Inversion",
                        "type": "choice",
                        "prompt": "What does !false evaluate to in Java?",
                        "dialogText": "Turn alarm off:",
                        "codeSnippet": "!false",
                        "options": [
                            "true",
                            "false",
                            "0",
                            "null"
                        ],
                        "correctAnswer": "true",
                        "explanation": "Logical NOT (!) inverts boolean value."
                    }
                ]
            },
            {
                "unitNumber": 4,
                "isPaid": true,
                "title": "Unit 4: Loops & Repetition",
                "desc": "Master standard for loops, while loops, do-while, and enhanced for-each loop!",
                "guide": "<h4>Unit 4: Loops</h4><p>Use <code>for (String s : list)</code> (enhanced for-each) to iterate through collections.</p>",
                "lessons": [
                    {
                        "id": "java-u4-1",
                        "title": "Classic for Loop",
                        "type": "arrange",
                        "prompt": "Assemble for loop counting from i = 0 to i < 5:",
                        "dialogText": "Bittu counts his chai squats:",
                        "codeSnippet": null,
                        "blocks": [
                            "for (int i = 0;",
                            "i < 5;",
                            "i++) {",
                            "System.out.println(i);",
                            "}"
                        ],
                        "correctOrder": [
                            "for (int i = 0;",
                            "i < 5;",
                            "i++) {",
                            "System.out.println(i);",
                            "}"
                        ],
                        "explanation": "Standard for loop initialized loop variable, condition, and increment."
                    },
                    {
                        "id": "java-u4-2",
                        "title": "While Loop Syntax",
                        "type": "fill_blank",
                        "prompt": "Execute loop while chai > 0:",
                        "dialogText": "Bittu eating loop:",
                        "codeSnippet": "_____ (chai > 0) {\n  eat();\n  chai--;\n}",
                        "options": [
                            "while",
                            "until",
                            "loop",
                            "for"
                        ],
                        "correctAnswer": "while",
                        "explanation": "while runs as long as condition evaluates to true."
                    },
                    {
                        "id": "java-u4-3",
                        "title": "Do-While Loop",
                        "type": "choice",
                        "prompt": "What is guaranteed about a do-while loop in Java?",
                        "dialogText": "Dr. Jhatka tests prototype engine:",
                        "codeSnippet": "do { test(); } while (false);",
                        "options": [
                            "It always executes at least once",
                            "It never runs if false",
                            "It creates a thread",
                            "It runs forever"
                        ],
                        "correctAnswer": "It always executes at least once",
                        "explanation": "do-while checks condition at end, ensuring at least one execution."
                    },
                    {
                        "id": "java-u4-4",
                        "title": "Enhanced for-each Loop",
                        "type": "arrange",
                        "prompt": "Assemble for-each loop iterating over String array snacks:",
                        "dialogText": "Review all snacks on menu:",
                        "codeSnippet": null,
                        "blocks": [
                            "for (String snack :",
                            "snacks) {",
                            "System.out.println(snack);",
                            "}",
                            "in"
                        ],
                        "correctOrder": [
                            "for (String snack :",
                            "snacks) {",
                            "System.out.println(snack);",
                            "}"
                        ],
                        "explanation": "Enhanced for-each loop iterates directly over elements in arrays or collections."
                    },
                    {
                        "id": "java-u4-5",
                        "title": "Loop Break Statement",
                        "type": "fill_blank",
                        "prompt": "Stop searching loop immediately when John is found:",
                        "dialogText": "Hawa Singh stops patrol:",
                        "codeSnippet": "if (suspect.equals(\"John\")) {\n  _____;\n}",
                        "options": [
                            "break",
                            "exit",
                            "stop",
                            "return"
                        ],
                        "correctAnswer": "break",
                        "explanation": "break terminates loop immediately."
                    },
                    {
                        "id": "java-u4-6",
                        "title": "Loop Continue Statement",
                        "type": "choice",
                        "prompt": "What does the continue statement do inside a loop?",
                        "dialogText": "Skip cold chai:",
                        "codeSnippet": "if (isCold) continue;",
                        "options": [
                            "Skips remainder of current iteration and moves to next",
                            "Exits program",
                            "Stops loop",
                            "Restarts from 0"
                        ],
                        "correctAnswer": "Skips remainder of current iteration and moves to next",
                        "explanation": "continue skips to next iteration of loop."
                    },
                    {
                        "id": "java-u4-7",
                        "title": "Nested Loop Matrix",
                        "type": "fill_blank",
                        "prompt": "Increment outer loop counter row from 0 to 3:",
                        "dialogText": "Draw Furfuri street grid:",
                        "codeSnippet": "for (int r = 0; r < 3; r_____) {\n  for (int c = 0; c < 3; c++) {}\n}",
                        "options": [
                            "++",
                            "+= 1",
                            "+ 1",
                            "next"
                        ],
                        "correctAnswer": "++",
                        "explanation": "r++ increments outer loop counter."
                    },
                    {
                        "id": "java-u4-8",
                        "title": "Infinite Loop Prevention",
                        "type": "choice",
                        "prompt": "What bug causes a while loop to run forever?",
                        "dialogText": "Dr. Jhatka debugs robot cycle:",
                        "codeSnippet": "while (i < 10) { ... }",
                        "options": [
                            "Forgetting to update loop counter i inside body",
                            "Using int variable",
                            "Printing output",
                            "Using curly braces"
                        ],
                        "correctAnswer": "Forgetting to update loop counter i inside body",
                        "explanation": "Failure to update loop variables creates infinite loops."
                    },
                    {
                        "id": "java-u4-9",
                        "title": "Accumulator Sum",
                        "type": "fill_blank",
                        "prompt": "Add price to total running sum:",
                        "dialogText": "Chittu totals customer invoice:",
                        "codeSnippet": "total _____ price;",
                        "options": [
                            "+=",
                            "=",
                            "-=",
                            "*="
                        ],
                        "correctAnswer": "+=",
                        "explanation": "total += price accumulates values."
                    },
                    {
                        "id": "java-u4-10",
                        "title": "Counting Downwards",
                        "type": "arrange",
                        "prompt": "Assemble countdown loop from 5 down to 1:",
                        "dialogText": "Rocket launch countdown by Dr. Jhatka:",
                        "codeSnippet": null,
                        "blocks": [
                            "for (int i = 5;",
                            "i >= 1;",
                            "i--) {",
                            "System.out.println(i);",
                            "}"
                        ],
                        "correctOrder": [
                            "for (int i = 5;",
                            "i >= 1;",
                            "i--) {",
                            "System.out.println(i);",
                            "}"
                        ],
                        "explanation": "i-- decrements loop counter downwards."
                    }
                ]
            },
            {
                "unitNumber": 5,
                "isPaid": true,
                "title": "Unit 5: Methods, Return Types & Overloading",
                "desc": "Master method definition, parameter passing, return values, static methods, and overloading!",
                "guide": "<h4>Unit 5: Methods</h4><p>Methods modularize code. Static methods belong to the class: <code>public static int add(int a, int b)</code>.</p>",
                "lessons": [
                    {
                        "id": "java-u5-1",
                        "title": "Method Declaration",
                        "type": "arrange",
                        "prompt": "Assemble method returning double calories for chai count:",
                        "dialogText": "Calculate Bittu snack energy:",
                        "codeSnippet": null,
                        "blocks": [
                            "public static double getCalories(int count) {",
                            "return count * 250.0;",
                            "}",
                            "def",
                            "function"
                        ],
                        "correctOrder": [
                            "public static double getCalories(int count) {",
                            "return count * 250.0;",
                            "}"
                        ],
                        "explanation": "Method declaration specifies access, return type, name, and parameters."
                    },
                    {
                        "id": "java-u5-2",
                        "title": "Void Method",
                        "type": "fill_blank",
                        "prompt": "Specify return type for method that produces console output without returning data:",
                        "dialogText": "Hawa Singh sounds siren:",
                        "codeSnippet": "public static _____ soundSiren() {\n  System.out.println(\"Wee Woo!\");\n}",
                        "options": [
                            "void",
                            "null",
                            "empty",
                            "none"
                        ],
                        "correctAnswer": "void",
                        "explanation": "void indicates method does not return a value."
                    },
                    {
                        "id": "java-u5-3",
                        "title": "Static Keyword Meaning",
                        "type": "choice",
                        "prompt": "What does the \"static\" keyword mean on a Java method?",
                        "dialogText": "Chittu explains class methods:",
                        "codeSnippet": "Math.sqrt()",
                        "options": [
                            "The method belongs to the class itself, not to individual instances",
                            "The method cannot be called",
                            "The method runs in background",
                            "The method has no parameters"
                        ],
                        "correctAnswer": "The method belongs to the class itself, not to individual instances",
                        "explanation": "Static methods can be invoked without creating an instance of the enclosing class."
                    },
                    {
                        "id": "java-u5-4",
                        "title": "Method Overloading",
                        "type": "choice",
                        "prompt": "What is method overloading in Java?",
                        "dialogText": "Chittu creates multiple calculateBill() methods:",
                        "codeSnippet": "calculateBill(int) vs calculateBill(int, double)",
                        "options": [
                            "Methods in the same class sharing the same name but having different parameter lists",
                            "Overwriting methods in parent class",
                            "Methods with different return types only",
                            "Methods that run infinitely"
                        ],
                        "correctAnswer": "Methods in the same class sharing the same name but having different parameter lists",
                        "explanation": "Overloaded methods share name but differ in parameter count or parameter types."
                    },
                    {
                        "id": "java-u5-5",
                        "title": "Return Statement",
                        "type": "fill_blank",
                        "prompt": "Send calculated result back to caller:",
                        "dialogText": "Double the chai:",
                        "codeSnippet": "public static int doubleIt(int x) {\n  _____ x * 2;\n}",
                        "options": [
                            "return",
                            "send",
                            "output",
                            "result"
                        ],
                        "correctAnswer": "return",
                        "explanation": "return sends computed value back to calling code."
                    },
                    {
                        "id": "java-u5-6",
                        "title": "Calling a Method",
                        "type": "fill_blank",
                        "prompt": "Call static method celebrate() from main:",
                        "dialogText": "Celebrate passing unit:",
                        "codeSnippet": "Helper._____();",
                        "options": [
                            "celebrate",
                            "call()",
                            "run()",
                            "exec()"
                        ],
                        "correctAnswer": "celebrate",
                        "explanation": "ClassName.methodName() invokes static methods."
                    },
                    {
                        "id": "java-u5-7",
                        "title": "Pass by Value Primitives",
                        "type": "choice",
                        "prompt": "In Java, are primitive types passed by value or passed by reference?",
                        "dialogText": "Dr. Jhatka explains parameter passing:",
                        "codeSnippet": "void change(int x)",
                        "options": [
                            "Primitives are strictly passed by value (a copy is passed)",
                            "Passed by pointer",
                            "Passed by reference",
                            "Depends on JVM"
                        ],
                        "correctAnswer": "Primitives are strictly passed by value (a copy is passed)",
                        "explanation": "Java is strictly pass-by-value for all arguments."
                    },
                    {
                        "id": "java-u5-8",
                        "title": "Variable Scope",
                        "type": "choice",
                        "prompt": "Can a local variable declared inside method A be directly accessed inside method B?",
                        "dialogText": "Hawa Singh secures secret variable:",
                        "codeSnippet": "void methodA() { int secret = 99; }",
                        "options": [
                            "No, local variables exist only within their declaring method scope",
                            "Yes, all variables are global",
                            "Only if final",
                            "Yes if public"
                        ],
                        "correctAnswer": "No, local variables exist only within their declaring method scope",
                        "explanation": "Local variables are limited in scope to the enclosing block."
                    },
                    {
                        "id": "java-u5-9",
                        "title": "Multiple Parameters",
                        "type": "fill_blank",
                        "prompt": "Define method header taking two integers a and b:",
                        "dialogText": "Multiply two numbers:",
                        "codeSnippet": "public static int multiply(int a, _____ b) { return a * b; }",
                        "options": [
                            "int",
                            "num",
                            "val",
                            "double"
                        ],
                        "correctAnswer": "int",
                        "explanation": "Each parameter must declare its own explicit data type."
                    },
                    {
                        "id": "java-u5-10",
                        "title": "Recursion Base Case",
                        "type": "choice",
                        "prompt": "Why must every recursive method have a base condition?",
                        "dialogText": "Calculate factorial recursively:",
                        "codeSnippet": "factorial(n)",
                        "options": [
                            "To stop recursion and prevent infinite StackOverflowError",
                            "To make it run faster",
                            "To allocate heap memory",
                            "It is optional"
                        ],
                        "correctAnswer": "To stop recursion and prevent infinite StackOverflowError",
                        "explanation": "Base conditions terminate recursive method calls before call stack fills."
                    }
                ]
            },
            {
                "unitNumber": 6,
                "isPaid": true,
                "title": "Unit 6: Arrays & Dynamic ArrayList",
                "desc": "Master fixed arrays, java.util.ArrayList, add(), get(), size(), and collections!",
                "guide": "<h4>Unit 6: Collections</h4><p>Use <code>ArrayList&lt;String&gt; list = new ArrayList&lt;&gt;();</code> for dynamic resizable lists.</p>",
                "lessons": [
                    {
                        "id": "java-u6-1",
                        "title": "Fixed Array Declaration",
                        "type": "arrange",
                        "prompt": "Assemble declaration of fixed array holding 3 Strings:",
                        "dialogText": "Bittu lists his favorite snacks:",
                        "codeSnippet": null,
                        "blocks": [
                            "String[] snacks =",
                            "{\"chai\", \"Jalebi\", \"Kachori\"};",
                            "array<String>",
                            "new",
                            "dim"
                        ],
                        "correctOrder": [
                            "String[] snacks =",
                            "{\"chai\", \"Jalebi\", \"Kachori\"};"
                        ],
                        "explanation": "Type[] name = { values } declares initialized fixed array."
                    },
                    {
                        "id": "java-u6-2",
                        "title": "Array Length Property",
                        "type": "fill_blank",
                        "prompt": "Get number of elements in fixed array snacks:",
                        "dialogText": "Count menu items:",
                        "codeSnippet": "int total = snacks._____;",
                        "options": [
                            "length",
                            "size()",
                            "count",
                            "length()"
                        ],
                        "correctAnswer": "length",
                        "explanation": "Fixed arrays use the .length public field (no parentheses)."
                    },
                    {
                        "id": "java-u6-3",
                        "title": "ArrayList Import",
                        "type": "fill_blank",
                        "prompt": "Import ArrayList class from java.util:",
                        "dialogText": "Chittu prepares dynamic list:",
                        "codeSnippet": "import java.util._____;",
                        "options": [
                            "ArrayList",
                            "List",
                            "Collection",
                            "Array"
                        ],
                        "correctAnswer": "ArrayList",
                        "explanation": "java.util.ArrayList provides dynamic resizable array list."
                    },
                    {
                        "id": "java-u6-4",
                        "title": "ArrayList Declaration",
                        "type": "arrange",
                        "prompt": "Assemble declaration of empty ArrayList of Strings:",
                        "dialogText": "Create dynamic customer list:",
                        "codeSnippet": null,
                        "blocks": [
                            "ArrayList<String> customers =",
                            "new ArrayList<>();",
                            "list",
                            "create",
                            "vector"
                        ],
                        "correctOrder": [
                            "ArrayList<String> customers =",
                            "new ArrayList<>();"
                        ],
                        "explanation": "ArrayList<Type> list = new ArrayList<>(); creates dynamic collection."
                    },
                    {
                        "id": "java-u6-5",
                        "title": "ArrayList add Method",
                        "type": "fill_blank",
                        "prompt": "Add \"Bittu\" to customers list:",
                        "dialogText": "Register Bittu customer:",
                        "codeSnippet": "customers._____(\"Bittu\");",
                        "options": [
                            "add",
                            "push",
                            "append",
                            "insert"
                        ],
                        "correctAnswer": "add",
                        "explanation": ".add(item) appends element to end of ArrayList."
                    },
                    {
                        "id": "java-u6-6",
                        "title": "ArrayList get Method",
                        "type": "fill_blank",
                        "prompt": "Retrieve element at index 0 from list:",
                        "dialogText": "Fetch first customer in line:",
                        "codeSnippet": "String first = customers._____(0);",
                        "options": [
                            "get",
                            "at",
                            "read",
                            "index"
                        ],
                        "correctAnswer": "get",
                        "explanation": ".get(index) retrieves element at specified position."
                    },
                    {
                        "id": "java-u6-7",
                        "title": "ArrayList size Method",
                        "type": "choice",
                        "prompt": "How do you check total count of elements in an ArrayList vs fixed array?",
                        "dialogText": "Chittu compares syntax:",
                        "codeSnippet": "list.size() vs arr.length",
                        "options": [
                            "ArrayList uses .size() method; fixed array uses .length field",
                            "Both use .length",
                            "Both use .size()",
                            "ArrayList uses .count"
                        ],
                        "correctAnswer": "ArrayList uses .size() method; fixed array uses .length field",
                        "explanation": "Collections use .size() method; arrays use .length field."
                    },
                    {
                        "id": "java-u6-8",
                        "title": "ArrayList remove Method",
                        "type": "fill_blank",
                        "prompt": "Remove element at index 0 from customers:",
                        "dialogText": "Serve customer and remove from line:",
                        "codeSnippet": "customers._____(0);",
                        "options": [
                            "remove",
                            "delete",
                            "pop",
                            "clearAt"
                        ],
                        "correctAnswer": "remove",
                        "explanation": ".remove(index) deletes element at specified index."
                    },
                    {
                        "id": "java-u6-9",
                        "title": "ArrayList contains Method",
                        "type": "choice",
                        "prompt": "How do you check if \"Jalebi\" exists in snacks ArrayList?",
                        "dialogText": "Bittu checks if dessert is in cart:",
                        "codeSnippet": "snacks.contains(\"Jalebi\")",
                        "options": [
                            "snacks.contains(\"Jalebi\")",
                            "snacks.has(\"Jalebi\")",
                            "snacks.includes(\"Jalebi\")",
                            "snacks.in(\"Jalebi\")"
                        ],
                        "correctAnswer": "snacks.contains(\"Jalebi\")",
                        "explanation": ".contains(obj) checks membership in Java collections."
                    },
                    {
                        "id": "java-u6-10",
                        "title": "Wrapper Classes for Primitives",
                        "type": "choice",
                        "prompt": "Why must you write ArrayList<Integer> instead of ArrayList<int>?",
                        "dialogText": "Dr. Jhatka explains Java generics:",
                        "codeSnippet": "Generics require reference types",
                        "options": [
                            "Java generics only work with reference types/objects, not primitive int",
                            "Integer is faster",
                            "int is deprecated in Java",
                            "They are identical"
                        ],
                        "correctAnswer": "Java generics only work with reference types/objects, not primitive int",
                        "explanation": "Generics require object wrapper classes like Integer, Double, Boolean."
                    }
                ]
            },
            {
                "unitNumber": 7,
                "isPaid": true,
                "title": "Unit 7: Classes, Objects & new Keyword",
                "desc": "Master class blueprints, object instantiation with new, instance fields, and methods!",
                "guide": "<h4>Unit 7: Classes & Objects</h4><p>Classes act as blueprints. Instantiate objects with <code>new ClassName()</code>.</p>",
                "lessons": [
                    {
                        "id": "java-u7-1",
                        "title": "Class Blueprint Definition",
                        "type": "arrange",
                        "prompt": "Assemble Hero class with name and chaiCount fields:",
                        "dialogText": "Design character blueprint:",
                        "codeSnippet": null,
                        "blocks": [
                            "public class Hero {",
                            "String name;",
                            "int chai;",
                            "}",
                            "end class"
                        ],
                        "correctOrder": [
                            "public class Hero {",
                            "String name;",
                            "int chai;",
                            "}"
                        ],
                        "explanation": "Classes define fields (state) and methods (behavior)."
                    },
                    {
                        "id": "java-u7-2",
                        "title": "Instantiating with new",
                        "type": "arrange",
                        "prompt": "Assemble statement instantiating new Hero object assigned to variable motu:",
                        "dialogText": "Spawn Bittu character in heap memory:",
                        "codeSnippet": null,
                        "blocks": [
                            "Hero motu =",
                            "new Hero();",
                            "make",
                            "create",
                            "Hero()"
                        ],
                        "correctOrder": [
                            "Hero motu =",
                            "new Hero();"
                        ],
                        "explanation": "The \"new\" keyword allocates memory on heap for the new object."
                    },
                    {
                        "id": "java-u7-3",
                        "title": "Accessing Instance Field",
                        "type": "fill_blank",
                        "prompt": "Set name field of motu object to \"Bittu\":",
                        "dialogText": "Set character identity:",
                        "codeSnippet": "motu._____ = \"Bittu\";",
                        "options": [
                            "name",
                            "setName()",
                            "title",
                            "val"
                        ],
                        "correctAnswer": "name",
                        "explanation": "Dot operator (.) accesses public instance fields and methods."
                    },
                    {
                        "id": "java-u7-4",
                        "title": "Instance Method Definition",
                        "type": "arrange",
                        "prompt": "Assemble instance method eatchai() that increments chai count:",
                        "dialogText": "Bittu eating method:",
                        "codeSnippet": null,
                        "blocks": [
                            "public void eatchai() {",
                            "chai++;",
                            "System.out.println(\"Yum!\");",
                            "}",
                            "static"
                        ],
                        "correctOrder": [
                            "public void eatchai() {",
                            "chai++;",
                            "System.out.println(\"Yum!\");",
                            "}"
                        ],
                        "explanation": "Non-static instance methods operate on the data of the specific calling object."
                    },
                    {
                        "id": "java-u7-5",
                        "title": "Invoking Instance Method",
                        "type": "fill_blank",
                        "prompt": "Call eatchai() on motu instance:",
                        "dialogText": "Trigger eating action:",
                        "codeSnippet": "motu._____();",
                        "options": [
                            "eatchai",
                            "eat",
                            "action",
                            "run"
                        ],
                        "correctAnswer": "eatchai",
                        "explanation": "object.method() invokes instance methods."
                    },
                    {
                        "id": "java-u7-6",
                        "title": "Multiple Instances",
                        "type": "choice",
                        "prompt": "If Hero motu and Hero patlu are instantiated, do they share the same chai field value?",
                        "dialogText": "Chittu verifies independent object memory:",
                        "codeSnippet": "motu.chai vs patlu.chai",
                        "options": [
                            "No, each instance has its own independent copy of instance variables",
                            "Yes, all objects share fields",
                            "Only if public",
                            "They overwrite each other"
                        ],
                        "correctAnswer": "No, each instance has its own independent copy of instance variables",
                        "explanation": "Each object instance maintains its own distinct state in heap memory."
                    },
                    {
                        "id": "java-u7-7",
                        "title": "Null Reference",
                        "type": "choice",
                        "prompt": "What occurs if you attempt to call a method on a variable holding null?",
                        "dialogText": "Dr. Jhatka warns of classic runtime error:",
                        "codeSnippet": "Hero h = null; h.eatchai();",
                        "options": [
                            "NullPointerException is thrown at runtime",
                            "Nothing happens",
                            "Prints null",
                            "Compiles with warning"
                        ],
                        "correctAnswer": "NullPointerException is thrown at runtime",
                        "explanation": "Invoking methods on null references throws NullPointerException."
                    },
                    {
                        "id": "java-u7-8",
                        "title": "Garbage Collection Concept",
                        "type": "choice",
                        "prompt": "How is unused object memory reclaimed in Java?",
                        "dialogText": "Chittu explains automatic memory management:",
                        "codeSnippet": "Automatic JVM Garbage Collection",
                        "options": [
                            "The JVM Garbage Collector automatically detects and frees unreferenced objects",
                            "Programmer must call free()",
                            "Memory is never freed",
                            "Operating system restarts"
                        ],
                        "correctAnswer": "The JVM Garbage Collector automatically detects and frees unreferenced objects",
                        "explanation": "Java provides automatic Garbage Collection (GC) to prevent memory leaks."
                    },
                    {
                        "id": "java-u7-9",
                        "title": "toString Method Override",
                        "type": "fill_blank",
                        "prompt": "Which standard method is called when an object is passed to System.out.println(obj)?",
                        "dialogText": "Format object string representation:",
                        "codeSnippet": "public String _____() {\n  return \"Hero: \" + name;\n}",
                        "options": [
                            "toString",
                            "print",
                            "display",
                            "asString"
                        ],
                        "correctAnswer": "toString",
                        "explanation": "System.out.println(obj) automatically calls obj.toString()."
                    },
                    {
                        "id": "java-u7-10",
                        "title": "Reference Equality vs Value",
                        "type": "choice",
                        "prompt": "If h1 = new Hero() and h2 = new Hero(), what does h1 == h2 evaluate to?",
                        "dialogText": "Hawa Singh inspects two different badge objects:",
                        "codeSnippet": "h1 == h2",
                        "options": [
                            "false, because they occupy different memory addresses in heap",
                            "true, because fields are default",
                            "Compile error",
                            "Throws exception"
                        ],
                        "correctAnswer": "false, because they occupy different memory addresses in heap",
                        "explanation": "== checks whether references point to the exact same memory address."
                    }
                ]
            },
            {
                "unitNumber": 8,
                "isPaid": true,
                "title": "Unit 8: Constructors & Encapsulation",
                "desc": "Master constructors, this keyword, private fields, and getters/setters!",
                "guide": "<h4>Unit 8: Encapsulation</h4><p>Make fields <code>private</code> and provide <code>public</code> getters and setters.</p>",
                "lessons": [
                    {
                        "id": "java-u8-1",
                        "title": "Constructor Definition",
                        "type": "arrange",
                        "prompt": "Assemble constructor initializing name field:",
                        "dialogText": "Initialize character on creation:",
                        "codeSnippet": null,
                        "blocks": [
                            "public Hero(String name) {",
                            "this.name = name;",
                            "}",
                            "void Hero()",
                            "init()"
                        ],
                        "correctOrder": [
                            "public Hero(String name) {",
                            "this.name = name;",
                            "}"
                        ],
                        "explanation": "Constructors share class name with no return type."
                    },
                    {
                        "id": "java-u8-2",
                        "title": "The this Keyword",
                        "type": "choice",
                        "prompt": "What does the \"this\" keyword refer to inside an instance method or constructor?",
                        "dialogText": "Chittu resolves naming shadowing:",
                        "codeSnippet": "this.name = name;",
                        "options": [
                            "The current calling object instance",
                            "The parent superclass",
                            "The static class",
                            "A null pointer"
                        ],
                        "correctAnswer": "The current calling object instance",
                        "explanation": "\"this\" disambiguates instance fields from local parameters."
                    },
                    {
                        "id": "java-u8-3",
                        "title": "Private Access Specifier",
                        "type": "fill_blank",
                        "prompt": "Hide secretCode field from direct outside modification:",
                        "dialogText": "Hawa Singh locks police vault:",
                        "codeSnippet": "_____ String secretCode;",
                        "options": [
                            "private",
                            "public",
                            "protected",
                            "package"
                        ],
                        "correctAnswer": "private",
                        "explanation": "private members are accessible only within the declaring class."
                    },
                    {
                        "id": "java-u8-4",
                        "title": "Getter Method Pattern",
                        "type": "arrange",
                        "prompt": "Assemble getter for private int chai:",
                        "dialogText": "Safe read-only field access:",
                        "codeSnippet": null,
                        "blocks": [
                            "public int getchai() {",
                            "return chai;",
                            "}",
                            "setchai",
                            "void"
                        ],
                        "correctOrder": [
                            "public int getchai() {",
                            "return chai;",
                            "}"
                        ],
                        "explanation": "Getters return private values without exposing direct mutation."
                    },
                    {
                        "id": "java-u8-5",
                        "title": "Setter Method with Validation",
                        "type": "arrange",
                        "prompt": "Assemble setter ensuring chai count cannot be set negative:",
                        "dialogText": "Bittu enforces positive snack count:",
                        "codeSnippet": null,
                        "blocks": [
                            "public void setchai(int s) {",
                            "if (s >= 0) { chai = s; }",
                            "}",
                            "getchai",
                            "int"
                        ],
                        "correctOrder": [
                            "public void setchai(int s) {",
                            "if (s >= 0) { chai = s; }",
                            "}"
                        ],
                        "explanation": "Setters encapsulate validation rules before modifying private fields."
                    },
                    {
                        "id": "java-u8-6",
                        "title": "Default No-Arg Constructor",
                        "type": "choice",
                        "prompt": "Does Java provide an automatic default no-argument constructor if you write a custom constructor?",
                        "dialogText": "Chittu explains compiler rules:",
                        "codeSnippet": "Hero(String name) written",
                        "options": [
                            "No, writing any custom constructor suppresses the automatic default constructor",
                            "Yes, always",
                            "Only in public classes",
                            "Only for subclasses"
                        ],
                        "correctAnswer": "No, writing any custom constructor suppresses the automatic default constructor",
                        "explanation": "Once you declare any custom constructor, Java stops generating default constructor."
                    },
                    {
                        "id": "java-u8-7",
                        "title": "Constructor Overloading",
                        "type": "choice",
                        "prompt": "Can a class have multiple constructors in Java?",
                        "dialogText": "Dr. Jhatka initializes gadgets with varying parameter sets:",
                        "codeSnippet": "Gadget() vs Gadget(name) vs Gadget(name, power)",
                        "options": [
                            "Yes, by having different parameter counts or parameter types",
                            "No, only one constructor is permitted",
                            "Only if static",
                            "Up to two only"
                        ],
                        "correctAnswer": "Yes, by having different parameter counts or parameter types",
                        "explanation": "Classes can have multiple overloaded constructors."
                    },
                    {
                        "id": "java-u8-8",
                        "title": "Constructor Chaining with this()",
                        "type": "fill_blank",
                        "prompt": "Call another constructor in the same class from a constructor:",
                        "dialogText": "Delegate initialization:",
                        "codeSnippet": "public Hero() {\n  _____(\"Unknown\");\n}",
                        "options": [
                            "this",
                            "super",
                            "new",
                            "self"
                        ],
                        "correctAnswer": "this",
                        "explanation": "this(...) invokes overloaded constructor in the same class and must be first statement."
                    },
                    {
                        "id": "java-u8-9",
                        "title": "Encapsulation Benefit",
                        "type": "choice",
                        "prompt": "What is the primary architectural benefit of OOP Encapsulation?",
                        "dialogText": "Chittu explains software engineering principles:",
                        "codeSnippet": "private fields + public methods",
                        "options": [
                            "Protects internal data integrity and allows safe future refactoring",
                            "Makes program run 10x faster",
                            "Avoids using imports",
                            "Removes need for tests"
                        ],
                        "correctAnswer": "Protects internal data integrity and allows safe future refactoring",
                        "explanation": "Encapsulation prevents unauthorized external corruption of object state."
                    },
                    {
                        "id": "java-u8-10",
                        "title": "Read-Only Class Pattern",
                        "type": "choice",
                        "prompt": "How do you create an immutable (read-only) class in Java?",
                        "dialogText": "Chittu creates immutable chai recipe record:",
                        "codeSnippet": "Immutable class design",
                        "options": [
                            "Make fields private and final, provide only getters (no setters)",
                            "Make all methods static",
                            "Make class abstract",
                            "Use public fields"
                        ],
                        "correctAnswer": "Make fields private and final, provide only getters (no setters)",
                        "explanation": "Private final fields without setters guarantee object immutability."
                    }
                ]
            },
            {
                "unitNumber": 9,
                "isPaid": true,
                "title": "Unit 9: Inheritance & Polymorphism",
                "desc": "Master extends keyword, super(), method overriding with @Override, and polymorphism!",
                "guide": "<h4>Unit 9: Inheritance</h4><p>Use <code>extends</code> to inherit from parent class. Override methods using <code>@Override</code>.</p>",
                "lessons": [
                    {
                        "id": "java-u9-1",
                        "title": "Inheritance with extends",
                        "type": "fill_blank",
                        "prompt": "Make PoliceHero inherit from base Hero class:",
                        "dialogText": "Hawa Singh inherits Hero traits:",
                        "codeSnippet": "public class PoliceHero _____ Hero {\n  // extra police logic\n}",
                        "options": [
                            "extends",
                            "inherits",
                            "implements",
                            "super"
                        ],
                        "correctAnswer": "extends",
                        "explanation": "extends establishes single inheritance in Java."
                    },
                    {
                        "id": "java-u9-2",
                        "title": "The super() Constructor Call",
                        "type": "arrange",
                        "prompt": "Assemble super constructor call passing hero name to parent:",
                        "dialogText": "Pass identity up to Hero parent:",
                        "codeSnippet": null,
                        "blocks": [
                            "public PoliceHero(String name) {",
                            "super(name);",
                            "}",
                            "this(name);",
                            "parent();"
                        ],
                        "correctOrder": [
                            "public PoliceHero(String name) {",
                            "super(name);",
                            "}"
                        ],
                        "explanation": "super(...) calls parent class constructor and must be first statement in child constructor."
                    },
                    {
                        "id": "java-u9-3",
                        "title": "Method Overriding with @Override",
                        "type": "arrange",
                        "prompt": "Assemble overridden cheer() method with @Override annotation:",
                        "dialogText": "Hawa Singh custom signature cheer:",
                        "codeSnippet": null,
                        "blocks": [
                            "@Override",
                            "public void cheer() {",
                            "System.out.println(\"Catch John!\");",
                            "}",
                            "overload"
                        ],
                        "correctOrder": [
                            "@Override",
                            "public void cheer() {",
                            "System.out.println(\"Catch John!\");",
                            "}"
                        ],
                        "explanation": "@Override instructs compiler to verify that method overrides parent method signature."
                    },
                    {
                        "id": "java-u9-4",
                        "title": "Polymorphic Reference Assignment",
                        "type": "arrange",
                        "prompt": "Assign PoliceHero object to parent Hero reference variable:",
                        "dialogText": "Chittu demonstrates polymorphism:",
                        "codeSnippet": null,
                        "blocks": [
                            "Hero hero =",
                            "new PoliceHero(\"Hawa Singh\");",
                            "hero.cheer();",
                            "cast",
                            "implements"
                        ],
                        "correctOrder": [
                            "Hero hero =",
                            "new PoliceHero(\"Hawa Singh\");",
                            "hero.cheer();"
                        ],
                        "explanation": "A superclass reference variable can hold a subclass object instance."
                    },
                    {
                        "id": "java-u9-5",
                        "title": "Dynamic Method Dispatch",
                        "type": "choice",
                        "prompt": "If Hero h = new PoliceHero(); h.cheer(); is called, which cheer() executes?",
                        "dialogText": "Chittu tests runtime polymorphism:",
                        "codeSnippet": "Dynamic dispatch in Java",
                        "options": [
                            "PoliceHero cheer() executes because actual object in heap is PoliceHero",
                            "Hero cheer() executes",
                            "Throws exception",
                            "Both execute"
                        ],
                        "correctAnswer": "PoliceHero cheer() executes because actual object in heap is PoliceHero",
                        "explanation": "Java resolves overridden methods at runtime based on actual underlying object."
                    },
                    {
                        "id": "java-u9-6",
                        "title": "Calling Parent Method with super",
                        "type": "fill_blank",
                        "prompt": "Invoke parent class implementation of act() before adding police action:",
                        "dialogText": "Hawa Singh extends parent behavior:",
                        "codeSnippet": "super._____();",
                        "options": [
                            "act",
                            "parent",
                            "base",
                            "run"
                        ],
                        "correctAnswer": "act",
                        "explanation": "super.method() calls parent class implementation."
                    },
                    {
                        "id": "java-u9-7",
                        "title": "Single Inheritance Rule",
                        "type": "choice",
                        "prompt": "Can a Java class extend more than one parent class directly?",
                        "dialogText": "Dr. Jhatka explains Java inheritance limits:",
                        "codeSnippet": "class A extends B, C // valid or invalid?",
                        "options": [
                            "No, Java does not support multiple class inheritance directly",
                            "Yes, unlimited",
                            "Yes, up to 3",
                            "Only abstract classes"
                        ],
                        "correctAnswer": "No, Java does not support multiple class inheritance directly",
                        "explanation": "Java supports only single class inheritance to avoid the diamond problem (interfaces allow multiple)."
                    },
                    {
                        "id": "java-u9-8",
                        "title": "Protected Access Specifier",
                        "type": "choice",
                        "prompt": "What access does the \"protected\" keyword provide in Java?",
                        "dialogText": "Chittu shares member with subclasses:",
                        "codeSnippet": "protected int powerLevel;",
                        "options": [
                            "Accessible within the same package and by all subclasses in any package",
                            "Accessible to world",
                            "Accessible only in same class",
                            "Accessible only in tests"
                        ],
                        "correctAnswer": "Accessible within the same package and by all subclasses in any package",
                        "explanation": "protected grants access to package members and inheriting subclasses."
                    },
                    {
                        "id": "java-u9-9",
                        "title": "Final Class Prevention",
                        "type": "fill_blank",
                        "prompt": "Prevent a security class from being extended/inherited by any subclasses:",
                        "dialogText": "Hawa Singh seals vault class:",
                        "codeSnippet": "public _____ class SecurityVault { }",
                        "options": [
                            "final",
                            "static",
                            "sealed",
                            "const"
                        ],
                        "correctAnswer": "final",
                        "explanation": "A final class cannot be extended by any subclass."
                    },
                    {
                        "id": "java-u9-10",
                        "title": "Instanceof Operator",
                        "type": "fill_blank",
                        "prompt": "Check if object h is an instance of PoliceHero:",
                        "dialogText": "Verify officer identity:",
                        "codeSnippet": "if (h _____ PoliceHero) {\n  System.out.println(\"Verified officer!\");\n}",
                        "options": [
                            "instanceof",
                            "is",
                            "typeOf",
                            "matches"
                        ],
                        "correctAnswer": "instanceof",
                        "explanation": "instanceof tests whether an object is an instance of a specified class/interface."
                    }
                ]
            },
            {
                "unitNumber": 10,
                "isPaid": true,
                "title": "Unit 10: Exception Handling & Java Mastery",
                "desc": "Master try-catch-finally, throw, custom exceptions, and Java Master Capstone with Bittu & Chittu!",
                "guide": "<h4>Unit 10: Exceptions</h4><p>Wrap risky code in <code>try { } catch (Exception e) { } finally { }</code> blocks.</p>",
                "lessons": [
                    {
                        "id": "java-u10-1",
                        "title": "Try-Catch Block Structure",
                        "type": "arrange",
                        "prompt": "Assemble try-catch block catching ArithmeticException:",
                        "dialogText": "Handle division by zero safely:",
                        "codeSnippet": null,
                        "blocks": [
                            "try {",
                            "int ans = 10 / 0;",
                            "} catch (ArithmeticException e) {",
                            "System.out.println(\"Cannot divide by 0!\");",
                            "}"
                        ],
                        "correctOrder": [
                            "try {",
                            "int ans = 10 / 0;",
                            "} catch (ArithmeticException e) {",
                            "System.out.println(\"Cannot divide by 0!\");",
                            "}"
                        ],
                        "explanation": "try-catch prevents uncaught exceptions from terminating the JVM."
                    },
                    {
                        "id": "java-u10-2",
                        "title": "The finally Block",
                        "type": "choice",
                        "prompt": "When does the finally block execute in a try-catch-finally construct?",
                        "dialogText": "Dr. Jhatka ensures gadget power switches off:",
                        "codeSnippet": "try { } catch() { } finally { }",
                        "options": [
                            "It always executes whether an exception was thrown or not",
                            "Only if exception occurred",
                            "Only if no exception occurred",
                            "Only in debug mode"
                        ],
                        "correctAnswer": "It always executes whether an exception was thrown or not",
                        "explanation": "The finally block is guaranteed to execute for cleanup."
                    },
                    {
                        "id": "java-u10-3",
                        "title": "Throwing an Exception",
                        "type": "fill_blank",
                        "prompt": "Throw an IllegalArgumentException when chai count is negative:",
                        "dialogText": "Bittu validates snack input:",
                        "codeSnippet": "if (count < 0) {\n  _____ new IllegalArgumentException(\"Negative count!\");\n}",
                        "options": [
                            "throw",
                            "throws",
                            "raise",
                            "error"
                        ],
                        "correctAnswer": "throw",
                        "explanation": "The \"throw\" keyword explicitly throws an exception object."
                    },
                    {
                        "id": "java-u10-4",
                        "title": "Throws Method Header Declaration",
                        "type": "fill_blank",
                        "prompt": "Declare that method may throw IOException in signature:",
                        "dialogText": "Hawa Singh reads police report file:",
                        "codeSnippet": "public void readFile() _____ IOException { }",
                        "options": [
                            "throws",
                            "throw",
                            "catch",
                            "raises"
                        ],
                        "correctAnswer": "throws",
                        "explanation": "The \"throws\" keyword declares checked exceptions a method might propagate."
                    },
                    {
                        "id": "java-u10-5",
                        "title": "Checked vs Unchecked Exceptions",
                        "type": "choice",
                        "prompt": "Which base class do unchecked runtime exceptions in Java inherit from?",
                        "dialogText": "Chittu categorizes exceptions:",
                        "codeSnippet": "NullPointerException and ArithmeticException",
                        "options": [
                            "RuntimeException",
                            "IOException",
                            "Error",
                            "ThrowableDirect"
                        ],
                        "correctAnswer": "RuntimeException",
                        "explanation": "Exceptions extending RuntimeException are unchecked (no mandatory try-catch needed)."
                    },
                    {
                        "id": "java-u10-6",
                        "title": "Try-with-Resources AutoCloseable",
                        "type": "arrange",
                        "prompt": "Assemble try-with-resources statement automatically closing Scanner:",
                        "dialogText": "Clean up scanner resources:",
                        "codeSnippet": null,
                        "blocks": [
                            "try (Scanner sc = new Scanner(System.in)) {",
                            "int n = sc.nextInt();",
                            "}",
                            "catch (Exception e) {}",
                            "finally"
                        ],
                        "correctOrder": [
                            "try (Scanner sc = new Scanner(System.in)) {",
                            "int n = sc.nextInt();",
                            "}"
                        ],
                        "explanation": "Try-with-resources automatically closes AutoCloseable resources upon block exit."
                    },
                    {
                        "id": "java-u10-7",
                        "title": "getMessage() Method",
                        "type": "fill_blank",
                        "prompt": "Print human-readable description message from caught exception e:",
                        "dialogText": "Log error details:",
                        "codeSnippet": "System.out.println(e._____());",
                        "options": [
                            "getMessage",
                            "message",
                            "getDetails",
                            "toString()"
                        ],
                        "correctAnswer": "getMessage",
                        "explanation": "e.getMessage() returns the error message string."
                    },
                    {
                        "id": "java-u10-8",
                        "title": "Multiple Catch Blocks",
                        "type": "choice",
                        "prompt": "How should multiple catch blocks be ordered when catching subclasses and superclasses?",
                        "dialogText": "Chittu reviews exception handling order:",
                        "codeSnippet": "catch(FileNotFoundException) vs catch(IOException)",
                        "options": [
                            "Subclass exceptions must be caught before more general superclass exceptions",
                            "Superclasses first",
                            "Order does not matter",
                            "Alphabetical order"
                        ],
                        "correctAnswer": "Subclass exceptions must be caught before more general superclass exceptions",
                        "explanation": "More specific subclasses must precede general superclasses to prevent unreachable catch blocks."
                    },
                    {
                        "id": "java-u10-9",
                        "title": "Custom Exception Class",
                        "type": "arrange",
                        "prompt": "Assemble custom OutOfchaiException class extending Exception:",
                        "dialogText": "Bittu kitchen emergency alert:",
                        "codeSnippet": null,
                        "blocks": [
                            "public class OutOfchaiException",
                            "extends Exception {",
                            "public OutOfchaiException(String msg) { super(msg); }",
                            "}",
                            "implements"
                        ],
                        "correctOrder": [
                            "public class OutOfchaiException",
                            "extends Exception {",
                            "public OutOfchaiException(String msg) { super(msg); }",
                            "}"
                        ],
                        "explanation": "Custom exceptions extend Exception (checked) or RuntimeException (unchecked)."
                    },
                    {
                        "id": "java-u10-10",
                        "title": "Java Master Capstone",
                        "type": "choice",
                        "prompt": "Congratulations! What core principle makes enterprise Java resilient and scalable?",
                        "dialogText": "Complete Java Master Certification with Bittu & Chittu:",
                        "codeSnippet": "Type-Safety + OOP Encapsulation + Robust Exception Handling + Cross-Platform JVM Bytecode",
                        "options": [
                            "Type-Safety + OOP Encapsulation + Robust Exception Handling + Cross-Platform JVM Bytecode",
                            "Because it has no compiler",
                            "Because it requires no types",
                            "Because it only runs inside HTML"
                        ],
                        "correctAnswer": "Type-Safety + OOP Encapsulation + Robust Exception Handling + Cross-Platform JVM Bytecode",
                        "explanation": "Java powers global enterprise systems with strong typing, robust OOP, and JVM reliability!"
                    }
                ]
            }
        ]
    },
    "sql": {
        "id": "sql",
        "name": "SQL Queries",
        "icon": "<i data-lucide=\"database\" style=\"width: 18px; height: 18px; color: #0891b2;\"></i>",
        "units": [
            {
                "unitNumber": 1,
                "isPaid": false,
                "title": "Unit 1: Relational Basics & SELECT Queries",
                "desc": "Master SELECT, FROM, column projection, and basic database queries with Bittu & Chittu!",
                "guide": "<h4>Unit 1: SQL Queries</h4><p>Retrieve rows using <code>SELECT * FROM table_name;</code>. Terminate all queries with a semicolon.</p>",
                "lessons": [
                    {
                        "id": "sql-u1-1",
                        "title": "SELECT All Columns (*)",
                        "type": "arrange",
                        "prompt": "Assemble query to select all records from chai table:",
                        "dialogText": "Bittu queries the full inventory:",
                        "codeSnippet": null,
                        "blocks": [
                            "SELECT *",
                            "FROM",
                            "chai;",
                            "GET",
                            "WHERE"
                        ],
                        "correctOrder": [
                            "SELECT *",
                            "FROM",
                            "chai;"
                        ],
                        "explanation": "SELECT * retrieves all columns from the specified table."
                    },
                    {
                        "id": "sql-u1-2",
                        "title": "SELECT Specific Columns",
                        "type": "arrange",
                        "prompt": "Assemble query selecting only name and price from snacks:",
                        "dialogText": "Chittu prepares customer price sheet:",
                        "codeSnippet": null,
                        "blocks": [
                            "SELECT name, price",
                            "FROM",
                            "snacks;",
                            "FETCH",
                            "WHERE"
                        ],
                        "correctOrder": [
                            "SELECT name, price",
                            "FROM",
                            "snacks;"
                        ],
                        "explanation": "Specifying column names returns only relevant data, optimizing performance."
                    },
                    {
                        "id": "sql-u1-3",
                        "title": "Table Entity Meaning",
                        "type": "choice",
                        "prompt": "In a relational database, what does a single row (record) in a table represent?",
                        "dialogText": "Hawa Singh inspects database concepts:",
                        "codeSnippet": "Table rows vs columns",
                        "options": [
                            "A single individual data record/entity instance",
                            "A column header",
                            "A database connection",
                            "A primary key index only"
                        ],
                        "correctAnswer": "A single individual data record/entity instance",
                        "explanation": "Each row represents a distinct instance of the table entity."
                    },
                    {
                        "id": "sql-u1-4",
                        "title": "FROM Keyword",
                        "type": "fill_blank",
                        "prompt": "Specify table source for the query:",
                        "dialogText": "Select from suspects table:",
                        "codeSnippet": "SELECT name _____ suspects;",
                        "options": [
                            "FROM",
                            "IN",
                            "TABLE",
                            "OF"
                        ],
                        "correctAnswer": "FROM",
                        "explanation": "FROM specifies the table to query data from."
                    },
                    {
                        "id": "sql-u1-5",
                        "title": "Semicolon Termination",
                        "type": "choice",
                        "prompt": "What standard punctuation terminates an SQL statement in relational engines?",
                        "dialogText": "Chittu finishes database query command:",
                        "codeSnippet": "SELECT * FROM users;",
                        "options": [
                            "; (Semicolon)",
                            ". (Period)",
                            ": (Colon)",
                            "} (Brace)"
                        ],
                        "correctAnswer": "; (Semicolon)",
                        "explanation": "Semicolons terminate SQL statements."
                    },
                    {
                        "id": "sql-u1-6",
                        "title": "Column Aliases with AS",
                        "type": "arrange",
                        "prompt": "Assemble query giving column price the alias snack_cost:",
                        "dialogText": "Format report column headers:",
                        "codeSnippet": null,
                        "blocks": [
                            "SELECT price AS",
                            "snack_cost",
                            "FROM snacks;",
                            "ALIAS",
                            "RENAME"
                        ],
                        "correctOrder": [
                            "SELECT price AS",
                            "snack_cost",
                            "FROM snacks;"
                        ],
                        "explanation": "AS assigns temporary readable alias to a column in query results."
                    },
                    {
                        "id": "sql-u1-7",
                        "title": "Calculated Columns in SELECT",
                        "type": "fill_blank",
                        "prompt": "Calculate price with 10% tax in SELECT statement:",
                        "dialogText": "Calculate checkout price:",
                        "codeSnippet": "SELECT price _____ 1.10 FROM snacks;",
                        "options": [
                            "*",
                            "+",
                            "x",
                            "^"
                        ],
                        "correctAnswer": "*",
                        "explanation": "Mathematical operators can be used in projection columns."
                    },
                    {
                        "id": "sql-u1-8",
                        "title": "SQL Case Insensitivity",
                        "type": "choice",
                        "prompt": "Are standard SQL keywords like SELECT and from case-sensitive in relational databases?",
                        "dialogText": "Dr. Jhatka explains query parsing:",
                        "codeSnippet": "SELECT vs select",
                        "options": [
                            "No, SQL keywords are case-insensitive, but uppercase is convention for readability",
                            "Yes, lowercase is syntax error",
                            "Yes, only uppercase allowed",
                            "Depends on table name"
                        ],
                        "correctAnswer": "No, SQL keywords are case-insensitive, but uppercase is convention for readability",
                        "explanation": "SQL keywords are case-insensitive; uppercase is a widely adopted best practice."
                    },
                    {
                        "id": "sql-u1-9",
                        "title": "Selecting Literal Constants",
                        "type": "fill_blank",
                        "prompt": "Select string literal \"Open\" as store_status:",
                        "dialogText": "Bittu checks shop sign:",
                        "codeSnippet": "SELECT \"Open\" _____ store_status;",
                        "options": [
                            "AS",
                            "IS",
                            "NAME",
                            "TO"
                        ],
                        "correctAnswer": "AS",
                        "explanation": "SELECT literals can be returned with an alias."
                    },
                    {
                        "id": "sql-u1-10",
                        "title": "Unit 1 SQL Milestone",
                        "type": "arrange",
                        "prompt": "Assemble query selecting hero_name from heroes table:",
                        "dialogText": "Verify Furfuri heroes roster:",
                        "codeSnippet": null,
                        "blocks": [
                            "SELECT hero_name",
                            "FROM heroes;",
                            "GET ALL",
                            "WHERE",
                            "SHOW"
                        ],
                        "correctOrder": [
                            "SELECT hero_name",
                            "FROM heroes;"
                        ],
                        "explanation": "SELECT column FROM table is the core building block of all SQL queries."
                    }
                ]
            },
            {
                "unitNumber": 2,
                "isPaid": true,
                "title": "Unit 2: Row Filtering with WHERE Clause",
                "desc": "Master WHERE, comparison operators (=, !=, <, >), AND, OR, and BETWEEN!",
                "guide": "<h4>Unit 2: WHERE Filter</h4><p>Filter rows matching conditions: <code>WHERE price &lt; 20 AND category = 'Snack';</code>.</p>",
                "lessons": [
                    {
                        "id": "sql-u2-1",
                        "title": "WHERE Equality Filter",
                        "type": "arrange",
                        "prompt": "Assemble query finding suspect with name \"John\":",
                        "dialogText": "Hawa Singh looks up the crime boss:",
                        "codeSnippet": null,
                        "blocks": [
                            "SELECT * FROM suspects",
                            "WHERE name =",
                            "\"John\";",
                            "FIND",
                            "IF"
                        ],
                        "correctOrder": [
                            "SELECT * FROM suspects",
                            "WHERE name =",
                            "\"John\";"
                        ],
                        "explanation": "WHERE name = \"value\" filters rows matching exact value."
                    },
                    {
                        "id": "sql-u2-2",
                        "title": "Greater Than Comparison",
                        "type": "fill_blank",
                        "prompt": "Filter chai with price greater than 15:",
                        "dialogText": "Find premium snacks:",
                        "codeSnippet": "SELECT * FROM snacks WHERE price _____ 15;",
                        "options": [
                            ">",
                            "<",
                            ">=",
                            "="
                        ],
                        "correctAnswer": ">",
                        "explanation": "> filters records strictly greater than threshold."
                    },
                    {
                        "id": "sql-u2-3",
                        "title": "Logical AND in WHERE",
                        "type": "arrange",
                        "prompt": "Assemble query where price < 20 AND category = \"Snack\":",
                        "dialogText": "Bittu finds affordable snacks:",
                        "codeSnippet": null,
                        "blocks": [
                            "SELECT * FROM items",
                            "WHERE price < 20",
                            "AND category = \"Snack\";",
                            "&&",
                            "WITH"
                        ],
                        "correctOrder": [
                            "SELECT * FROM items",
                            "WHERE price < 20",
                            "AND category = \"Snack\";"
                        ],
                        "explanation": "AND ensures both conditions must be satisfied."
                    },
                    {
                        "id": "sql-u2-4",
                        "title": "Logical OR in WHERE",
                        "type": "fill_blank",
                        "prompt": "Find customers named \"Bittu\" OR \"Chittu\":",
                        "dialogText": "Filter Furfuri VIP accounts:",
                        "codeSnippet": "SELECT * FROM users WHERE name = \"Bittu\" _____ name = \"Chittu\";",
                        "options": [
                            "OR",
                            "AND",
                            "||",
                            "UNION"
                        ],
                        "correctAnswer": "OR",
                        "explanation": "OR returns rows matching either condition."
                    },
                    {
                        "id": "sql-u2-5",
                        "title": "BETWEEN Range Filter",
                        "type": "arrange",
                        "prompt": "Assemble query finding snacks priced between 10 and 30 rupees:",
                        "dialogText": "Chittu filters mid-range budget snacks:",
                        "codeSnippet": null,
                        "blocks": [
                            "SELECT * FROM snacks",
                            "WHERE price",
                            "BETWEEN 10 AND 30;",
                            "IN",
                            "FROM"
                        ],
                        "correctOrder": [
                            "SELECT * FROM snacks",
                            "WHERE price",
                            "BETWEEN 10 AND 30;"
                        ],
                        "explanation": "BETWEEN low AND high filters values within inclusive range."
                    },
                    {
                        "id": "sql-u2-6",
                        "title": "IN Operator for Multiple Values",
                        "type": "fill_blank",
                        "prompt": "Filter cities matching Turkpur, Dholakpur, or Pehalwanpur:",
                        "dialogText": "Hawa Singh selects patrol sectors:",
                        "codeSnippet": "SELECT * FROM stations WHERE city _____ (\"Turkpur\", \"Dholakpur\");",
                        "options": [
                            "IN",
                            "AT",
                            "MATCHES",
                            "OF"
                        ],
                        "correctAnswer": "IN",
                        "explanation": "IN (val1, val2) tests if column matches any value in list."
                    },
                    {
                        "id": "sql-u2-7",
                        "title": "NOT Operator Negation",
                        "type": "arrange",
                        "prompt": "Assemble query finding items that are NOT out of stock:",
                        "dialogText": "Check active inventory:",
                        "codeSnippet": null,
                        "blocks": [
                            "SELECT * FROM stock",
                            "WHERE NOT",
                            "is_empty = 1;",
                            "EXCEPT",
                            "UNLESS"
                        ],
                        "correctOrder": [
                            "SELECT * FROM stock",
                            "WHERE NOT",
                            "is_empty = 1;"
                        ],
                        "explanation": "NOT negates the boolean filter condition."
                    },
                    {
                        "id": "sql-u2-8",
                        "title": "Not Equal Operator",
                        "type": "choice",
                        "prompt": "Which two operators represent \"not equal to\" in standard SQL?",
                        "dialogText": "Chittu excludes cancelled orders:",
                        "codeSnippet": "status != \"Cancelled\"",
                        "options": [
                            "!= and <>",
                            "== and !==",
                            "not =",
                            "~="
                        ],
                        "correctAnswer": "!= and <>",
                        "explanation": "Both != and <> represent not-equal-to in SQL."
                    },
                    {
                        "id": "sql-u2-9",
                        "title": "NULL Value Inspection",
                        "type": "choice",
                        "prompt": "Why is WHERE phone = NULL incorrect in SQL?",
                        "dialogText": "Dr. Jhatka explains three-valued SQL logic:",
                        "codeSnippet": "phone IS NULL",
                        "options": [
                            "NULL cannot be compared with =; you must use IS NULL instead",
                            "NULL is zero",
                            "= works only for numbers",
                            "It works fine"
                        ],
                        "correctAnswer": "NULL cannot be compared with =; you must use IS NULL instead",
                        "explanation": "NULL represents missing data; equality comparisons with = always yield UNKNOWN. Use IS NULL."
                    },
                    {
                        "id": "sql-u2-10",
                        "title": "IS NOT NULL Filter",
                        "type": "fill_blank",
                        "prompt": "Select customers who have provided an email address:",
                        "dialogText": "Contact active users:",
                        "codeSnippet": "SELECT * FROM customers WHERE email IS _____ NULL;",
                        "options": [
                            "NOT",
                            "NO",
                            "EXISTS",
                            "PRESENT"
                        ],
                        "correctAnswer": "NOT",
                        "explanation": "IS NOT NULL filters rows where column has valid non-null value."
                    }
                ]
            },
            {
                "unitNumber": 3,
                "isPaid": true,
                "title": "Unit 3: Pattern Matching (LIKE) & DISTINCT",
                "desc": "Master LIKE with % and _ wildcards, and eliminate duplicate rows with DISTINCT!",
                "guide": "<h4>Unit 3: Text Search</h4><p>Use <code>LIKE 'Samo%'</code> for prefix matching and <code>DISTINCT</code> for unique values.</p>",
                "lessons": [
                    {
                        "id": "sql-u3-1",
                        "title": "LIKE Wildcard (%)",
                        "type": "arrange",
                        "prompt": "Assemble query finding snacks starting with \"Samo\":",
                        "dialogText": "Search chai variations:",
                        "codeSnippet": null,
                        "blocks": [
                            "SELECT * FROM snacks",
                            "WHERE name",
                            "LIKE \"Samo%\";",
                            "MATCH",
                            "REGEXP"
                        ],
                        "correctOrder": [
                            "SELECT * FROM snacks",
                            "WHERE name",
                            "LIKE \"Samo%\";"
                        ],
                        "explanation": "The % wildcard matches zero or more characters."
                    },
                    {
                        "id": "sql-u3-2",
                        "title": "Ends-with Pattern",
                        "type": "fill_blank",
                        "prompt": "Find all suspect emails ending with \"@furfuri.com\":",
                        "dialogText": "Hawa Singh inspects domain origins:",
                        "codeSnippet": "SELECT * FROM suspects WHERE email LIKE \"%_____\";",
                        "options": [
                            "@furfuri.com",
                            "furfuri",
                            "com",
                            "email"
                        ],
                        "correctAnswer": "@furfuri.com",
                        "explanation": "%@furfuri.com matches strings ending with that domain suffix."
                    },
                    {
                        "id": "sql-u3-3",
                        "title": "Contains Pattern (%word%)",
                        "type": "arrange",
                        "prompt": "Assemble query finding any recipe containing the word \"masala\":",
                        "dialogText": "Bittu searches spicy treats:",
                        "codeSnippet": null,
                        "blocks": [
                            "SELECT * FROM recipes",
                            "WHERE ingredients",
                            "LIKE \"%masala%\";",
                            "IN",
                            "WITH"
                        ],
                        "correctOrder": [
                            "SELECT * FROM recipes",
                            "WHERE ingredients",
                            "LIKE \"%masala%\";"
                        ],
                        "explanation": "%word% matches any text containing \"masala\" anywhere."
                    },
                    {
                        "id": "sql-u3-4",
                        "title": "Single Character Wildcard (_)",
                        "type": "choice",
                        "prompt": "What does the underscore (_) wildcard represent in an SQL LIKE clause?",
                        "dialogText": "Chittu explains wildcard symbols:",
                        "codeSnippet": "name LIKE \"M_tu\"",
                        "options": [
                            "Exactly one single character",
                            "Zero or more characters",
                            "Any number",
                            "Whitespace only"
                        ],
                        "correctAnswer": "Exactly one single character",
                        "explanation": "The underscore (_) wildcard matches exactly one character (e.g. Bittu, Matu)."
                    },
                    {
                        "id": "sql-u3-5",
                        "title": "DISTINCT Keyword",
                        "type": "arrange",
                        "prompt": "Assemble query returning unique list of cities where chai are sold:",
                        "dialogText": "Remove duplicate city rows:",
                        "codeSnippet": null,
                        "blocks": [
                            "SELECT DISTINCT",
                            "city",
                            "FROM stores;",
                            "UNIQUE",
                            "GROUP"
                        ],
                        "correctOrder": [
                            "SELECT DISTINCT",
                            "city",
                            "FROM stores;"
                        ],
                        "explanation": "SELECT DISTINCT eliminates duplicate rows from query results."
                    },
                    {
                        "id": "sql-u3-6",
                        "title": "DISTINCT Multiple Columns",
                        "type": "choice",
                        "prompt": "What does SELECT DISTINCT city, state return?",
                        "dialogText": "Chittu clarifies distinct scope:",
                        "codeSnippet": "DISTINCT city, state",
                        "options": [
                            "Unique combinations of city AND state pairs",
                            "Unique cities only",
                            "Unique states only",
                            "Syntax error"
                        ],
                        "correctAnswer": "Unique combinations of city AND state pairs",
                        "explanation": "DISTINCT applies across all projected columns combined."
                    },
                    {
                        "id": "sql-u3-7",
                        "title": "Case-Insensitive ILIKE",
                        "type": "choice",
                        "prompt": "In PostgreSQL, which operator provides case-insensitive pattern matching?",
                        "dialogText": "Hawa Singh searches without worrying about capitalization:",
                        "codeSnippet": "name ILIKE \"john%\"",
                        "options": [
                            "ILIKE",
                            "LIKE_CI",
                            "CASE_OFF",
                            "MATCH"
                        ],
                        "correctAnswer": "ILIKE",
                        "explanation": "ILIKE is PostgreSQL case-insensitive pattern matching operator."
                    },
                    {
                        "id": "sql-u3-8",
                        "title": "NOT LIKE Pattern",
                        "type": "fill_blank",
                        "prompt": "Exclude any email containing \"spam\":",
                        "dialogText": "Filter clean inquiries:",
                        "codeSnippet": "SELECT * FROM messages WHERE email _____ LIKE \"%spam%\";",
                        "options": [
                            "NOT",
                            "NO",
                            "EXCLUDE",
                            "UNLESS"
                        ],
                        "correctAnswer": "NOT",
                        "explanation": "NOT LIKE negates pattern match."
                    },
                    {
                        "id": "sql-u3-9",
                        "title": "Wildcard at Fixed Position",
                        "type": "choice",
                        "prompt": "Which pattern matches names with exactly 4 letters starting with M?",
                        "dialogText": "Bittu 4-letter name search:",
                        "codeSnippet": "name LIKE \"M___\"",
                        "options": [
                            "\"M___\" (M followed by 3 underscores)",
                            "\"M%\"",
                            "\"M*3\"",
                            "\"M.{3}\""
                        ],
                        "correctAnswer": "\"M___\" (M followed by 3 underscores)",
                        "explanation": "M + 3 underscores matches exactly 4-letter words starting with M."
                    },
                    {
                        "id": "sql-u3-10",
                        "title": "Escaping Wildcard Characters",
                        "type": "fill_blank",
                        "prompt": "Escape a literal % character using backslash:",
                        "dialogText": "Find discounts matching \"50%\":",
                        "codeSnippet": "SELECT * FROM coupons WHERE code LIKE \"%50\\_____%\";",
                        "options": [
                            "%",
                            "_",
                            "*",
                            "S"
                        ],
                        "correctAnswer": "%",
                        "explanation": "Escaping (\\%) matches literal percentage character."
                    }
                ]
            },
            {
                "unitNumber": 4,
                "isPaid": true,
                "title": "Unit 4: Sorting & Pagination (ORDER BY & LIMIT)",
                "desc": "Master ORDER BY ASC/DESC, multi-column sorting, LIMIT, and OFFSET pagination!",
                "guide": "<h4>Unit 4: Sorting & Limits</h4><p>Sort results using <code>ORDER BY price DESC LIMIT 10;</code>.</p>",
                "lessons": [
                    {
                        "id": "sql-u4-1",
                        "title": "ORDER BY Ascending Default",
                        "type": "arrange",
                        "prompt": "Assemble query sorting snacks by price from lowest to highest:",
                        "dialogText": "Bittu finds cheapest chai first:",
                        "codeSnippet": null,
                        "blocks": [
                            "SELECT * FROM snacks",
                            "ORDER BY",
                            "price ASC;",
                            "SORT",
                            "BY"
                        ],
                        "correctOrder": [
                            "SELECT * FROM snacks",
                            "ORDER BY",
                            "price ASC;"
                        ],
                        "explanation": "ORDER BY column ASC sorts ascending (lowest first, default)."
                    },
                    {
                        "id": "sql-u4-2",
                        "title": "ORDER BY Descending (DESC)",
                        "type": "fill_blank",
                        "prompt": "Sort customers by total_orders from highest to lowest:",
                        "dialogText": "Rank most loyal customers:",
                        "codeSnippet": "SELECT * FROM customers ORDER BY total_orders _____;",
                        "options": [
                            "DESC",
                            "DOWN",
                            "HIGH",
                            "MAX"
                        ],
                        "correctAnswer": "DESC",
                        "explanation": "DESC sorts in descending order (highest/newest first)."
                    },
                    {
                        "id": "sql-u4-3",
                        "title": "Multi-Column Sorting",
                        "type": "arrange",
                        "prompt": "Assemble query sorting by city ASC, then by price DESC:",
                        "dialogText": "Chittu organizes multi-tier pricing:",
                        "codeSnippet": null,
                        "blocks": [
                            "SELECT * FROM snacks",
                            "ORDER BY",
                            "city ASC, price DESC;",
                            "THEN",
                            "AND"
                        ],
                        "correctOrder": [
                            "SELECT * FROM snacks",
                            "ORDER BY",
                            "city ASC, price DESC;"
                        ],
                        "explanation": "Multiple sort columns are evaluated in left-to-right priority."
                    },
                    {
                        "id": "sql-u4-4",
                        "title": "LIMIT Clause",
                        "type": "fill_blank",
                        "prompt": "Restrict result output to top 5 items:",
                        "dialogText": "Show top 5 chai fans on leaderboard:",
                        "codeSnippet": "SELECT * FROM leaderboard ORDER BY score DESC LIMIT _____;",
                        "options": [
                            "5",
                            "TOP",
                            "MAX",
                            "FIRST"
                        ],
                        "correctAnswer": "5",
                        "explanation": "LIMIT N restricts output to maximum N rows."
                    },
                    {
                        "id": "sql-u4-5",
                        "title": "OFFSET for Pagination",
                        "type": "arrange",
                        "prompt": "Assemble query skipping first 10 rows and returning next 5 rows:",
                        "dialogText": "Display page 2 of suspect directory:",
                        "codeSnippet": null,
                        "blocks": [
                            "SELECT * FROM suspects",
                            "LIMIT 5",
                            "OFFSET 10;",
                            "SKIP",
                            "PAGE"
                        ],
                        "correctOrder": [
                            "SELECT * FROM suspects",
                            "LIMIT 5",
                            "OFFSET 10;"
                        ],
                        "explanation": "LIMIT 5 OFFSET 10 skips 10 rows and fetches the next 5."
                    },
                    {
                        "id": "sql-u4-6",
                        "title": "Finding Maximum Record with LIMIT 1",
                        "type": "arrange",
                        "prompt": "Assemble query finding the single most expensive chai:",
                        "dialogText": "Bittu looks up king chai:",
                        "codeSnippet": null,
                        "blocks": [
                            "SELECT * FROM snacks",
                            "ORDER BY price DESC",
                            "LIMIT 1;",
                            "MAX()",
                            "FIRST"
                        ],
                        "correctOrder": [
                            "SELECT * FROM snacks",
                            "ORDER BY price DESC",
                            "LIMIT 1;"
                        ],
                        "explanation": "ORDER BY DESC LIMIT 1 finds the single maximum record."
                    },
                    {
                        "id": "sql-u4-7",
                        "title": "Sorting Text Alphabetically",
                        "type": "fill_blank",
                        "prompt": "Sort suspects alphabetically by last_name:",
                        "dialogText": "Hawa Singh alphabetizes filing cabinet:",
                        "codeSnippet": "SELECT * FROM suspects ORDER BY last_name _____;",
                        "options": [
                            "ASC",
                            "ALPHA",
                            "A_Z",
                            "UP"
                        ],
                        "correctAnswer": "ASC",
                        "explanation": "ASC sorts text alphabetically from A to Z."
                    },
                    {
                        "id": "sql-u4-8",
                        "title": "NULLs Sorting Order",
                        "type": "choice",
                        "prompt": "In standard SQL, where do NULL values sort by default when sorting ASC?",
                        "dialogText": "Chittu checks null placement:",
                        "codeSnippet": "ORDER BY score ASC",
                        "options": [
                            "At the beginning or end depending on SQL dialect (NULLS FIRST / NULLS LAST)",
                            "They are deleted",
                            "Converted to 0",
                            "Throws error"
                        ],
                        "correctAnswer": "At the beginning or end depending on SQL dialect (NULLS FIRST / NULLS LAST)",
                        "explanation": "NULL sorting can be controlled explicitly using NULLS FIRST or NULLS LAST."
                    },
                    {
                        "id": "sql-u4-9",
                        "title": "Sorting by Column Position",
                        "type": "choice",
                        "prompt": "What does ORDER BY 2 DESC mean?",
                        "dialogText": "Dr. Jhatka reviews legacy query shortcut:",
                        "codeSnippet": "SELECT name, price FROM snacks ORDER BY 2 DESC;",
                        "options": [
                            "Sorts by the second column (price) descending",
                            "Sorts by 2 rows",
                            "Divides by 2",
                            "Invalid syntax"
                        ],
                        "correctAnswer": "Sorts by the second column (price) descending",
                        "explanation": "Numbers in ORDER BY refer to 1-based column position in SELECT projection."
                    },
                    {
                        "id": "sql-u4-10",
                        "title": "Clause Execution Order",
                        "type": "choice",
                        "prompt": "Which clause is executed last among SELECT, WHERE, ORDER BY, LIMIT?",
                        "dialogText": "Chittu explains query engine pipeline:",
                        "codeSnippet": "WHERE -> SELECT -> ORDER BY -> LIMIT",
                        "options": [
                            "LIMIT (and OFFSET)",
                            "WHERE",
                            "FROM",
                            "SELECT"
                        ],
                        "correctAnswer": "LIMIT (and OFFSET)",
                        "explanation": "LIMIT is applied at the very end after rows are filtered, projected, and sorted."
                    }
                ]
            },
            {
                "unitNumber": 5,
                "isPaid": true,
                "title": "Unit 5: Aggregate Functions & Calculations",
                "desc": "Master COUNT(), SUM(), AVG(), MIN(), and MAX() summary analytics with Bittu & Chittu!",
                "guide": "<h4>Unit 5: Aggregates</h4><p>Aggregate functions collapse multiple rows into summary statistics: <code>SELECT AVG(price) FROM snacks;</code>.</p>",
                "lessons": [
                    {
                        "id": "sql-u5-1",
                        "title": "COUNT(*) Total Rows",
                        "type": "arrange",
                        "prompt": "Assemble query counting total number of rows in orders table:",
                        "dialogText": "Bittu counts total lifetime orders:",
                        "codeSnippet": null,
                        "blocks": [
                            "SELECT",
                            "COUNT(*)",
                            "FROM orders;",
                            "SUM",
                            "TOTAL"
                        ],
                        "correctOrder": [
                            "SELECT",
                            "COUNT(*)",
                            "FROM orders;"
                        ],
                        "explanation": "COUNT(*) tallies the total number of rows matching query criteria."
                    },
                    {
                        "id": "sql-u5-2",
                        "title": "COUNT(column) vs COUNT(*)",
                        "type": "choice",
                        "prompt": "What is the crucial difference between COUNT(phone) and COUNT(*)?",
                        "dialogText": "Chittu checks customer phone registration:",
                        "codeSnippet": "COUNT(phone) vs COUNT(*)",
                        "options": [
                            "COUNT(phone) ignores NULL values, whereas COUNT(*) counts all rows",
                            "They are completely identical",
                            "COUNT(*) is slower",
                            "COUNT(column) counts distinct values"
                        ],
                        "correctAnswer": "COUNT(phone) ignores NULL values, whereas COUNT(*) counts all rows",
                        "explanation": "COUNT(column_name) skips NULL cells; COUNT(*) counts entire rows."
                    },
                    {
                        "id": "sql-u5-3",
                        "title": "SUM Function",
                        "type": "fill_blank",
                        "prompt": "Calculate total revenue by summing amount column in orders:",
                        "dialogText": "Calculate day total sales:",
                        "codeSnippet": "SELECT _____(amount) FROM orders;",
                        "options": [
                            "SUM",
                            "TOTAL",
                            "ADD",
                            "COUNT"
                        ],
                        "correctAnswer": "SUM",
                        "explanation": "SUM() returns total sum of all non-null numeric values in column."
                    },
                    {
                        "id": "sql-u5-4",
                        "title": "AVG Function",
                        "type": "arrange",
                        "prompt": "Assemble query calculating average price of all snacks:",
                        "dialogText": "Chittu calculates benchmark meal price:",
                        "codeSnippet": null,
                        "blocks": [
                            "SELECT",
                            "AVG(price)",
                            "FROM snacks;",
                            "MEAN",
                            "MEDIAN"
                        ],
                        "correctOrder": [
                            "SELECT",
                            "AVG(price)",
                            "FROM snacks;"
                        ],
                        "explanation": "AVG() computes mathematical mean of column values."
                    },
                    {
                        "id": "sql-u5-5",
                        "title": "MIN and MAX Functions",
                        "type": "arrange",
                        "prompt": "Assemble query finding lowest and highest price in snacks:",
                        "dialogText": "Dr. Jhatka checks price boundaries:",
                        "codeSnippet": null,
                        "blocks": [
                            "SELECT MIN(price),",
                            "MAX(price)",
                            "FROM snacks;",
                            "LOW",
                            "HIGH"
                        ],
                        "correctOrder": [
                            "SELECT MIN(price),",
                            "MAX(price)",
                            "FROM snacks;"
                        ],
                        "explanation": "MIN() and MAX() find smallest and largest values respectively."
                    },
                    {
                        "id": "sql-u5-6",
                        "title": "Counting Distinct Values",
                        "type": "fill_blank",
                        "prompt": "Count number of distinct cities in customers table:",
                        "dialogText": "How many unique cities are served:",
                        "codeSnippet": "SELECT COUNT(_____ city) FROM customers;",
                        "options": [
                            "DISTINCT",
                            "UNIQUE",
                            "DIFFERENT",
                            "SEPARATE"
                        ],
                        "correctAnswer": "DISTINCT",
                        "explanation": "COUNT(DISTINCT col) counts only unique non-duplicate values."
                    },
                    {
                        "id": "sql-u5-7",
                        "title": "Combining Filter with Aggregate",
                        "type": "arrange",
                        "prompt": "Assemble query calculating total sales for today only:",
                        "dialogText": "Bittu sums daily revenue:",
                        "codeSnippet": null,
                        "blocks": [
                            "SELECT SUM(amount)",
                            "FROM sales",
                            "WHERE date = CURRENT_DATE;",
                            "GROUP",
                            "HAVING"
                        ],
                        "correctOrder": [
                            "SELECT SUM(amount)",
                            "FROM sales",
                            "WHERE date = CURRENT_DATE;"
                        ],
                        "explanation": "WHERE filters rows before aggregate calculation occurs."
                    },
                    {
                        "id": "sql-u5-8",
                        "title": "Round Function with AVG",
                        "type": "fill_blank",
                        "prompt": "Round average price to 2 decimal places:",
                        "dialogText": "Format currency cleanly:",
                        "codeSnippet": "SELECT _____(AVG(price), 2) FROM snacks;",
                        "options": [
                            "ROUND",
                            "TRUNC",
                            "FORMAT",
                            "DECIMAL"
                        ],
                        "correctAnswer": "ROUND",
                        "explanation": "ROUND(num, places) rounds decimals to specified precision."
                    },
                    {
                        "id": "sql-u5-9",
                        "title": "Aggregate Aliasing",
                        "type": "fill_blank",
                        "prompt": "Give computed average the alias avg_chai_price:",
                        "dialogText": "Label output column for dashboard:",
                        "codeSnippet": "SELECT AVG(price) _____ avg_chai_price FROM snacks;",
                        "options": [
                            "AS",
                            "IS",
                            "NAME",
                            "TO"
                        ],
                        "correctAnswer": "AS",
                        "explanation": "AS gives meaningful column names to aggregate results."
                    },
                    {
                        "id": "sql-u5-10",
                        "title": "Aggregate on Empty Result Set",
                        "type": "choice",
                        "prompt": "What does SUM(price) return if WHERE condition matches 0 rows?",
                        "dialogText": "Chittu tests edge cases:",
                        "codeSnippet": "SELECT SUM(price) FROM snacks WHERE 1 = 0",
                        "options": [
                            "NULL",
                            "0",
                            "Throws error",
                            "Empty string"
                        ],
                        "correctAnswer": "NULL",
                        "explanation": "Aggregate math functions (SUM, AVG, MIN, MAX) return NULL when matching zero rows."
                    }
                ]
            },
            {
                "unitNumber": 6,
                "isPaid": true,
                "title": "Unit 6: Data Grouping with GROUP BY & HAVING",
                "desc": "Master GROUP BY category, aggregating subsets, and filtering groups with HAVING!",
                "guide": "<h4>Unit 6: GROUP BY</h4><p>Use <code>GROUP BY category</code> to calculate statistics per segment. Filter aggregates with <code>HAVING</code>.</p>",
                "lessons": [
                    {
                        "id": "sql-u6-1",
                        "title": "Basic GROUP BY Query",
                        "type": "arrange",
                        "prompt": "Assemble query calculating average price per category:",
                        "dialogText": "Compare chai vs sweets:",
                        "codeSnippet": null,
                        "blocks": [
                            "SELECT category, AVG(price)",
                            "FROM snacks",
                            "GROUP BY category;",
                            "ORDER",
                            "SPLIT"
                        ],
                        "correctOrder": [
                            "SELECT category, AVG(price)",
                            "FROM snacks",
                            "GROUP BY category;"
                        ],
                        "explanation": "GROUP BY groups rows sharing the same category value."
                    },
                    {
                        "id": "sql-u6-2",
                        "title": "Counting per Category",
                        "type": "fill_blank",
                        "prompt": "Count total items belonging to each category:",
                        "dialogText": "Inventory per category:",
                        "codeSnippet": "SELECT category, COUNT(*) FROM items GROUP _____ category;",
                        "options": [
                            "BY",
                            "ON",
                            "WITH",
                            "IN"
                        ],
                        "correctAnswer": "BY",
                        "explanation": "GROUP BY clause groups records by specified column."
                    },
                    {
                        "id": "sql-u6-3",
                        "title": "HAVING vs WHERE Difference",
                        "type": "choice",
                        "prompt": "What is the primary difference between WHERE and HAVING in SQL?",
                        "dialogText": "Chittu explains filtering order:",
                        "codeSnippet": "WHERE vs HAVING",
                        "options": [
                            "WHERE filters raw individual rows BEFORE grouping; HAVING filters aggregated groups AFTER grouping",
                            "They are exact synonyms",
                            "HAVING is only for text",
                            "WHERE runs after GROUP BY"
                        ],
                        "correctAnswer": "WHERE filters raw individual rows BEFORE grouping; HAVING filters aggregated groups AFTER grouping",
                        "explanation": "WHERE filters rows; HAVING filters aggregated calculations (like COUNT(*) > 5)."
                    },
                    {
                        "id": "sql-u6-4",
                        "title": "HAVING Filter on COUNT",
                        "type": "arrange",
                        "prompt": "Assemble query finding categories having more than 5 products:",
                        "dialogText": "Find popular snack categories:",
                        "codeSnippet": null,
                        "blocks": [
                            "SELECT category, COUNT(*)",
                            "FROM snacks",
                            "GROUP BY category",
                            "HAVING COUNT(*) > 5;",
                            "WHERE"
                        ],
                        "correctOrder": [
                            "SELECT category, COUNT(*)",
                            "FROM snacks",
                            "GROUP BY category",
                            "HAVING COUNT(*) > 5;"
                        ],
                        "explanation": "HAVING filters aggregated groups based on summary metric."
                    },
                    {
                        "id": "sql-u6-5",
                        "title": "HAVING Filter on SUM",
                        "type": "fill_blank",
                        "prompt": "Filter customers whose total spend exceeds 1000 rupees:",
                        "dialogText": "Identify VIP spenders:",
                        "codeSnippet": "SELECT customer_id, SUM(amount) FROM orders GROUP BY customer_id _____ SUM(amount) > 1000;",
                        "options": [
                            "HAVING",
                            "WHERE",
                            "WHEN",
                            "FILTER"
                        ],
                        "correctAnswer": "HAVING",
                        "explanation": "HAVING filters aggregate function values."
                    },
                    {
                        "id": "sql-u6-6",
                        "title": "Grouping by Multiple Columns",
                        "type": "arrange",
                        "prompt": "Assemble query grouping by city and then by category:",
                        "dialogText": "Furfuri regional sales breakdown:",
                        "codeSnippet": null,
                        "blocks": [
                            "SELECT city, category, SUM(sales)",
                            "FROM orders",
                            "GROUP BY city, category;",
                            "SPLIT",
                            "MERGE"
                        ],
                        "correctOrder": [
                            "SELECT city, category, SUM(sales)",
                            "FROM orders",
                            "GROUP BY city, category;"
                        ],
                        "explanation": "GROUP BY col1, col2 aggregates at the combined sub-segment level."
                    },
                    {
                        "id": "sql-u6-7",
                        "title": "Sorting Grouped Results",
                        "type": "fill_blank",
                        "prompt": "Sort grouped categories by total revenue descending:",
                        "dialogText": "Top grossing category first:",
                        "codeSnippet": "SELECT category, SUM(amount) FROM orders GROUP BY category ORDER BY SUM(amount) _____;",
                        "options": [
                            "DESC",
                            "ASC",
                            "TOP",
                            "HIGH"
                        ],
                        "correctAnswer": "DESC",
                        "explanation": "ORDER BY applies smoothly to aggregate columns."
                    },
                    {
                        "id": "sql-u6-8",
                        "title": "The Non-Aggregated Column Rule",
                        "type": "choice",
                        "prompt": "Why does SELECT name, category, AVG(price) FROM snacks GROUP BY category cause an error in strict SQL?",
                        "dialogText": "Chittu warns of grouping errors:",
                        "codeSnippet": "Strict group by validation",
                        "options": [
                            "\"name\" is neither aggregated nor included in the GROUP BY clause",
                            "AVG requires parentheses",
                            "name is reserved",
                            "Too many columns"
                        ],
                        "correctAnswer": "\"name\" is neither aggregated nor included in the GROUP BY clause",
                        "explanation": "In strict SQL, any non-aggregated column in SELECT must appear in the GROUP BY clause."
                    },
                    {
                        "id": "sql-u6-9",
                        "title": "Filtering Rows Then Groups",
                        "type": "arrange",
                        "prompt": "Assemble query filtering status=\"Active\" with WHERE and total>3 with HAVING:",
                        "dialogText": "Chittu combines both filters in pipeline:",
                        "codeSnippet": null,
                        "blocks": [
                            "SELECT category, COUNT(*)",
                            "FROM items WHERE status = \"Active\"",
                            "GROUP BY category",
                            "HAVING COUNT(*) > 3;",
                            "ORDER"
                        ],
                        "correctOrder": [
                            "SELECT category, COUNT(*)",
                            "FROM items WHERE status = \"Active\"",
                            "GROUP BY category",
                            "HAVING COUNT(*) > 3;"
                        ],
                        "explanation": "Execution order: WHERE filters rows -> GROUP BY creates groups -> HAVING filters groups."
                    },
                    {
                        "id": "sql-u6-10",
                        "title": "Min/Max per Group",
                        "type": "fill_blank",
                        "prompt": "Find lowest price in each category:",
                        "dialogText": "Budget option per snack line:",
                        "codeSnippet": "SELECT category, _____(price) FROM snacks GROUP BY category;",
                        "options": [
                            "MIN",
                            "LOW",
                            "LEAST",
                            "SMALLEST"
                        ],
                        "correctAnswer": "MIN",
                        "explanation": "MIN() computes the lowest value for each group."
                    }
                ]
            },
            {
                "unitNumber": 7,
                "isPaid": true,
                "title": "Unit 7: Relational Joins (INNER JOIN)",
                "desc": "Master primary keys, foreign keys, INNER JOIN, and combining multi-table records!",
                "guide": "<h4>Unit 7: Joins</h4><p>Combine rows from multiple tables using <code>INNER JOIN tableB ON tableA.id = tableB.foreign_id</code>.</p>",
                "lessons": [
                    {
                        "id": "sql-u7-1",
                        "title": "Primary Key vs Foreign Key",
                        "type": "choice",
                        "prompt": "What connects an order in orders table to a customer in customers table?",
                        "dialogText": "Chittu explains relational data modeling:",
                        "codeSnippet": "orders.customer_id references customers.id",
                        "options": [
                            "Foreign key in orders references Primary key in customers",
                            "Table name",
                            "Alphabetical index",
                            "Column order"
                        ],
                        "correctAnswer": "Foreign key in orders references Primary key in customers",
                        "explanation": "Foreign keys establish relational links to primary keys in related tables."
                    },
                    {
                        "id": "sql-u7-2",
                        "title": "INNER JOIN Syntax",
                        "type": "arrange",
                        "prompt": "Assemble query joining orders with customers on customer_id:",
                        "dialogText": "Match orders with buyer names:",
                        "codeSnippet": null,
                        "blocks": [
                            "SELECT orders.id, customers.name",
                            "FROM orders",
                            "INNER JOIN customers",
                            "ON orders.customer_id = customers.id;",
                            "WHERE"
                        ],
                        "correctOrder": [
                            "SELECT orders.id, customers.name",
                            "FROM orders",
                            "INNER JOIN customers",
                            "ON orders.customer_id = customers.id;"
                        ],
                        "explanation": "INNER JOIN returns rows where matching keys exist in both tables."
                    },
                    {
                        "id": "sql-u7-3",
                        "title": "Table Aliases in JOIN",
                        "type": "arrange",
                        "prompt": "Assemble join using short table aliases o and c:",
                        "dialogText": "Clean query formatting:",
                        "codeSnippet": null,
                        "blocks": [
                            "SELECT o.id, c.name",
                            "FROM orders o",
                            "JOIN customers c",
                            "ON o.customer_id = c.id;",
                            "WITH"
                        ],
                        "correctOrder": [
                            "SELECT o.id, c.name",
                            "FROM orders o",
                            "JOIN customers c",
                            "ON o.customer_id = c.id;"
                        ],
                        "explanation": "Short aliases (orders o) make multi-table queries concise and readable."
                    },
                    {
                        "id": "sql-u7-4",
                        "title": "ON Clause Requirement",
                        "type": "fill_blank",
                        "prompt": "Specify join predicate connecting crime_records to suspects on suspect_id:",
                        "dialogText": "Hawa Singh links case files to John:",
                        "codeSnippet": "SELECT * FROM crime_records r JOIN suspects s _____ r.suspect_id = s.id;",
                        "options": [
                            "ON",
                            "WHERE",
                            "MATCH",
                            "USING"
                        ],
                        "correctAnswer": "ON",
                        "explanation": "The ON keyword specifies join condition connecting keys."
                    },
                    {
                        "id": "sql-u7-5",
                        "title": "INNER JOIN Behavior with Unmatched Rows",
                        "type": "choice",
                        "prompt": "What happens to rows in Table A that have no matching key in Table B in an INNER JOIN?",
                        "dialogText": "Chittu explains join filtering behavior:",
                        "codeSnippet": "INNER JOIN matching",
                        "options": [
                            "Unmatched rows from both tables are excluded from results",
                            "They are filled with NULLs",
                            "They are duplicated",
                            "Throws error"
                        ],
                        "correctAnswer": "Unmatched rows from both tables are excluded from results",
                        "explanation": "INNER JOIN strictly includes rows with corresponding matches in both tables."
                    },
                    {
                        "id": "sql-u7-6",
                        "title": "Joining 3 Tables",
                        "type": "arrange",
                        "prompt": "Assemble query joining orders to customers and items:",
                        "dialogText": "Trace order buyer and purchased chai:",
                        "codeSnippet": null,
                        "blocks": [
                            "SELECT o.id, c.name, i.title",
                            "FROM orders o",
                            "JOIN customers c ON o.user_id = c.id",
                            "JOIN items i ON o.item_id = i.id;",
                            "WHERE"
                        ],
                        "correctOrder": [
                            "SELECT o.id, c.name, i.title",
                            "FROM orders o",
                            "JOIN customers c ON o.user_id = c.id",
                            "JOIN items i ON o.item_id = i.id;"
                        ],
                        "explanation": "Multiple JOIN clauses chain relational lookups across 3+ tables."
                    },
                    {
                        "id": "sql-u7-7",
                        "title": "Filtering on Joined Columns",
                        "type": "fill_blank",
                        "prompt": "Filter joined orders for customer named \"Bittu\":",
                        "dialogText": "Look up Bittu orders:",
                        "codeSnippet": "SELECT * FROM orders o JOIN users u ON o.user_id = u.id _____ u.name = \"Bittu\";",
                        "options": [
                            "WHERE",
                            "HAVING",
                            "WHEN",
                            "AND"
                        ],
                        "correctAnswer": "WHERE",
                        "explanation": "WHERE filters apply to columns from all joined tables."
                    },
                    {
                        "id": "sql-u7-8",
                        "title": "Aggregating Across Joins",
                        "type": "arrange",
                        "prompt": "Assemble query calculating total chai bought per customer name:",
                        "dialogText": "Customer purchase leaderboard:",
                        "codeSnippet": null,
                        "blocks": [
                            "SELECT c.name, SUM(o.qty)",
                            "FROM customers c",
                            "JOIN orders o ON c.id = o.customer_id",
                            "GROUP BY c.name;",
                            "ORDER"
                        ],
                        "correctOrder": [
                            "SELECT c.name, SUM(o.qty)",
                            "FROM customers c",
                            "JOIN orders o ON c.id = o.customer_id",
                            "GROUP BY c.name;"
                        ],
                        "explanation": "Joining and grouping combines relational attributes with metrics."
                    },
                    {
                        "id": "sql-u7-9",
                        "title": "Ambiguous Column Error",
                        "type": "choice",
                        "prompt": "Why does SELECT id FROM orders JOIN customers ON orders.cust_id = customers.id cause an error?",
                        "dialogText": "Chittu explains name ambiguity:",
                        "codeSnippet": "Ambiguous column id",
                        "options": [
                            "Both tables have a column named \"id\", so you must prefix with table name (orders.id)",
                            "id is a reserved keyword",
                            "Joins cannot project id",
                            "Compiler timeout"
                        ],
                        "correctAnswer": "Both tables have a column named \"id\", so you must prefix with table name (orders.id)",
                        "explanation": "Columns shared by multiple tables must be explicitly qualified with table alias (e.g. o.id)."
                    },
                    {
                        "id": "sql-u7-10",
                        "title": "Self Join Concept",
                        "type": "choice",
                        "prompt": "What is a \"Self Join\" in relational database querying?",
                        "dialogText": "Hawa Singh looks up officer-to-supervisor hierarchy:",
                        "codeSnippet": "employees e1 JOIN employees e2",
                        "options": [
                            "Joining a table with itself using aliases to query hierarchical relationships",
                            "Joining without keys",
                            "Joining 10 tables",
                            "Backing up a table"
                        ],
                        "correctAnswer": "Joining a table with itself using aliases to query hierarchical relationships",
                        "explanation": "A self join pairs rows within the same table (e.g. employee to manager)."
                    }
                ]
            },
            {
                "unitNumber": 8,
                "isPaid": true,
                "title": "Unit 8: Outer Joins (LEFT JOIN & RIGHT JOIN)",
                "desc": "Master LEFT JOIN, preserving unmatched rows, finding missing records with IS NULL!",
                "guide": "<h4>Unit 8: Outer Joins</h4><p>Use <code>LEFT JOIN</code> to keep all rows from the left table, populating missing matches with <code>NULL</code>.</p>",
                "lessons": [
                    {
                        "id": "sql-u8-1",
                        "title": "LEFT JOIN Concept",
                        "type": "choice",
                        "prompt": "What is guaranteed by a LEFT JOIN between Table A and Table B?",
                        "dialogText": "Chittu lists all customers even if they never bought a chai:",
                        "codeSnippet": "customers LEFT JOIN orders",
                        "options": [
                            "All rows from Table A (left) are preserved, with NULLs for missing Table B matches",
                            "All rows from Table B are preserved",
                            "Only matching rows are kept",
                            "All rows are deleted"
                        ],
                        "correctAnswer": "All rows from Table A (left) are preserved, with NULLs for missing Table B matches",
                        "explanation": "LEFT JOIN returns 100% of left table rows regardless of whether a match exists on right."
                    },
                    {
                        "id": "sql-u8-2",
                        "title": "LEFT JOIN Syntax",
                        "type": "arrange",
                        "prompt": "Assemble query listing all customers and their orders using LEFT JOIN:",
                        "dialogText": "List all registered Furfuri citizens and orders:",
                        "codeSnippet": null,
                        "blocks": [
                            "SELECT c.name, o.id",
                            "FROM customers c",
                            "LEFT JOIN orders o",
                            "ON c.id = o.customer_id;",
                            "WHERE"
                        ],
                        "correctOrder": [
                            "SELECT c.name, o.id",
                            "FROM customers c",
                            "LEFT JOIN orders o",
                            "ON c.id = o.customer_id;"
                        ],
                        "explanation": "LEFT JOIN keeps all customers even if order.id is NULL."
                    },
                    {
                        "id": "sql-u8-3",
                        "title": "Finding Unmatched Rows with IS NULL",
                        "type": "arrange",
                        "prompt": "Assemble query finding customers who have NEVER placed any order:",
                        "dialogText": "Identify inactive accounts for promotions:",
                        "codeSnippet": null,
                        "blocks": [
                            "SELECT c.name",
                            "FROM customers c",
                            "LEFT JOIN orders o ON c.id = o.customer_id",
                            "WHERE o.id IS NULL;",
                            "LIMIT"
                        ],
                        "correctOrder": [
                            "SELECT c.name",
                            "FROM customers c",
                            "LEFT JOIN orders o ON c.id = o.customer_id",
                            "WHERE o.id IS NULL;"
                        ],
                        "explanation": "LEFT JOIN combined with WHERE right_table.id IS NULL finds records with 0 relations."
                    },
                    {
                        "id": "sql-u8-4",
                        "title": "RIGHT JOIN Concept",
                        "type": "choice",
                        "prompt": "How does a RIGHT JOIN compare to a LEFT JOIN?",
                        "dialogText": "Dr. Jhatka explains join symmetry:",
                        "codeSnippet": "Table A RIGHT JOIN Table B",
                        "options": [
                            "It preserves all rows from Table B (right table); it is the mirror of LEFT JOIN",
                            "It only works with numbers",
                            "It sorts results to the right",
                            "It deletes left rows"
                        ],
                        "correctAnswer": "It preserves all rows from Table B (right table); it is the mirror of LEFT JOIN",
                        "explanation": "RIGHT JOIN preserves all right table rows; most developers prefer LEFT JOIN for readability."
                    },
                    {
                        "id": "sql-u8-5",
                        "title": "COALESCE with NULLs in JOIN",
                        "type": "fill_blank",
                        "prompt": "Replace NULL order amounts with 0 for display:",
                        "dialogText": "Chittu formats zero-order customer totals:",
                        "codeSnippet": "SELECT c.name, _____(o.amount, 0) FROM customers c LEFT JOIN orders o ON c.id = o.cust_id;",
                        "options": [
                            "COALESCE",
                            "IFNULL",
                            "NULLIF",
                            "NVL"
                        ],
                        "correctAnswer": "COALESCE",
                        "explanation": "COALESCE(val, fallback) returns fallback if val is NULL."
                    },
                    {
                        "id": "sql-u8-6",
                        "title": "FULL OUTER JOIN",
                        "type": "choice",
                        "prompt": "What does a FULL OUTER JOIN return?",
                        "dialogText": "Compare entire stock against sales history:",
                        "codeSnippet": "FULL OUTER JOIN",
                        "options": [
                            "All rows from both tables, filling with NULL wherever matches are missing",
                            "Matching rows only",
                            "Left rows only",
                            "Cross product only"
                        ],
                        "correctAnswer": "All rows from both tables, filling with NULL wherever matches are missing",
                        "explanation": "FULL OUTER JOIN retains all records from both tables matching when possible."
                    },
                    {
                        "id": "sql-u8-7",
                        "title": "Counting Related Records with LEFT JOIN",
                        "type": "arrange",
                        "prompt": "Assemble query counting order count per customer, including 0 orders:",
                        "dialogText": "Bittu counts order totals per person:",
                        "codeSnippet": null,
                        "blocks": [
                            "SELECT c.name, COUNT(o.id)",
                            "FROM customers c",
                            "LEFT JOIN orders o ON c.id = o.customer_id",
                            "GROUP BY c.name;",
                            "ORDER"
                        ],
                        "correctOrder": [
                            "SELECT c.name, COUNT(o.id)",
                            "FROM customers c",
                            "LEFT JOIN orders o ON c.id = o.customer_id",
                            "GROUP BY c.name;"
                        ],
                        "explanation": "Using COUNT(o.id) yields 0 for users with no orders (whereas COUNT(*) would yield 1)."
                    },
                    {
                        "id": "sql-u8-8",
                        "title": "CROSS JOIN Cartesian Product",
                        "type": "choice",
                        "prompt": "If Table A has 5 rows and Table B has 4 rows, how many rows does a CROSS JOIN return?",
                        "dialogText": "Dr. Jhatka generates all snack and drink pairings:",
                        "codeSnippet": "5 chai * 4 beverages",
                        "options": [
                            "20 rows (5 * 4)",
                            "9 rows (5 + 4)",
                            "5 rows",
                            "1 row"
                        ],
                        "correctAnswer": "20 rows (5 * 4)",
                        "explanation": "CROSS JOIN produces the Cartesian product of all rows (5 * 4 = 20)."
                    },
                    {
                        "id": "sql-u8-9",
                        "title": "LEFT JOIN with Date Condition",
                        "type": "fill_blank",
                        "prompt": "Join orders placed in 2026 inside the ON predicate:",
                        "dialogText": "Filter join predicate directly:",
                        "codeSnippet": "SELECT * FROM users u LEFT JOIN orders o ON u.id = o.user_id _____ o.year = 2026;",
                        "options": [
                            "AND",
                            "WHERE",
                            "ON",
                            "WITH"
                        ],
                        "correctAnswer": "AND",
                        "explanation": "Conditions on joined table can be added with AND inside ON clause."
                    },
                    {
                        "id": "sql-u8-10",
                        "title": "Outer Join Best Practice",
                        "type": "choice",
                        "prompt": "Why do most SQL developers standardize on LEFT JOIN rather than mixing LEFT and RIGHT JOINs?",
                        "dialogText": "Chittu explains query maintainability:",
                        "codeSnippet": "Consistent join direction",
                        "options": [
                            "Consistency in left-to-right reading order makes complex queries much easier to maintain",
                            "RIGHT JOIN is deprecated",
                            "LEFT JOIN uses less memory",
                            "Browsers only support LEFT JOIN"
                        ],
                        "correctAnswer": "Consistency in left-to-right reading order makes complex queries much easier to maintain",
                        "explanation": "Writing queries purely with LEFT JOIN maintains a single consistent mental model."
                    }
                ]
            },
            {
                "unitNumber": 9,
                "isPaid": true,
                "title": "Unit 9: Data Modification (INSERT, UPDATE, DELETE)",
                "desc": "Master INSERT INTO, UPDATE SET with WHERE safety, and DELETE FROM statements!",
                "guide": "<h4>Unit 9: DML Commands</h4><p>Always verify your <code>WHERE</code> clause before running <code>UPDATE</code> or <code>DELETE</code>!</p>",
                "lessons": [
                    {
                        "id": "sql-u9-1",
                        "title": "INSERT INTO Syntax",
                        "type": "arrange",
                        "prompt": "Assemble statement inserting new chai record into snacks:",
                        "dialogText": "Bittu bakes a new recipe:",
                        "codeSnippet": null,
                        "blocks": [
                            "INSERT INTO snacks (name, price)",
                            "VALUES",
                            "(\"Paneer chai\", 25);",
                            "ADD",
                            "SET"
                        ],
                        "correctOrder": [
                            "INSERT INTO snacks (name, price)",
                            "VALUES",
                            "(\"Paneer chai\", 25);"
                        ],
                        "explanation": "INSERT INTO table (columns) VALUES (values) inserts new records."
                    },
                    {
                        "id": "sql-u9-2",
                        "title": "Inserting Multiple Rows",
                        "type": "arrange",
                        "prompt": "Assemble statement inserting two snacks in one command:",
                        "dialogText": "Add multiple snacks at once:",
                        "codeSnippet": null,
                        "blocks": [
                            "INSERT INTO snacks (name, price) VALUES",
                            "(\"Kachori\", 15),",
                            "(\"Jalebi\", 20);",
                            "PUT",
                            "NEW"
                        ],
                        "correctOrder": [
                            "INSERT INTO snacks (name, price) VALUES",
                            "(\"Kachori\", 15),",
                            "(\"Jalebi\", 20);"
                        ],
                        "explanation": "Multiple tuples separated by commas can be inserted in single statement."
                    },
                    {
                        "id": "sql-u9-3",
                        "title": "UPDATE Statement with WHERE",
                        "type": "arrange",
                        "prompt": "Assemble statement updating price of chai to 18:",
                        "dialogText": "Bittu updates snack price:",
                        "codeSnippet": null,
                        "blocks": [
                            "UPDATE snacks",
                            "SET price = 18",
                            "WHERE name = \"chai\";",
                            "MODIFY",
                            "CHANGE"
                        ],
                        "correctOrder": [
                            "UPDATE snacks",
                            "SET price = 18",
                            "WHERE name = \"chai\";"
                        ],
                        "explanation": "UPDATE table SET col = val WHERE condition mutates matching records."
                    },
                    {
                        "id": "sql-u9-4",
                        "title": "UPDATE Danger Without WHERE",
                        "type": "choice",
                        "prompt": "What catastrophic disaster occurs if you run UPDATE snacks SET price = 0; without a WHERE clause?",
                        "dialogText": "Chittu warns Bittu of dangerous SQL bug:",
                        "codeSnippet": "UPDATE without WHERE",
                        "options": [
                            "EVERY single row in the entire table has its price overwritten to 0!",
                            "Nothing happens",
                            "Only the first row changes",
                            "SQL asks for confirmation"
                        ],
                        "correctAnswer": "EVERY single row in the entire table has its price overwritten to 0!",
                        "explanation": "Omitting WHERE applies the mutation unconditionally to all rows in table."
                    },
                    {
                        "id": "sql-u9-5",
                        "title": "Updating Multiple Columns",
                        "type": "fill_blank",
                        "prompt": "Update both status and priority in one statement:",
                        "dialogText": "Hawa Singh updates case report:",
                        "codeSnippet": "UPDATE cases SET status = \"Solved\", _____ = \"Low\" WHERE id = 101;",
                        "options": [
                            "priority",
                            "set",
                            "col",
                            "val"
                        ],
                        "correctAnswer": "priority",
                        "explanation": "Multiple columns to update are separated by commas."
                    },
                    {
                        "id": "sql-u9-6",
                        "title": "DELETE FROM Statement",
                        "type": "arrange",
                        "prompt": "Assemble statement deleting suspect with id 99 from suspects table:",
                        "dialogText": "Hawa Singh clears expunged suspect record:",
                        "codeSnippet": null,
                        "blocks": [
                            "DELETE FROM suspects",
                            "WHERE",
                            "id = 99;",
                            "REMOVE",
                            "DROP"
                        ],
                        "correctOrder": [
                            "DELETE FROM suspects",
                            "WHERE",
                            "id = 99;"
                        ],
                        "explanation": "DELETE FROM table WHERE condition deletes matching rows."
                    },
                    {
                        "id": "sql-u9-7",
                        "title": "DELETE vs DROP vs TRUNCATE",
                        "type": "choice",
                        "prompt": "What is the difference between DELETE FROM table and DROP TABLE table?",
                        "dialogText": "Chittu explains DDL vs DML commands:",
                        "codeSnippet": "DELETE vs DROP",
                        "options": [
                            "DELETE removes rows but keeps table structure; DROP deletes table and schema completely",
                            "They are exact synonyms",
                            "DROP removes rows faster",
                            "DELETE deletes database"
                        ],
                        "correctAnswer": "DELETE removes rows but keeps table structure; DROP deletes table and schema completely",
                        "explanation": "DELETE deletes row data; DROP destroys table schema and definition."
                    },
                    {
                        "id": "sql-u9-8",
                        "title": "TRUNCATE TABLE Speed",
                        "type": "choice",
                        "prompt": "Why is TRUNCATE TABLE faster than DELETE FROM table for emptying huge tables?",
                        "dialogText": "Dr. Jhatka purges benchmark simulation data:",
                        "codeSnippet": "TRUNCATE TABLE",
                        "options": [
                            "TRUNCATE deallocates data pages directly without logging individual row deletions",
                            "TRUNCATE uses GPU",
                            "DELETE is compressed",
                            "They take identical time"
                        ],
                        "correctAnswer": "TRUNCATE deallocates data pages directly without logging individual row deletions",
                        "explanation": "TRUNCATE resets table extents with minimal transaction log overhead."
                    },
                    {
                        "id": "sql-u9-9",
                        "title": "Transactions: COMMIT and ROLLBACK",
                        "type": "choice",
                        "prompt": "How do you undo uncommitted database changes made inside a transaction block?",
                        "dialogText": "Hawa Singh aborts corrupted transaction:",
                        "codeSnippet": "ROLLBACK;",
                        "options": [
                            "Execute ROLLBACK;",
                            "Execute COMMIT;",
                            "Restart computer",
                            "Run DELETE"
                        ],
                        "correctAnswer": "Execute ROLLBACK;",
                        "explanation": "ROLLBACK reverts all changes made within current transaction block."
                    },
                    {
                        "id": "sql-u9-10",
                        "title": "DML Safety Best Practice",
                        "type": "choice",
                        "prompt": "What should you do before running a risky UPDATE or DELETE in production?",
                        "dialogText": "Chittu shares senior engineer wisdom:",
                        "codeSnippet": "Test query before running write",
                        "options": [
                            "Run a SELECT query with the exact same WHERE clause first to verify matching rows",
                            "Disconnect internet",
                            "Drop indexes",
                            "Disable backups"
                        ],
                        "correctAnswer": "Run a SELECT query with the exact same WHERE clause first to verify matching rows",
                        "explanation": "Running SELECT with identical WHERE clause confirms exactly which rows will be affected."
                    }
                ]
            },
            {
                "unitNumber": 10,
                "isPaid": true,
                "title": "Unit 10: Table Schema (DDL) & SQL Mastery",
                "desc": "Master CREATE TABLE, PRIMARY KEY, FOREIGN KEY, NOT NULL constraints, and SQL Master Capstone!",
                "guide": "<h4>Unit 10: Schema Design</h4><p>Define robust relational schemas: <code>CREATE TABLE heroes (id INT PRIMARY KEY, name VARCHAR(100) NOT NULL);</code>.</p>",
                "lessons": [
                    {
                        "id": "sql-u10-1",
                        "title": "CREATE TABLE Statement",
                        "type": "arrange",
                        "prompt": "Assemble statement creating snacks table with id and name:",
                        "dialogText": "Design fresh database schema for chai store:",
                        "codeSnippet": null,
                        "blocks": [
                            "CREATE TABLE snacks (",
                            "id INT PRIMARY KEY,",
                            "name VARCHAR(100) NOT NULL",
                            ");",
                            "NEW TABLE"
                        ],
                        "correctOrder": [
                            "CREATE TABLE snacks (",
                            "id INT PRIMARY KEY,",
                            "name VARCHAR(100) NOT NULL",
                            ");"
                        ],
                        "explanation": "CREATE TABLE defines table name, column types, and constraints."
                    },
                    {
                        "id": "sql-u10-2",
                        "title": "Primary Key Constraint",
                        "type": "choice",
                        "prompt": "What two guarantees does a PRIMARY KEY constraint enforce on a column?",
                        "dialogText": "Chittu explains relational entity integrity:",
                        "codeSnippet": "PRIMARY KEY",
                        "options": [
                            "Uniqueness (no duplicates) and NOT NULL (must hold a valid value)",
                            "Only numbers allowed",
                            "Can have duplicates",
                            "Encrypted values only"
                        ],
                        "correctAnswer": "Uniqueness (no duplicates) and NOT NULL (must hold a valid value)",
                        "explanation": "Primary keys uniquely identify each row and forbid NULL entries."
                    },
                    {
                        "id": "sql-u10-3",
                        "title": "Auto Increment IDs",
                        "type": "fill_blank",
                        "prompt": "In MySQL, which keyword makes integer primary key increment automatically on insert:",
                        "dialogText": "Automatic order IDs:",
                        "codeSnippet": "id INT PRIMARY KEY _____",
                        "options": [
                            "AUTO_INCREMENT",
                            "SERIAL",
                            "IDENTITY",
                            "NEXT"
                        ],
                        "correctAnswer": "AUTO_INCREMENT",
                        "explanation": "AUTO_INCREMENT automatically assigns 1, 2, 3... to new rows."
                    },
                    {
                        "id": "sql-u10-4",
                        "title": "VARCHAR vs CHAR",
                        "type": "choice",
                        "prompt": "What is the difference between VARCHAR(50) and CHAR(50)?",
                        "dialogText": "Dr. Jhatka optimizes disk storage:",
                        "codeSnippet": "VARCHAR vs CHAR",
                        "options": [
                            "VARCHAR uses variable storage up to 50 chars; CHAR always pads spaces to full 50 chars",
                            "CHAR is for numbers",
                            "VARCHAR is deprecated",
                            "CHAR cannot store letters"
                        ],
                        "correctAnswer": "VARCHAR uses variable storage up to 50 chars; CHAR always pads spaces to full 50 chars",
                        "explanation": "VARCHAR stores variable length text without space padding overhead."
                    },
                    {
                        "id": "sql-u10-5",
                        "title": "NOT NULL Constraint",
                        "type": "fill_blank",
                        "prompt": "Ensure customer name column can never be left empty:",
                        "dialogText": "Compulsory name entry:",
                        "codeSnippet": "name VARCHAR(100) _____ NULL",
                        "options": [
                            "NOT",
                            "NO",
                            "UNLESS",
                            "DENY"
                        ],
                        "correctAnswer": "NOT",
                        "explanation": "NOT NULL forbids null entries for that column."
                    },
                    {
                        "id": "sql-u10-6",
                        "title": "DEFAULT Value Constraint",
                        "type": "fill_blank",
                        "prompt": "Set default status to \"Pending\" when new order is created:",
                        "dialogText": "Set default order state:",
                        "codeSnippet": "status VARCHAR(20) _____ \"Pending\"",
                        "options": [
                            "DEFAULT",
                            "INITIAL",
                            "VALUE",
                            "SET"
                        ],
                        "correctAnswer": "DEFAULT",
                        "explanation": "DEFAULT defines initial value when omitted in INSERT."
                    },
                    {
                        "id": "sql-u10-7",
                        "title": "FOREIGN KEY Reference Definition",
                        "type": "arrange",
                        "prompt": "Assemble foreign key constraint referencing customers(id):",
                        "dialogText": "Link orders to customer entity:",
                        "codeSnippet": null,
                        "blocks": [
                            "FOREIGN KEY (customer_id)",
                            "REFERENCES",
                            "customers(id);",
                            "CONNECT",
                            "BIND"
                        ],
                        "correctOrder": [
                            "FOREIGN KEY (customer_id)",
                            "REFERENCES",
                            "customers(id);"
                        ],
                        "explanation": "FOREIGN KEY (col) REFERENCES parent_table(id) enforces referential integrity."
                    },
                    {
                        "id": "sql-u10-8",
                        "title": "Database Indexes Concept",
                        "type": "choice",
                        "prompt": "Why do we create indexes on frequently searched columns (e.g. email)?",
                        "dialogText": "Chittu speeds up query performance:",
                        "codeSnippet": "CREATE INDEX idx_email ON users(email);",
                        "options": [
                            "To dramatically accelerate SELECT search queries from O(N) full table scans to B-Tree lookups",
                            "To compress images",
                            "To prevent inserts",
                            "To encrypt column"
                        ],
                        "correctAnswer": "To dramatically accelerate SELECT search queries from O(N) full table scans to B-Tree lookups",
                        "explanation": "Indexes provide B-Tree lookup pointers, accelerating SELECT queries from linear scans to log time."
                    },
                    {
                        "id": "sql-u10-9",
                        "title": "DROP TABLE Safety",
                        "type": "fill_blank",
                        "prompt": "Drop table only if it currently exists in database:",
                        "dialogText": "Prevent error when cleaning up temporary table:",
                        "codeSnippet": "DROP TABLE _____ EXISTS temp_orders;",
                        "options": [
                            "IF",
                            "WHEN",
                            "WHILE",
                            "CHECK"
                        ],
                        "correctAnswer": "IF",
                        "explanation": "DROP TABLE IF EXISTS avoids errors if table was already dropped."
                    },
                    {
                        "id": "sql-u10-10",
                        "title": "SQL Master Capstone",
                        "type": "choice",
                        "prompt": "Congratulations! What core principle makes relational SQL databases the foundation of modern data architecture?",
                        "dialogText": "Complete SQL Master Certification with Bittu & Chittu:",
                        "codeSnippet": "ACID Transactions + Relational Integrity + Expressive Declarative Queries + Indexed Retrieval",
                        "options": [
                            "ACID Transactions + Relational Integrity + Expressive Declarative Queries + Indexed Retrieval",
                            "Because they have no schema",
                            "Because they only store text files",
                            "Because they don't use keys"
                        ],
                        "correctAnswer": "ACID Transactions + Relational Integrity + Expressive Declarative Queries + Indexed Retrieval",
                        "explanation": "Relational SQL powers global finance, commerce, and apps with ACID guarantees and mathematical relational algebra!"
                    }
                ]
            }
        ]
    }
};


        let currentLangKey = localStorage.getItem('bittu_lang') || 'python';
        let userStats = JSON.parse(localStorage.getItem('bittu_stats') || '{"xp": 1150, "streak": 7, "gems": 450, "hearts": 5, "completed": {}}');

        function saveStats() {
            localStorage.setItem('bittu_stats', JSON.stringify(userStats));
            updateGamifyBadges();
            try {
                const rawUser = localStorage.getItem('techIndroUser') || localStorage.getItem('currentUser');
                if (rawUser) {
                    const u = JSON.parse(rawUser);
                    if (u.name) {
                        const nameEl = document.getElementById('bittuNavName');
                        if (nameEl) nameEl.innerText = u.name.split(' ')[0];
                    }
                    if (u.avatar || u.photo) {
                        const avEl = document.getElementById('bittuNavAvatar');
                        if (avEl) avEl.src = u.avatar || u.photo;
                    }
                }
            } catch (e) {}
        }

        function updateGamifyBadges() {
            document.getElementById('streakCount').innerText = userStats.streak;
            document.getElementById('gemsCount').innerText = userStats.gems;
            
            const heartsEl = document.getElementById('heartsCount');
            if (isUserPro) {
                heartsEl.innerHTML = '<span style="font-size:1.2rem; line-height:1;">∞</span>';
                document.getElementById('proNavText').innerText = 'PRO Active';
                document.getElementById('proNavBtn').style.background = 'linear-gradient(135deg, #22c55e, #16a34a)';
                document.getElementById('proNavBtn').style.borderColor = '#4ade80';
            } else {
                heartsEl.innerText = userStats.hearts;
                document.getElementById('proNavText').innerText = 'Unlock Pro';
            }

            const userXp = document.getElementById('userTotalXp');
            if (userXp) userXp.innerText = `${userStats.xp} XP`;
        }

        function toggleLangDropdown() {
            const dd = document.getElementById('langDropdown');
            dd.style.display = dd.style.display === 'none' ? 'block' : 'none';
        }

        document.addEventListener('click', function(e) {
            const btn = document.getElementById('langSelectBtn');
            const dd = document.getElementById('langDropdown');
            if (btn && dd && !btn.contains(e.target) && !dd.contains(e.target)) {
                dd.style.display = 'none';
            }
        });

        function selectLanguage(langKey) {
            currentLangKey = langKey;
            localStorage.setItem('bittu_lang', langKey);
            document.getElementById('langDropdown').style.display = 'none';
            renderCurrentCourse();
        }

        // Render Multi-Unit Path
        function renderCurrentCourse() {
            const course = COURSES[currentLangKey] || COURSES.python;
            document.getElementById('currentLangIcon').innerHTML = course.icon;
            document.getElementById('currentLangName').innerText = course.name;

            const mainContainer = document.getElementById('unitsMainContainer');
            mainContainer.innerHTML = '';

            const completedForLang = userStats.completed[currentLangKey] || [];
            const positions = ['step-center', 'step-left', 'step-center', 'step-right', 'step-center'];

            // Render Stage Filter Pills for all courses
            {
                const navBar = document.createElement('div');
                navBar.className = 'stage-nav-bar';
                navBar.innerHTML = `
                    <button class="stage-nav-pill active" onclick="filterUnitsByStage('all', this)"><i data-lucide="layers" style="width:14px;height:14px;"></i> All 10 Units (100 Tasks)</button>
                    <button class="stage-nav-pill" onclick="filterUnitsByStage('basic', this)"><i data-lucide="terminal" style="width:15px;height:15px; color:#0284c7;"></i> Stage 1: Basic (U1-5: 50 Tasks)</button>
                    <button class="stage-nav-pill" onclick="filterUnitsByStage('medium', this)"><i data-lucide="boxes" style="width:15px;height:15px; color:#f59e0b;"></i> Stage 2: Core & Medium (U6-8: 30 Tasks)</button>
                    <button class="stage-nav-pill" onclick="filterUnitsByStage('advanced', this)"><i data-lucide="line-chart" style="width:15px;height:15px; color:#10b981;"></i> Stage 3: Advanced (U9: 10 Tasks)</button>
                    <button class="stage-nav-pill" onclick="filterUnitsByStage('aiml', this)"><i data-lucide="brain-circuit" style="width:15px;height:15px; color:#8b5cf6;"></i> Stage 4: Mastery (U10: 10 Tasks)</button>
                `;
                mainContainer.appendChild(navBar);
            }

            course.units.forEach((unit) => {
                let unitStage = 'basic';
                {
                    if (unit.unitNumber >= 1 && unit.unitNumber <= 5) unitStage = 'basic';
                    else if (unit.unitNumber >= 6 && unit.unitNumber <= 8) unitStage = 'medium';
                    else if (unit.unitNumber === 9) unitStage = 'advanced';
                    else if (unit.unitNumber === 10) unitStage = 'aiml';

                    // Insert Milestone Banner before respective unit stages
                    if (unit.unitNumber === 1) {
                        const m1 = document.createElement('div');
                        m1.className = 'stage-milestone stage-basic';
                        m1.dataset.stage = 'basic';
                        m1.innerHTML = `
                            <div class="stage-badge"><i data-lucide="compass" style="width:12px;height:12px;"></i> STAGE 1 • BASIC LEVEL</div>
                            <h3 class="stage-title"><i data-lucide="terminal" style="width:20px;height:20px;color:#0284c7;"></i> ${course.name} Foundations & Core Logic</h3>
                            <p class="stage-desc">Master fundamental building blocks, syntax, logic, and key structures with Bittu & Chittu!</p>
                        `;
                        mainContainer.appendChild(m1);
                    } else if (unit.unitNumber === 6) {
                        const m2 = document.createElement('div');
                        m2.className = 'stage-milestone stage-medium';
                        m2.dataset.stage = 'medium';
                        m2.innerHTML = `
                            <div class="stage-badge"><i data-lucide="layers" style="width:12px;height:12px;"></i> STAGE 2 • MEDIUM LEVEL</div>
                            <h3 class="stage-title"><i data-lucide="box" style="width:20px;height:20px;color:#f59e0b;"></i> ${course.name} Core Structures & Operations</h3>
                            <p class="stage-desc">Level up with intermediate concepts, data manipulation, and clean design patterns with Dr. Jhatka!</p>
                        `;
                        mainContainer.appendChild(m2);
                    } else if (unit.unitNumber === 9) {
                        const m3 = document.createElement('div');
                        m3.className = 'stage-milestone stage-advanced';
                        m3.dataset.stage = 'advanced';
                        m3.innerHTML = `
                            <div class="stage-badge"><i data-lucide="trending-up" style="width:12px;height:12px;"></i> STAGE 3 • ADVANCED LEVEL</div>
                            <h3 class="stage-title"><i data-lucide="bar-chart-2" style="width:20px;height:20px;color:#10b981;"></i> ${course.name} Advanced Deep Dive</h3>
                            <p class="stage-desc">Deep dive into advanced algorithms, performance optimization, and professional best practices!</p>
                        `;
                        mainContainer.appendChild(m3);
                    } else if (unit.unitNumber === 10) {
                        const m4 = document.createElement('div');
                        m4.className = 'stage-milestone stage-aiml';
                        m4.dataset.stage = 'aiml';
                        m4.innerHTML = `
                            <div class="stage-badge"><i data-lucide="sparkles" style="width:12px;height:12px;"></i> STAGE 4 • MASTER LEVEL</div>
                            <h3 class="stage-title"><i data-lucide="cpu" style="width:20px;height:20px;color:#8b5cf6;"></i> ${course.name} Mastery & Capstone Challenge</h3>
                            <p class="stage-desc">Complete production-grade challenges and earn your certified course completion credentials!</p>
                        `;
                        mainContainer.appendChild(m4);
                    }
                }

                const unitSection = document.createElement('section');
                unitSection.className = 'path-section';
                unitSection.dataset.stage = unitStage;

                const isUnitLockedPaid = unit.isPaid && !isUserPro;
                const bannerClass = isUnitLockedPaid ? 'unit-paid' : 'unit-free';
                const badgeTagHtml = isUnitLockedPaid 
                    ? `<span class="unit-badge-tag tag-pro"><i data-lucide="crown" style="width:13px;height:13px;"></i> BITTU PRO</span>` 
                    : `<span class="unit-badge-tag tag-free"><i data-lucide="sparkles" style="width:13px;height:13px;"></i> FREE UNIT</span>`;

                const actionBtnHtml = isUnitLockedPaid
                    ? `<button class="unit-action-btn btn-unlock-pro-banner" onclick="openProModal()"><i data-lucide="lock" style="width:15px;height:15px;"></i> Unlock Pro</button>`
                    : `<button class="unit-action-btn" onclick="openGuidebook('${unit.title}', '${escapeHtml(unit.guide)}')"><i data-lucide="book-open" style="width:15px;height:15px;"></i> Guidebook</button>`;

                let pathNodesHtml = '';
                unit.lessons.forEach((lesson, lIdx) => {
                    const posClass = positions[lIdx % positions.length];
                    const isCompleted = completedForLang.includes(lesson.id);
                    const isCurrent = !isUnitLockedPaid && !isCompleted && (lIdx === 0 || completedForLang.includes(unit.lessons[lIdx - 1]?.id));

                    let nodeClass = 'node-locked';
                    let iconContent = '<i data-lucide="lock" style="width:26px;height:26px;"></i>';
                    let tooltipText = `Locked • Lesson ${lIdx + 1}`;
                    let tooltipClass = '';
                    let clickAction = `openLesson('${lesson.id}', true, ${isUnitLockedPaid})`;

                    if (isUnitLockedPaid) {
                        nodeClass = 'node-paid-locked';
                        iconContent = '<i data-lucide="lock" style="width:26px;height:26px;"></i>';
                        tooltipText = `Pro Unit • Unlock with Pro`;
                        tooltipClass = 'node-pro-tag';
                        clickAction = `openProModal()`;
                    } else if (isCompleted) {
                        nodeClass = 'node-completed';
                        iconContent = '<i data-lucide="check" style="width:32px;height:32px;stroke-width:3;"></i>';
                        tooltipText = `Practice • ${lesson.title}`;
                        clickAction = `openLesson('${lesson.id}', false, false)`;
                    } else if (isCurrent) {
                        nodeClass = 'node-active';
                        iconContent = '<i data-lucide="star" style="width:32px;height:32px;fill:white;"></i>';
                        tooltipText = `START • ${lesson.title}`;
                        tooltipClass = 'node-active-tag';
                        clickAction = `openLesson('${lesson.id}', false, false)`;
                    }

                    if (lIdx === unit.lessons.length - 1 && isCompleted) {
                        nodeClass += ' node-chest';
                        iconContent = '<i data-lucide="crown" style="width:32px;height:32px;fill:#ffd700;"></i>';
                    }

                    pathNodesHtml += `
                        <div class="path-step ${posClass}">
                            <div class="node-tooltip ${tooltipClass}">${tooltipText}</div>
                            <button class="node-btn ${nodeClass}" onclick="${clickAction}" aria-label="${lesson.title}">
                                ${iconContent}
                            </button>
                        </div>
                    `;
                });

                unitSection.innerHTML = `
                    <div class="unit-card ${bannerClass}">
                        <div class="unit-info">
                            ${badgeTagHtml}
                            <h2>${unit.title}</h2>
                            <p>${unit.desc}</p>
                        </div>
                        ${actionBtnHtml}
                    </div>
                    <div class="path-container">
                        ${pathNodesHtml}
                    </div>
                `;

                mainContainer.appendChild(unitSection);
            });

            if (window.lucide) lucide.createIcons();
        }

        function filterUnitsByStage(stage, btn) {
            document.querySelectorAll('.stage-nav-pill').forEach(p => p.classList.remove('active'));
            if (btn) btn.classList.add('active');

            const sections = document.querySelectorAll('.path-section');
            const milestones = document.querySelectorAll('.stage-milestone');

            if (stage === 'all') {
                sections.forEach(s => s.style.display = 'block');
                milestones.forEach(m => m.style.display = 'flex');
            } else {
                sections.forEach(s => {
                    s.style.display = s.dataset.stage === stage ? 'block' : 'none';
                });
                milestones.forEach(m => {
                    m.style.display = m.dataset.stage === stage ? 'flex' : 'none';
                });
            }
        }

        function openGuidebook(title, guideHtml) {
            document.getElementById('guideModalTitle').innerText = title || 'Guidebook';
            document.getElementById('guideModalContent').innerHTML = guideHtml ? decodeHtml(guideHtml) : 'Guidebook details.';
            document.getElementById('guideModal').classList.add('active');
        }

        function closeGuidebook() { document.getElementById('guideModal').classList.remove('active'); }

        function decodeHtml(html) {
            const txt = document.createElement("textarea");
            txt.innerHTML = html;
            return txt.value;
        }

        // --- 4. BITTU PRO MODAL & RAZORPAY PAYMENT LOGIC ---
        const RAZORPAY_KEY = 'rzp_test_TjBdLNapXFt0Rw';

        function openProModal() {
            document.getElementById('proModal').classList.add('active');
            if (window.lucide) lucide.createIcons();
        }

        function closeProModal() {
            document.getElementById('proModal').classList.remove('active');
        }

        async function initiateProPayment() {
            const payBtn = document.getElementById('proPayBtn');
            if (payBtn) {
                payBtn.disabled = true;
                payBtn.innerHTML = '<i data-lucide="loader" class="spin"></i> Connecting to Razorpay...';
                if (window.lucide) lucide.createIcons();
            }

            let savedUser = null;
            try {
                savedUser = JSON.parse(localStorage.getItem('currentUser') || localStorage.getItem('user') || 'null');
            } catch (e) {}

            const custName = savedUser?.name || '';
            const custEmail = savedUser?.email || '';
            const custPhone = savedUser?.phone || '';
            const amount = 199;

            if (typeof Razorpay === 'undefined') {
                // Fallback to full checkout page if Razorpay SDK failed to load
                window.location.href = `checkout.html?id=motu-patlu-pro&title=${encodeURIComponent('Bittu & Chittu Pro Pass (Lifetime)')}&price=${amount}`;
                return;
            }

            try {
                // Try to create order on server
                let orderId = 'order_' + Date.now();
                try {
                    const orderRes = await fetch('/api/payments/razorpay/create-order', {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({
                            amount: amount,
                            courseId: 'motu-patlu-pro',
                            courseTitle: 'Bittu & Chittu Pro Pass (All 8 Courses • 800 Tasks)',
                            customerName: custName,
                            customerEmail: custEmail,
                            customerPhone: custPhone
                        })
                    });
                    if (orderRes.ok) {
                        const ordData = await orderRes.json();
                        if (ordData.orderId && !ordData.orderId.startsWith('order_rzp_')) {
                            orderId = ordData.orderId;
                        }
                    }
                } catch (err) {
                    console.warn('Backend order creation skipped, using direct checkout:', err);
                }

                const options = {
                    key: RAZORPAY_KEY,
                    amount: amount * 100, // 19900 paise
                    currency: 'INR',
                    name: 'Tech Indro',
                    description: 'Bittu & Chittu Pro Pass — Lifetime Access',
                    image: 'assets/logo.svg',
                    order_id: orderId.startsWith('order_') ? undefined : orderId,
                    prefill: {
                        name: custName,
                        email: custEmail,
                        contact: custPhone
                    },
                    notes: {
                        courseId: 'motu-patlu-pro',
                        courseTitle: 'Bittu & Chittu Pro Pass'
                    },
                    theme: {
                        color: '#9333ea'
                    },
                    handler: async function (response) {
                        if (payBtn) {
                            payBtn.innerHTML = '<i data-lucide="check"></i> Payment Verified! Unlocking Pro...';
                            if (window.lucide) lucide.createIcons();
                        }

                        try {
                            await fetch('/api/payments/razorpay/verify', {
                                method: 'POST',
                                headers: { 'Content-Type': 'application/json' },
                                body: JSON.stringify({
                                    razorpay_payment_id: response.razorpay_payment_id,
                                    razorpay_order_id: response.razorpay_order_id || orderId,
                                    razorpay_signature: response.razorpay_signature || '',
                                    courseId: 'motu-patlu-pro',
                                    courseTitle: 'Bittu & Chittu Pro Pass',
                                    customerEmail: custEmail,
                                    amount: amount
                                })
                            });
                        } catch (e) {}

                        // Activate Pro
                        isUserPro = true;
                        localStorage.setItem('bittu_is_pro', 'true');
                        playFanfareSound();
                        closeProModal();

                        if (window.confetti) {
                            confetti({ particleCount: 150, spread: 90, origin: { y: 0.5 } });
                        }

                        alert("PAYMENT SUCCESSFUL! 🎉\n\nBittu & Chittu Pro Pass is now active! All 10 Units and 100 Tasks across all 8 languages are unlocked with Unlimited Hearts!");
                        updateGamifyBadges();
                        renderCurrentCourse();
                    },
                    modal: {
                        ondismiss: function () {
                            if (payBtn) {
                                payBtn.disabled = false;
                                payBtn.innerHTML = '<i data-lucide="zap" style="width: 18px; height: 18px; vertical-align: middle;"></i> PAY ₹199 WITH RAZORPAY';
                                if (window.lucide) lucide.createIcons();
                            }
                        }
                    }
                };

                const rzp = new Razorpay(options);
                rzp.on('payment.failed', function (resp) {
                    alert('Payment Failed: ' + (resp.error?.description || 'Transaction declined. Please try again.'));
                    if (payBtn) {
                        payBtn.disabled = false;
                        payBtn.innerHTML = '<i data-lucide="zap" style="width: 18px; height: 18px; vertical-align: middle;"></i> PAY ₹199 WITH RAZORPAY';
                        if (window.lucide) lucide.createIcons();
                    }
                });
                rzp.open();
            } catch (err) {
                console.error('Razorpay Error:', err);
                window.location.href = `checkout.html?id=motu-patlu-pro&title=${encodeURIComponent('Bittu & Chittu Pro Pass (Lifetime)')}&price=${amount}`;
            }
        }

        function activateProWithGems() {
            if (userStats.gems >= 1000) {
                userStats.gems -= 1000;
                saveStats();
                isUserPro = true;
                localStorage.setItem('bittu_is_pro', 'true');
                playFanfareSound();
                closeProModal();
                if (window.confetti) {
                    confetti({ particleCount: 120, spread: 80, origin: { y: 0.5 } });
                }
                alert("BITTU PRO ACTIVATED WITH GEMS! 🎉\n\nAll 10 units across all courses are unlocked! You now also have Unlimited Hearts.");
                updateGamifyBadges();
                renderCurrentCourse();
            } else {
                alert(`You need 1,000 Gems to unlock Pro (Current: ${userStats.gems} Gems). You can solve more Unit 1 lessons or click 'PAY ₹199 WITH RAZORPAY'!`);
            }
        }

        function resetProForTesting() {
            isUserPro = false;
            localStorage.removeItem('bittu_is_pro');
            alert('Pro Pass has been reset to FREE student mode. Units 2-10 are now locked so you can test the payment flow!');
            closeProModal();
            updateGamifyBadges();
            renderCurrentCourse();
        }

        // --- 5. LESSON EXECUTION ENGINE ---
        let currentLesson = null;
        let currentQuestionIndex = 0;
        let lessonQuestions = [];
        let lessonPlacedBlocks = [];
        let selectedOption = null;
        let currentQuestionState = 'unanswered';

        function openLesson(lessonId, isLocked, isPaidLocked) {
            if (isPaidLocked) {
                openProModal();
                return;
            }

            if (isLocked) {
                playWrongSound();
                alert("This lesson is locked. Complete the previous lesson in Unit 1 to unlock it.");
                return;
            }

            if (!isUserPro && userStats.hearts <= 0) {
                openPracticeModal();
                return;
            }

            const course = COURSES[currentLangKey] || COURSES.python;
            for (const unit of course.units) {
                const found = unit.lessons.find(l => l.id === lessonId);
                if (found) {
                    currentLesson = found;
                    break;
                }
            }

            if (!currentLesson) return;

            lessonQuestions = (currentLesson.questions && currentLesson.questions.length) ? currentLesson.questions : [currentLesson];

            currentQuestionIndex = 0;
            document.getElementById('lessonModal').classList.add('active');
            document.getElementById('lessonHeartsVal').innerText = isUserPro ? '∞' : userStats.hearts;
            renderQuestion(lessonQuestions[0]);
        }

        function renderQuestion(q) {
            currentQuestionState = 'unanswered';
            selectedOption = null;
            lessonPlacedBlocks = [];

            const banner = document.getElementById('lessonFooterBanner');
            banner.className = 'lesson-footer-banner';
            document.getElementById('feedbackInfo').innerHTML = '';
            
            const actionBtn = document.getElementById('lessonActionBtn');
            actionBtn.className = 'btn-3d btn-check-ans';
            actionBtn.innerText = 'Check';
            actionBtn.disabled = true;

            const prog = ((currentQuestionIndex) / lessonQuestions.length) * 100;
            document.getElementById('lessonProgressBar').style.width = `${prog}%`;

            const m = MASCOTS[currentMascotKey] || MASCOTS.bittu;
            const container = document.getElementById('lessonExerciseBody');

            let html = `
                <div class="lesson-companion-dialog">
                    <img src="${m.avatar}" class="dialog-avatar" alt="${m.name}">
                    <div class="dialog-bubble">
                        <span>${q.dialogText || "Let us solve this challenge together!"}</span>
                        <button class="dialog-speak-btn" onclick="speakQuestionText('${encodeURIComponent(q.prompt)}')" title="Listen">
                            <i data-lucide="volume-2" style="width:16px;height:16px;"></i>
                        </button>
                    </div>
                </div>
                <h2 class="lesson-title-prompt">${q.prompt}</h2>
            `;

            if (q.codeSnippet) {
                html += `<pre class="code-snippet-box"><code>${escapeHtml(q.codeSnippet)}</code></pre>`;
            }

            if (q.type === 'arrange') {
                html += `
                    <div class="arrange-zone" id="arrangeZone">
                        <span style="color: var(--text-sub); font-size: 0.95rem; font-style: italic;" id="zonePlaceholder">Tap blocks below in order...</span>
                    </div>
                    <div class="arrange-bank" id="arrangeBank">
                        ${q.blocks.map((block, idx) => `
                            <button class="code-block-pill" id="bankBlock_${idx}" onclick="tapBankBlock(${idx}, '${escapeHtml(block)}')">
                                ${escapeHtml(block)}
                            </button>
                        `).join('')}
                    </div>
                `;
            } else if (q.type === 'choice' || q.type === 'fill_blank') {
                const keys = ['A', 'B', 'C', 'D'];
                html += `
                    <div class="options-grid">
                        ${q.options.map((opt, idx) => `
                            <div class="option-card" onclick="selectChoiceOption('${escapeHtml(opt)}', this)">
                                <div class="opt-key">${keys[idx] || idx + 1}</div>
                                <div style="flex:1; font-family: 'Fira Code', monospace;">${escapeHtml(opt)}</div>
                            </div>
                        `).join('')}
                    </div>
                `;
            }

            container.innerHTML = html;
            if (window.lucide) lucide.createIcons();
        }

        function speakQuestionText(encoded) {
            if ('speechSynthesis' in window) {
                window.speechSynthesis.cancel();
                const text = decodeURIComponent(encoded);
                const utter = new SpeechSynthesisUtterance(text);
                utter.rate = 0.95;
                utter.pitch = 1.15;
                const femaleVoice = typeof window.getTechIndroFemaleVoice === 'function' ?
                    window.getTechIndroFemaleVoice('hi-IN') : null;
                if (femaleVoice) utter.voice = femaleVoice;
                window.speechSynthesis.speak(utter);
            }
        }

        function escapeHtml(str) {
            return String(str).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
        }

        function tapBankBlock(idx, text) {
            const btn = document.getElementById(`bankBlock_${idx}`);
            if (btn.classList.contains('placed')) return;

            btn.classList.add('placed');
            lessonPlacedBlocks.push({ idx, text });

            updateArrangeZone();
            document.getElementById('lessonActionBtn').disabled = lessonPlacedBlocks.length === 0;
            playTone(400 + lessonPlacedBlocks.length * 60, 'sine', 0.08);
        }

        function updateArrangeZone() {
            const zone = document.getElementById('arrangeZone');
            if (lessonPlacedBlocks.length === 0) {
                zone.innerHTML = `<span style="color: var(--text-sub); font-size: 0.95rem; font-style: italic;" id="zonePlaceholder">Tap blocks below in order...</span>`;
                return;
            }

            zone.innerHTML = lessonPlacedBlocks.map((item, pIdx) => `
                <button class="code-block-pill in-zone" onclick="removeZoneBlock(${pIdx})">
                    ${escapeHtml(item.text)}
                </button>
            `).join('');
        }

        function removeZoneBlock(pIdx) {
            const removed = lessonPlacedBlocks.splice(pIdx, 1)[0];
            const originalBtn = document.getElementById(`bankBlock_${removed.idx}`);
            if (originalBtn) originalBtn.classList.remove('placed');

            updateArrangeZone();
            document.getElementById('lessonActionBtn').disabled = lessonPlacedBlocks.length === 0;
            playTone(300, 'sine', 0.08);
        }

        function selectChoiceOption(val, element) {
            selectedOption = val;
            document.querySelectorAll('.option-card').forEach(c => c.classList.remove('selected'));
            element.classList.add('selected');
            document.getElementById('lessonActionBtn').disabled = false;
            playTone(500, 'sine', 0.08);
        }

        function handleLessonAction() {
            if (currentQuestionState === 'unanswered') {
                checkAnswer();
            } else {
                advanceQuestion();
            }
        }

        function checkAnswer() {
            const q = lessonQuestions[currentQuestionIndex];
            let isCorrect = false;

            if (q.type === 'arrange') {
                const userOrder = lessonPlacedBlocks.map(b => b.text).join(' ');
                const correctOrder = q.correctOrder.join(' ');
                isCorrect = (userOrder.trim() === correctOrder.trim());
            } else if (q.type === 'choice' || q.type === 'fill_blank') {
                isCorrect = (selectedOption === q.correctAnswer);
            }

            const banner = document.getElementById('lessonFooterBanner');
            const feedbackInfo = document.getElementById('feedbackInfo');
            const actionBtn = document.getElementById('lessonActionBtn');

            if (isCorrect) {
                currentQuestionState = 'answered_correct';
                banner.className = 'lesson-footer-banner correct';
                playSuccessSound();

                feedbackInfo.innerHTML = `
                    <div class="feedback-icon-circle"><i data-lucide="check" style="width:28px;height:28px;"></i></div>
                    <div>
                        <div class="feedback-title">Perfect Answer!</div>
                        <div class="feedback-sub">${q.explanation || (m.name + ' gives a big thumbs up!')}</div>
                    </div>
                `;

                actionBtn.className = 'btn-3d btn-continue-success';
                actionBtn.innerHTML = 'Continue <i data-lucide="arrow-right" style="width:18px;height:18px;vertical-align:middle;"></i>';

                if (window.confetti) {
                    confetti({ particleCount: 25, spread: 50, origin: { y: 0.85 } });
                }
            } else {
                currentQuestionState = 'answered_wrong';
                banner.className = 'lesson-footer-banner wrong';
                playWrongSound();

                if (!isUserPro) {
                    userStats.hearts = Math.max(0, userStats.hearts - 1);
                    document.getElementById('lessonHeartsVal').innerText = userStats.hearts;
                    saveStats();
                }

                let correctHint = q.type === 'arrange' ? q.correctOrder.join(' ') : q.correctAnswer;

                feedbackInfo.innerHTML = `
                    <div class="feedback-icon-circle"><i data-lucide="x" style="width:28px;height:28px;"></i></div>
                    <div>
                        <div class="feedback-title">Incorrect! Remember:</div>
                        <div class="feedback-sub">Correct: <b>${escapeHtml(correctHint)}</b> — ${q.explanation || ''}</div>
                    </div>
                `;

                actionBtn.className = 'btn-3d btn-continue-wrong';
                actionBtn.innerText = 'Got It';
            }
            if (window.lucide) lucide.createIcons();
        }

        function advanceQuestion() {
            currentQuestionIndex++;
            if (currentQuestionIndex < lessonQuestions.length && (isUserPro || userStats.hearts > 0)) {
                renderQuestion(lessonQuestions[currentQuestionIndex]);
            } else {
                finishLesson();
            }
        }

        function finishLesson() {
            document.getElementById('lessonModal').classList.remove('active');
            playFanfareSound();

            if (!userStats.completed[currentLangKey]) {
                userStats.completed[currentLangKey] = [];
            }
            if (!userStats.completed[currentLangKey].includes(currentLesson.id)) {
                userStats.completed[currentLangKey].push(currentLesson.id);
            }

            userStats.xp += 30;
            userStats.gems += 15;
            saveStats();

            if (window.confetti) {
                confetti({ particleCount: 100, spread: 70, origin: { y: 0.6 } });
            }

            const m = MASCOTS[currentMascotKey] || MASCOTS.motu;
            document.getElementById('celebMascotImg').src = m.avatar;
            document.getElementById('celebSubtitle').innerText = `You completed ${currentLesson.title}! ${m.name} is proud of your progress!`;
            document.getElementById('celebrationScreen').classList.add('active');

            renderCurrentCourse();
            if (window.lucide) lucide.createIcons();
        }

        function closeCelebration() { document.getElementById('celebrationScreen').classList.remove('active'); }

        function exitLessonConfirm() {
            if (confirm("Are you sure you want to quit? Your current lesson progress will be lost.")) {
                document.getElementById('lessonModal').classList.remove('active');
            }
        }

        // Practice & Hearts Refill
        function openPracticeModal() {
            document.getElementById('practiceModal').classList.add('active');
            if (window.lucide) lucide.createIcons();
        }
        function closePracticeModal() { document.getElementById('practiceModal').classList.remove('active'); }

        function refillHeartsFree() {
            userStats.hearts = 5;
            saveStats();
            playSuccessSound();
            closePracticeModal();
            alert("Hearts restored to 5/5!");
        }

        // Init on page load
        window.addEventListener('DOMContentLoaded', () => {
            updateGamifyBadges();
            updateMascotUI();
            renderCurrentCourse();
            if (window.lucide) lucide.createIcons();
        });
