# NXTravel - TravelCopilot AI

TravelCopilot AI is a production-grade, full-stack travel planning platform that harnesses a custom Multi-Agent AI system powered by Gemini 2.5 Flash and Groq (Llama 3.3). Users can register/log in securely, generate personalized day-by-day itineraries, estimate dynamic budgets, view hotel recommendations, and dynamically mutate itineraries via a real-time AI Copilot chat or direct inline editing.

---

## 1. Project Overview & Chosen Tech Stack

NXTravel is built to solve the pain points of modern travel planning: information fragmentation, rigid scheduling, and budgeting guesswork. 

### Chosen Tech Stack

- **Frontend**: Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS, Framer Motion, and Three.js (via React Three Fiber & Drei for WebGL rendering).
- **Backend**: Node.js, Express.js, TypeScript, Mongoose.
- **Database**: MongoDB.
- **Authentication**: JWT (JSON Web Tokens), `bcryptjs` password hashing, and Google OAuth 2.0.
- **AI Engine**: Gemini 2.5 Flash (via official `@google/genai` library) and Groq Llama-3.3-70b (via Fetch REST integration).

### Justification of Stack Decisions
1. **Next.js 16 & React 19**: Provides state-of-the-art Client/Server component rendering, automatic route optimizations, and responsive styling capability with Tailwind CSS. Using React Three Fiber allows embedding high-fidelity interactive elements (like a 3D WebGL globe on the landing page) only where required, avoiding performance degradation.
2. **Decoupled Express + TypeScript Backend**: Separating the backend API from the Next.js server ensures separation of concerns. The TypeScript compilation layer enforces strict typings across the schema, routes, and services, preventing runtime exceptions.
3. **MongoDB**: Travel itineraries and agent outputs are semi-structured JSON trees (varying activity arrays, budget matrices, warning suggestions). MongoDB's document-based storage model is a natural fit, bypassing complex relational mapping constraints.
4. **Dual-Provider LLM Integration (Gemini + Groq Llama)**: Configured to support either Gemini 2.5 Flash (for rich multi-agent structure output) or Groq Llama-3.3-70b (for high-speed versatile generation). If one provider encounters rate limits or service disruptions, the backend dynamically cascades to the other or down to a local high-fidelity Mock generator, ensuring zero uptime interruption.

---

## 2. High-Level Architecture Explanation

The application follows a decoupled multi-tier architecture:
- **Client (Next.js)**: Responsible for UI state, landing animations, dashboard forms, interactive itinerary views, inline mutation controls, and the real-time AI Copilot chat interface.
- **API Server (Express)**: Manages API endpoints, authentication, custom Data Structures and Algorithms (DSA), database access via Repositories, and handles the multi-agent AI pipeline.
- **Database (MongoDB)**: Stores persistent application state: Users, Trips, Itineraries, Chat Histories, and Agent Memories.

### Architecture Flow Diagram

