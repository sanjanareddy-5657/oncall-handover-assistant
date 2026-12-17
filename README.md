# On-Call Handover Assistant (backend)

Run locally:
```
python -m venv venv && source venv/bin/activate   # Windows: venv\Scripts\activate
pip install -r requirements.txt
cp .env.example .env    # then fill in the keys
uvicorn main:app --reload --port 8000
```
Open http://localhost:8000/docs to test every endpoint.
