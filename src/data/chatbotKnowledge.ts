import type { Intent } from '@/lib/chatbotEngine';

// Everything the assistant says comes from content already on this site.
// When a section changes, update the matching answer here.

const RESUME = '/C2K221310_TanishqShinde_Resume.pdf';
const GITHUB = 'https://github.com/Tanishq-789';
const LINKEDIN = 'https://www.linkedin.com/in/tanishq-shinde977';
const EMAIL = 'tanishqshinde295@gmail.com';

const START = ['What do you do?', 'Show me projects', 'Tech stack', 'How can I contact you?'];

export const GREETING = {
  text: "Hi! I'm Tanishq's assistant. Ask me about his work, projects, skills, education or how to get in touch.",
  suggestions: START,
};

export const FALLBACK = {
  id: 'fallback',
  answer:
    "I'm a simple rule-based assistant, so I didn't catch that. Try asking about experience, projects, skills, education, achievements or contact details.",
  suggestions: ['Experience', 'Projects', 'Skills', 'Contact'],
};

// Order matters only for ties: earlier, more specific intents win.
export const INTENTS: Intent[] = [
  {
    id: 'wedding',
    keywords: ['wedding', 'planner', 'event', 'twilio', 'whatsapp', 'selenium', 'automation', 'scraping', 'vendor'],
    answer:
      'Wedding Planner AI Backend System: modular Python bots that automate 5+ wedding workflows (guest invites, vendor discovery, travel coordination), reducing manual effort by 85%.\n\nIt handled 100+ guest communications over WhatsApp (Twilio API) and email, and used Selenium to scrape and rank 20+ venues, 15+ photographers and 30+ train options.\n\nBuilt with Python, MongoDB, Streamlit, Twilio API, Pandas and JSON.',
    links: [
      { label: 'View on GitHub', href: 'https://github.com/Tanishq-789/Event-planning-Automation' },
      { label: 'Projects section', href: '#projects' },
    ],
    suggestions: ['Skincare project', 'Tech stack'],
  },
  {
    id: 'skincare',
    keywords: ['skincare', 'skin', 'resnet', 'computer vision', 'image classification', 'classifier', 'recommendation', 'deep learning'],
    answer:
      'Personalized Skincare Recommendation System: a deep-learning recommender using ResNet-50 that reaches 95.60% accuracy across 6 skin conditions, trained on a dataset built from 2,394+ images.\n\nBuilt with TensorFlow, torchvision, Pandas, NumPy, matplotlib and Streamlit.',
    links: [
      { label: 'View on GitHub', href: 'https://github.com/Tanishq-789/Skin-condition-analyzer' },
      { label: 'Projects section', href: '#projects' },
    ],
    suggestions: ['Wedding planner project', 'AI & ML work'],
  },
  {
    id: 'projects',
    keywords: ['project', 'built', 'build', 'portfolio work', 'side project', 'repo', 'repositories', 'made'],
    answer:
      'Two featured projects:\n• Wedding Planner AI Backend System: Python bots that automate wedding workflows, with WhatsApp messaging and vendor scraping.\n• Personalized Skincare Recommendation System: a ResNet-50 model with 95.60% accuracy across 6 skin conditions.\n\nThere is more on GitHub.',
    links: [
      { label: 'Projects section', href: '#projects' },
      { label: 'All projects on GitHub', href: GITHUB },
    ],
    suggestions: ['Wedding planner project', 'Skincare project'],
  },
  {
    id: 'certifyos',
    keywords: ['certifyos', 'current job', 'current role', 'working now', 'currently', 'associate', 'airflow', 'dbt', 'pipeline', 'pipelines', 'gcp', 'google cloud'],
    answer:
      'Tanishq is an Associate Data Engineer at CertifyOS (Jul 2026 – Present), after a Data Engineer internship there (Jan – Jun 2026).\n\nHe owns data pipelines end to end on GCP, from ingestion and modeling through orchestration, testing, deployment and production monitoring. He builds Apache Airflow DAGs in Python and SQL, dbt models with data tests, and LLM-assisted validation and evaluation workflows that catch data-quality issues early.',
    links: [{ label: 'Experience section', href: '#experience' }],
    suggestions: ['Previous internship', 'Tech stack'],
  },
  {
    id: 'iotiot',
    keywords: ['iotiot', 'internship', 'intern', 'previous', 'knowledge graph', 'neo4j', 'grpo', 'lora', 'fine tuning', 'finetuning', 'gemini'],
    answer:
      'At Iotiot.in (Remote, Dec 2024 – Mar 2025), Tanishq:\n• built a multi-phase Brand Knowledge Graph System with JSON, SQLite, Neo4j and D3.js, reaching 85% accuracy via Cypher\n• integrated the Gemini API to turn natural language into SQL\n• fine-tuned an LLM reasoning model with GRPO and LoRA adapters on unsloth/tinyllama-bnb-4bit, using HuggingFace and Unsloth',
    links: [{ label: 'Experience section', href: '#experience' }],
    suggestions: ['Current role', 'Projects'],
  },
  {
    id: 'experience',
    keywords: ['experience', 'work', 'job', 'jobs', 'career', 'company', 'companies', 'employer', 'worked', 'role', 'roles'],
    answer:
      'Work experience:\n• CertifyOS: Associate Data Engineer (Jul 2026 – Present), previously Data Engineer Intern (Jan – Jun 2026)\n• Iotiot.in: Intern (Dec 2024 – Mar 2025), working on knowledge graphs and LLM fine-tuning',
    links: [{ label: 'Experience section', href: '#experience' }],
    suggestions: ['Current role', 'Previous internship'],
  },
  {
    id: 'ml',
    keywords: ['ai', 'ml', 'machine learning', 'artificial intelligence', 'llm', 'model', 'models', 'tensorflow', 'pytorch', 'nlp'],
    answer:
      'On the AI & ML side: a skin-condition classifier with 95.6% accuracy across six conditions, GRPO + LoRA fine-tuning of a small reasoning model, Gemini-powered natural-language-to-SQL at Iotiot.in, and LLM-assisted data validation at CertifyOS.\n\nHe also holds the Machine Learning Specialization by Andrew Ng.',
    links: [
      { label: 'Projects', href: '#projects' },
      { label: 'Tech stack', href: '#tech-stack' },
    ],
    suggestions: ['Skincare project', 'Certifications'],
  },
  {
    id: 'languages',
    keywords: ['language', 'languages', 'programming language', 'python', 'cpp', 'javascript', 'typescript', 'sql', 'code in'],
    answer: 'Languages: Python, SQL, JavaScript, TypeScript and C++. He uses C++ for competitive programming.',
    links: [{ label: 'Tech stack', href: '#tech-stack' }],
    suggestions: ['Full tech stack', 'LeetCode'],
  },
  {
    id: 'skills',
    keywords: ['skill', 'skills', 'stack', 'tech stack', 'technologies', 'tools', 'tech', 'framework', 'frameworks', 'know'],
    answer:
      'Tech stack:\n• Languages: Python, SQL, JavaScript, TypeScript, C++\n• Data engineering: Apache Airflow, dbt, Google Cloud, Docker\n• Databases: PostgreSQL, MySQL, MongoDB, Redis, SQLite, Neo4j\n• AI / ML: TensorFlow, Keras, PyTorch, scikit-learn, Hugging Face, Google Gemini, pandas, NumPy, Google Colab\n• Web & apps: React, FastAPI, Streamlit, Selenium\n• Tools: Git, GitHub',
    links: [{ label: 'Explore the tech globe', href: '#tech-stack' }],
    suggestions: ['AI & ML work', 'Projects'],
  },
  {
    id: 'education',
    keywords: ['education', 'college', 'university', 'degree', 'study', 'studied', 'pict', 'sppu', 'cgpa', 'gpa', 'grades', 'graduate', 'graduated', 'engineering degree'],
    answer:
      'BE in Computer Engineering from Pune Institute of Computer Technology (PICT), Savitribai Phule Pune University. Nov 2022 – May 2026, graduated with a CGPA of 9.11 / 10.',
    links: [{ label: 'About section', href: '#about' }],
    suggestions: ['Achievements', 'Certifications'],
  },
  {
    id: 'leetcode',
    keywords: ['leetcode', 'dsa', 'competitive programming', 'cp', 'algorithms', 'problems', 'rating', 'contest', 'problem solving'],
    answer:
      "Tanishq has solved 1000+ LeetCode problems, with a peak rating of 1868. In LeetCode Weekly Contest 455 he ranked 776 out of 28,244, in the top 3%. He also finished Runner-Up at PICT IEEE's Clash Credence.",
    links: [
      { label: 'LeetCode profile', href: 'https://leetcode.com/u/Tanishq7-77/' },
      { label: 'Achievements', href: '#achievements' },
    ],
    suggestions: ['Other achievements', 'Languages'],
  },
  {
    id: 'publications',
    keywords: ['paper', 'papers', 'publication', 'publications', 'published', 'research', 'ieee', 'coreference', 'marathi', 'legal', 'punecon', 'etfi', 'journal', 'conference'],
    answer:
      'Research publications:\n• Coreference Resolution for Marathi: Addressing Linguistic Complexity with Hypergraph Method (2025 IEEE PuneCon). A hybrid rule + hypergraph model reached 21.4% CoNLL F1, and the team released the Marathi-Coref-Gold dataset (9,994 sentences, 12,963 coreference pairs).\n• Intelligent Analysis of Legal Document using NLP (ETFI 2026). Shows domain-adapted transformers like Legal-BERT and RoBERTa outperform general models on legal entity recognition, clause extraction and classification.',
    links: [
      { label: 'Marathi paper (IEEE Xplore)', href: 'https://ieeexplore.ieee.org/document/11378239/' },
      { label: 'Legal NLP paper (DOI)', href: 'https://doi.org/10.1109/ETFI68128.2026.11484757' },
      { label: 'Achievements section', href: '#achievements' },
    ],
    suggestions: ['AI & ML work', 'Achievements'],
  },
  {
    id: 'certifications',
    keywords: ['certification', 'certifications', 'certificate', 'certified', 'course', 'courses', 'coursera', 'andrew ng', 'salesforce'],
    answer:
      'Certifications:\n• Machine Learning Specialization by Andrew Ng (Coursera & Stanford University)\n• Salesforce Certified AI Associate',
    links: [{ label: 'Achievements section', href: '#achievements' }],
    suggestions: ['Achievements', 'Education'],
  },
  {
    id: 'achievements',
    keywords: ['achievement', 'achievements', 'award', 'awards', 'accomplishment', 'kaggle', 'motogp', 'datathon', 'hackathon', 'rank', 'clash', 'recognition'],
    answer:
      "Highlights:\n• LeetCode: 1000+ problems, peak rating 1868\n• LeetCode Weekly Contest 455: rank 776 / 28,244 (top 3%)\n• MotoGP Burnout 2025 (IEEE MUJ) Kaggle datathon: rank #46, top 50 finalist, RMSE 5.06\n• Clash Credence, PICT IEEE Student Branch: Runner-Up",
    links: [{ label: 'Achievements section', href: '#achievements' }],
    suggestions: ['Certifications', 'Open source'],
  },
  {
    id: 'opensource',
    keywords: ['open source', 'opensource', 'gssoc', 'ssoc', 'hacktoberfest', 'contribution', 'contributions', 'contribute'],
    answer: 'Tanishq has taken part in 3 open-source programs: SSoC, GSSoC and Hacktoberfest.',
    links: [{ label: 'GitHub', href: GITHUB }],
    suggestions: ['Projects', 'Achievements'],
  },
  {
    id: 'resume',
    keywords: ['resume', 'cv', 'curriculum vitae', 'download'],
    answer: 'You can download Tanishq’s résumé as a PDF.',
    links: [{ label: 'Download résumé (PDF)', href: RESUME }],
    suggestions: ['Experience', 'Contact'],
  },
  {
    id: 'hire',
    keywords: ['hire', 'hiring', 'available', 'availability', 'opportunity', 'opportunities', 'freelance', 'collaborate', 'collaboration', 'open to'],
    answer:
      "Tanishq is always open to discussing new opportunities, innovative projects and collaborations. The quickest route is the contact form or email. He usually replies within 24 hours.",
    links: [
      { label: 'Contact form', href: '#contact' },
      { label: 'Email', href: `mailto:${EMAIL}` },
    ],
    suggestions: ['Download résumé', 'Experience'],
  },
  {
    id: 'contact',
    keywords: ['contact', 'email', 'mail', 'reach', 'linkedin', 'message', 'touch', 'connect', 'phone', 'call'],
    answer: `You can reach Tanishq by email at ${EMAIL}, on LinkedIn, or through the contact form on this page. He usually replies within 24 hours.`,
    links: [
      { label: 'Email', href: `mailto:${EMAIL}` },
      { label: 'LinkedIn', href: LINKEDIN },
      { label: 'Contact form', href: '#contact' },
    ],
    suggestions: ['Download résumé', 'Where are you based?'],
  },
  {
    id: 'github',
    keywords: ['github', 'git hub', 'source code', 'code'],
    answer: 'Tanishq’s code lives on GitHub as Tanishq-789.',
    links: [{ label: 'GitHub profile', href: GITHUB }],
    suggestions: ['Projects', 'Open source'],
  },
  {
    id: 'location',
    keywords: ['location', 'based', 'where', 'city', 'live', 'pune', 'india', 'remote', 'relocate'],
    answer: 'Tanishq is based in Pune, Maharashtra, India, and is remote-ready.',
    links: [{ label: 'Contact', href: '#contact' }],
    suggestions: ['How can I contact you?', 'Current role'],
  },
  {
    id: 'site',
    keywords: ['this site', 'this website', 'portfolio built', 'website built', 'made this', 'chatbot', 'are you a bot', 'are you ai', 'who are you', 'how do you work'],
    answer:
      "This portfolio is built with React and TypeScript. I'm a small rule-based assistant: I match keywords in your question to answers written from this site. No AI model, and nothing you type leaves your browser.",
    suggestions: START,
  },
  {
    id: 'about',
    keywords: ['who', 'about', 'tanishq', 'yourself', 'introduce', 'introduction', 'what do you do', 'background', 'summary', 'bio'],
    answer:
      'Tanishq Shinde is a Computer Engineering graduate from PICT and an Associate Data Engineer at CertifyOS. He builds data pipelines with Apache Airflow, dbt, Python and SQL on Google Cloud, and uses LLMs to validate the data they produce.\n\nHis work spans data engineering, machine learning and full-stack development.',
    links: [{ label: 'About section', href: '#about' }],
    suggestions: ['Experience', 'Projects', 'Education'],
  },
  {
    id: 'greeting',
    keywords: ['hi', 'hello', 'hey', 'hola', 'namaste', 'good morning', 'good evening', 'good afternoon', 'yo'],
    answer: 'Hello! What would you like to know about Tanishq?',
    suggestions: START,
  },
  {
    id: 'thanks',
    keywords: ['thanks', 'thank', 'thx', 'great', 'awesome', 'cool', 'nice', 'helpful'],
    answer: 'Happy to help! Anything else you’d like to know?',
    suggestions: ['Download résumé', 'Contact'],
  },
  {
    id: 'bye',
    keywords: ['bye', 'goodbye', 'see you', 'later', 'cya'],
    answer: 'Thanks for stopping by! Feel free to reach out anytime.',
    links: [{ label: 'Contact', href: '#contact' }],
  },
  {
    id: 'help',
    keywords: ['help', 'what can you do', 'options', 'menu', 'commands', 'ask'],
    answer:
      'You can ask me about Tanishq’s current role, past experience, projects, tech stack, education, achievements, certifications, résumé or contact details.',
    suggestions: ['Experience', 'Projects', 'Skills', 'Contact'],
  },
];