```mermaid
graph TD
    User([User Web Browser])
    
    subgraph Frontend [Next.js Client - Port 3000]
        LP[Landing Page / R3F Globe]
        Auth[Auth Context / Signup & Login]
        Dash[Dashboard View]
        Workspace[Trip Workspace / Chat / Inline Mutations]
        API_Client[API Fetch Client]
      
        classDef clientFill fill:#4a154b,stroke:#333,stroke-width:2px;
        class LP,Auth,Dash,Workspace,API_Client clientFill;
    end
    
    subgraph Backend [Express API Server - Port 5000]
        Auth_Mid[Auth Middleware]
        Rate_Mid[Rate Limiter / Helmet]
        Router[API Routing Table]
        
        subgraph Controllers [Controller Layer]
            Auth_Ctrl[Auth Controller]
            Trip_Ctrl[Trip Controller]
            DSA_Ctrl[DSA Controller]
        end
        
        subgraph Services [Service Layer]
            Auth_Svc[Auth Service]
            Trip_Svc[Trip Service]
            Gemini_Svc[Gemini AI Service]
            
            subgraph Multi_Agent [Custom Multi-Agent Network]
                PlannerAgent[Planner Orchestrator]
                ItineraryAgent[Itinerary Agent]
                BudgetAgent[Budget Agent]
                HotelAgent[Hotel Agent]
                LocalTipsAgent[Local Tips Agent]
                TripHealthAgent[Trip Health Agent]
            end
        end
        
        subgraph DSA_Components [DSA Layer]
            LRUCache[(LRU Cache)]
            Trie[(Trie Autocomplete)]
            PQ[(Priority Queue)]
            HashMap[(HashMap)]
        end
        
        subgraph Repository_Layer [Repository Layer]
            User_Repo[User Repository]
            Trip_Repo[Trip Repository]
            Itin_Repo[Itinerary Repository]
            Mem_Repo[Agent Memory Repository]
            Chat_Repo[Chat History Repository]
        end
    end
    
    subgraph Database [Database Layer]
        MongoDB[(MongoDB Database)]
    end

    User --> LP
    LP --> Auth
    Auth --> Dash
    Dash --> Workspace
    Workspace --> API_Client
    
    API_Client --> Rate_Mid
    Rate_Mid --> Auth_Mid
    Auth_Mid --> Router
    
    Router --> Auth_Ctrl
    Router --> Trip_Ctrl
    Router --> DSA_Ctrl
    
    Auth_Ctrl --> Auth_Svc
    Trip_Ctrl --> Trip_Svc
    DSA_Ctrl --> DSA_Ctrl
    
    Trip_Svc --> LRUCache
    Trip_Svc --> Trie
    Trip_Svc --> PQ
    Trip_Svc --> HashMap
    
    Trip_Svc --> Multi_Agent
    PlannerAgent --> ItineraryAgent
    PlannerAgent --> BudgetAgent
    PlannerAgent --> HotelAgent
    PlannerAgent --> LocalTipsAgent
    
    ItineraryAgent & BudgetAgent & HotelAgent & LocalTipsAgent --> TripHealthAgent
    TripHealthAgent --> PlannerAgent
    
    Multi_Agent --> Gemini_Svc
    
    Auth_Svc --> User_Repo
    Trip_Svc --> Trip_Repo
    Trip_Svc --> Itin_Repo
    Trip_Svc --> Mem_Repo
    Trip_Svc --> Chat_Repo
    
    User_Repo & Trip_Repo & Itin_Repo & Mem_Repo & Chat_Repo --> MongoDB
```

---

## 3. Database Schema Layout

```mermaid
erDiagram
    USERS {
        ObjectId id PK
        string googleId UK "Optional"
        string password "Hashed / Optional"
        string name
        string email UK
        string picture
        date createdAt
    }
    
    TRIPS {
        ObjectId id PK
        ObjectId userId FK "references USERS"
        string destination
        number days
        string budgetType "Low | Medium | High"
        string_array interests
        number tripHealthScore
        date createdAt
    }
    
    ITINERARIES {
        ObjectId id PK
        ObjectId tripId FK "references TRIPS"
        number dayNumber
        object_array activities
    }
    
    CHAT_HISTORIES {
        ObjectId id PK
        ObjectId tripId FK "references TRIPS"
        string role "user | model"
        string message
        date timestamp
    }
    
    AGENT_MEMORIES {
        ObjectId id PK
        ObjectId tripId FK "references TRIPS"
        string agentName UK
        mixed response
        date timestamp
    }

    USERS ||--o{ TRIPS : creates
    TRIPS ||--o{ ITINERARIES : contains
    TRIPS ||--o{ CHAT_HISTORIES : logs
    TRIPS ||--o{ AGENT_MEMORIES : records
```

---

## 4. Authentication & Authorization Approach

