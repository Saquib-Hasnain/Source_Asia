# Rate-Limited API Service - Source Asia Assignment

## Setup Instructions
1. `npm install`
2. `npm run dev`
3. Test POST: `curl -X POST http://localhost:3000/api/request -H "Content-Type: application/json" -d '{"user_id": "user1", "payload": "test"}'`
4. Test GET Stats: `http://localhost:3000/api/stats`

## Design Decisions
- **Framework:** Next.js (App Router) for a clean API structure.
- **Concurrency:** Handled by using synchronous Map operations within the Node.js event loop. Since JavaScript is single-threaded, updating the Map immediately after checking the count prevents race conditions during parallel calls.
- **Data Store:** In-memory `Map` as per assignment requirements.

## Limitations & Improvements
- **Scalability:** In-memory storage resets on server restarts and isn't shared across serverless instances. 
- **Production Solution:** I would implement **Redis** using the `INCR` and `EXPIRE` commands to ensure atomicity across a distributed system.
- **Algorithm:** Currently uses Fixed Window. Moving to a Sliding Window would provide smoother rate limiting for end users.