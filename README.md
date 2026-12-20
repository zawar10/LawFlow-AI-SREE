# LawFlow AI — Software Re-engineering (SESE4143) term project

LawFlow AI gives people in Pakistan a structured first step when they face a legal problem such as fraud,
harassment, a property dispute, cybercrime or a family conflict.

This repository holds **Version 1.0**: a deliberately simple web application with fixed content and no AI.
The course re-engineers it into an AI-enhanced Version 2.0.

- Jira project: SREE_Project (key `FYP`), board 34 on `ucp-team-mk6440f2.atlassian.net`
- Every commit message starts with its Jira key, for example `FYP-3: ...`
- Tag `v1.0` marks the complete Version 1.0

## Version 1.0 features

| Jira | Story | Where |
| --- | --- | --- |
| FYP-3 | Register an account (bcrypt-hashed password) | `POST /api/auth/register`, Register page |
| FYP-4 | Log in and log out, role dashboards | `POST /api/auth/login`, Login page, navbar |
| FYP-5 | Describe a problem in English, query history | `/api/queries`, New query, My queries |
| FYP-6 | Choose one of 9 legal categories | `GET /api/categories`, category dropdown |
| FYP-7 | Laws and sections for the category | `src/data/laws.js`, results page |
| FYP-8 | Action plan and evidence checklist | `src/data/guidance.js`, results page |
| FYP-9 | Complaint, FIR and legal notice as PDF | `/api/templates`, Templates page |
| FYP-10 | Lawyer registration with credential upload | `/api/lawyers/me`, My profile page |
| FYP-11 | Admin approves or rejects lawyer profiles | `/api/admin/lawyers`, Lawyer verification page |
| FYP-12 | Search verified lawyers by specialization and city | `GET /api/lawyers`, Find a lawyer page |

Known limitation kept on purpose for the Version 2.0 corrective change (FYP-13): logout only removes the token
from the browser, so a copied token stays valid until it expires.

## Layout

```
backend/    Node.js 22, Express 5, MongoDB (Mongoose 9), JWT, bcrypt, Multer, PDFKit
  src/app.js          Express app and route mounting
  src/routes/         auth, categories, queries, templates, lawyers, admin
  src/data/           fixed content: categories, laws, guidance
  src/models.js       User, Query, LawyerProfile
  src/middleware.js   JWT auth, role checks, errors
  tests/              Jest + Supertest
frontend/   React 19, Vite, React Router 7
  src/pages/          one file per screen
ml-service/ Python, FastAPI, scikit-learn — NLP service for legal-domain detection (Version 2.0)
  app/main.py         /health and /classify
  app/preprocess.py   lower-casing and masking of personal details
  app/classifier.py   TF-IDF + logistic regression over the 9 domains
  data/               training.csv (216 labelled examples) and test.csv (54 held-out examples)
  train.py            trains the model and writes models/metrics.json
```

## Version 2.0 progress (Sprint 3)

| Jira | Change | Type |
| --- | --- | --- |
| FYP-13 | Logout revokes the token on the server (RevokedToken collection with TTL) | Corrective |
| FYP-14 | Separate Python NLP service; backend client with 3 s timeout and manual fallback | Adaptive |
| FYP-16 | AI detects the legal domain; confident suggestions are pre-selected, the user can change them | Perfective |

Model results (`python train.py`): 5-fold cross-validation accuracy 0.74 on the training set; accuracy 0.96 on
the 54 held-out examples; 87% of held-out examples reach the 0.5 confidence threshold. All examples were written
by the team, so accuracy on real user text is expected to be lower; the user always confirms the category.

## Run locally

Prerequisites: Node.js 22+, MongoDB on `mongodb://127.0.0.1:27017` (or a MongoDB Atlas URI in `.env`).

```bash
cd backend
cp .env.example .env
npm install
npm run seed:admin        # creates the admin account from ADMIN_EMAIL / ADMIN_PASSWORD
npm run dev               # http://localhost:5000

cd ../frontend
cp .env.example .env
npm install
npm run dev               # http://localhost:5173

cd ../ml-service          # Version 2.0 NLP service (optional: the app falls back to manual selection)
python -m venv .venv && source .venv/bin/activate     # Windows: .venv\Scripts\activate
pip install -r requirements-dev.txt
uvicorn app.main:app --port 8000
```

## Tests

```bash
cd backend && npm test    # Jest + Supertest, uses the local MongoDB (database lawflow_test_*)
cd frontend && npm test   # Vitest
cd ml-service && pytest   # PyTest
```

## Disclaimer

The legal content in `backend/src/data/` is general information written for this course project. It must be
reviewed by a qualified lawyer before real use. LawFlow AI does not replace legal advice.