We enforce strict data boundaries and security at multiple levels:
1. **Password Hashing**: Direct email credentials register securely using salted hash checks generated via `bcryptjs`.
2. **Google OAuth 2.0 Integration**: Supports social authentication, dynamically saving user accounts to the DB when verified. A mock simulation mode fallback handles social logins if client IDs are unconfigured.
3. **JWT Authentication Middleware**: Every API request targeting `/api/trips/*` must contain a valid `Bearer <Token>` in the authorization headers. The backend decodes this JWT to verify session validity and extract the logged-in user's database ID.
4. **Data Isolation (Tenant Level Guard)**: When reading, writing, updating, or deleting trips, the service layers explicitly query the target item and match its `userId` field against the incoming `req.user.id`. A mismatch immediately yields an `HTTP 403 Forbidden` response, preventing horizontal escalation attempts.

---

## 5. AI Agent Design & Orchestration

The application utilizes a custom cooperative Multi-Agent Network built from scratch in TypeScript, without using heavy, slow third-party frameworks like CrewAI or LangChain. This keeps execution latency low and simplifies debugging.

### Specialized Agent Breakdown
1. **PlannerAgent (Orchestrator)**: Evaluates input parameters (destination, interests, duration, style) and coordinates sub-agent triggering. It handles parallelization and subsequent modification commands.
2. **ItineraryAgent**: Generates activity breakdowns (timing, name, description, approximate cost, location) in strict JSON format.
3. **BudgetAgent**: Estimates flights, lodging, meals, transit, and activity costs matched to destination profiles.
4. **HotelAgent**: Proposes actual, rated lodging options (Budget, Mid-range, and Luxury) matching the target destination.
5. **LocalTipsAgent**: Compiles street wisdom, including public transit hacks, local custom warnings, safety precautions, and hidden spots.
6. **TripHealthAgent**: Audits the entire plan and issues warnings, sub-metrics, and helpful tips.

### Collaborative Pipeline flow
- **Parallel Generation Phase**: The `PlannerAgent` launches the `ItineraryAgent`, `HotelAgent`, and `LocalTipsAgent` concurrently using `Promise.all` to reduce latency.
- **Waterfall Budgeting**: The activities generated by `ItineraryAgent` are fed into `BudgetAgent` to calculate a precise costing matrix based on the specific count of activities.
- **Health Audit Integration**: Finally, the outputs of all agents are fed to the `TripHealthAgent` to generate a compiled `Trip Health Score` and suggestions list, producing the unified `TravelPlan`.

---

## 6. Creative & Custom Features

### A. Trip Health Score (Creative Feature)
Most travel systems dump large blocks of schedules without checking physical constraints or budget feasibility. The `TripHealthAgent` calculates a dynamic `0-100` score using a weighted average of:
- **Walking Fatigue**: Checks spacing of walking-heavy locations to prevent physical exhaustion.
- **Budget Efficiency**: Compares predicted travel expenses against target budget levels.
- **Vibe Diversity**: Evaluates balance between cultural, active, dining, and scenic interests.
- **Local Street Smart Alerts**: Highlights specific local warnings (e.g. pickpocketing hotspots) and tips (e.g. transit pass recommendations) to save users money.

### B. Custom Data Structures & Algorithms (DSA)
To demonstrate core engineering practices, the server uses custom-built DSA components for performance optimizations:
- **Trie Autocomplete**: A custom prefix-tree containing popular global destinations. It resolves search autocompletions in $O(L)$ time, where $L$ is the prefix length.
- **LRU Cache**: A custom doubly-linked-list node cache built inside `TripService` (capacity: 20). If identical query params are requested, the plan is returned instantly from the cache, avoiding LLM token latency and costs.
- **Priority Queue (Min-Heap)**: Used to rank recommended travel destinations matching user interests. Matches are enqueued and sorted in $O(\log N)$ time.
- **HashMap**: Custom key-hashing bucket chains demonstrating custom hashing and collision handling.

---

## 7. Key Design Decisions & Trade-Offs

- **No Third-Party Orchestration Orchestrators (CrewAI/LangChain)**:
  - *Trade-off*: We avoided CrewAI to eliminate heavy framework overhead, containerization requirements, and unpredictable latency. Instead, we wrote clean TypeScript agent classes querying Gemini 2.5 Flash directly, ensuring $O(1)$ startup time and simple debugging.
- **Strict JSON Enforcement**:
  - *Trade-off*: Structured output is enforced using Gemini's `responseMimeType: "application/json"`. This ensures front-end parsing reliability but increases latency slightly on prompt configuration checks.
- **Mock Fallback Resilience**:
  - *Trade-off*: If API keys are missing, the backend defaults to high-fidelity mock generators instead of crashing. While users don't get live AI generations in mock mode, it allows the application to be verified and tested end-to-end under any conditions.

---

## 8. Setup & Installation Instructions

### Local Setup

#### Prerequisites
- Node.js (v18+)
- MongoDB running locally at `mongodb://localhost:27017` or a MongoDB Atlas connection URI

#### Step 1: Configure the Backend
1. Navigate to the backend directory:
   ```bash
   cd backend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Create a `.env` file (copied from `.env.example`) and fill in the values:
   ```env
   PORT=5000
   MONGODB_URI=mongodb://localhost:27017/travelcopilot
   JWT_SECRET=your_jwt_secret_here
   GEMINI_API_KEY=your_gemini_api_key_here
   GROQ_API_KEY=your_groq_api_key_here
   LLM_PROVIDER=gemini # "gemini" or "groq"
   GOOGLE_CLIENT_ID=your_google_client_id_here
   NODE_ENV=development
   ```
4. Run diagnostics to test your API keys:
   ```bash
   npx ts-node src/verify-key.ts
   ```
5. Start the development server:
   ```bash
   npm run dev
   ```
   *The backend will run on `http://localhost:5000`.*

#### Step 2: Configure the Frontend
1. Navigate to the frontend directory:
   ```bash
   cd ../frontend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Create a `.env.local` file:
   ```env
   NEXT_PUBLIC_API_URL=http://localhost:5000
   NEXT_PUBLIC_GOOGLE_CLIENT_ID=your_google_client_id_here
   ```
4. Start the development server:
   ```bash
   npm run dev
   ```
   *The frontend will run on `http://localhost:3000`.*

---

### Deployed Configuration

The application is fully configured for deployment on production hosting platforms.

#### Deployed Backend (Render)
The backend includes a `render.yaml` configuration for quick deployment on Render.
1. Connect your repository to Render.
2. Select **New** -> **Blueprint**.
3. Choose the repository. Render will parse the `render.yaml` file to deploy the Express web service.
4. Set the required Environment Variables in the Render dashboard:
   - `MONGODB_URI` (MongoDB Atlas URI)
   - `GEMINI_API_KEY` (Your Gemini API Key)
   - `JWT_SECRET` (A strong random string for JWT signatures)
   - `GOOGLE_CLIENT_ID` (Your Google Client ID, optional)
   - `NODE_ENV` (`production`)

#### Deployed Frontend (Vercel)
The frontend includes a `vercel.json` configuration specifying the nextjs framework, clean URLs, and HTTP security headers (nosniff, frame-protection, referrer policies).
1. Connect your repository to Vercel.
2. Choose the `frontend` directory as the project root.
3. Configure the following Environment Variables in the Vercel dashboard:
   - `NEXT_PUBLIC_API_URL`: Set this to your deployed Render Backend URL (e.g. `https://travelcopilot-api.onrender.com`).
   - `NEXT_PUBLIC_GOOGLE_CLIENT_ID`: Set this to your Google Client ID (optional).
4. Deploy the project. Vercel will automatically build the Next.js bundle and deploy it globally.

---

## 9. Known Limitations

- **Map Visualizations**: Interactive maps are simulated using pinned location details on a beautiful WebGL 3D Globe canvas (React Three Fiber). Live Google Maps API search queries are not fully integrated to avoid external billing credentials.
- **Social Auth Simulation**: If `GOOGLE_CLIENT_ID` is absent, the Google auth button switches to a high-fidelity simulation model using pre-populated profiles. This ensures reviewers can inspect the login flow without needing active social credential registrations.
