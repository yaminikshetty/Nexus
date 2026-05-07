from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import List, Optional
import logging
import random
import math
import re

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger("nlp-service")

app = FastAPI(
    title="Nexus NLP Service",
    description="Sentiment analysis, message scoring, and embedding service",
    version="1.0.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ─── Models ─────────────────────────────────────────────────────

class AnalyzeRequest(BaseModel):
    text: str

class AnalyzeResponse(BaseModel):
    sentimentScore: float   # -1.0 to 1.0
    sentimentLabel: str     # Positive / Negative / Neutral
    vector: List[float]     # 384-dim embedding

class MatchRequest(BaseModel):
    vector: List[float]
    topK: int = 5

class MatchResponse(BaseModel):
    matches: List[dict]

class ScoreMessageRequest(BaseModel):
    text: str

class ScoreMessageResponse(BaseModel):
    logicScore: float      # 0.0 to 1.0 (higher = more logical)
    toxicityScore: float   # 0.0 to 1.0 (lower = less toxic)

# ─── Sentiment Analysis ──────────────────────────────────────────

POSITIVE_WORDS = {
    "good", "great", "excellent", "amazing", "awesome", "fantastic", "love",
    "best", "wonderful", "brilliant", "outstanding", "superb", "positive",
    "perfect", "right", "agree", "support", "helpful", "benefit", "improve",
    "better", "strong", "true", "believe", "hope", "progress", "success"
}

NEGATIVE_WORDS = {
    "bad", "terrible", "awful", "horrible", "hate", "worst", "poor", "wrong",
    "fail", "failure", "negative", "problem", "issue", "concern", "disagree",
    "broken", "corrupt", "danger", "risk", "threat", "harm", "damage", "destroy",
    "stupid", "ridiculous", "absurd", "waste", "useless", "weak"
}

INTENSIFIERS = {"very", "extremely", "absolutely", "completely", "totally", "highly"}
NEGATORS = {"not", "no", "never", "cannot", "can't", "won't", "don't", "doesn't", "isn't"}

def analyze_sentiment(text: str) -> tuple[float, str]:
    """
    Rule-based + statistical sentiment analysis.
    Returns (score, label) where score is -1.0 to 1.0
    """
    words = re.findall(r'\b\w+\b', text.lower())
    
    score = 0.0
    i = 0
    while i < len(words):
        word = words[i]
        modifier = 1.0
        
        # Check for negation in previous 2 words
        negated = any(words[max(0, i-2):i].count(n) > 0 for n in NEGATORS)
        if negated:
            modifier *= -1.0
            
        # Check for intensifier before
        if i > 0 and words[i-1] in INTENSIFIERS:
            modifier *= 1.5
            
        if word in POSITIVE_WORDS:
            score += 1.0 * modifier
        elif word in NEGATIVE_WORDS:
            score -= 1.0 * modifier
            
        i += 1
    
    # Normalize
    word_count = len(words) or 1
    normalized = max(-1.0, min(1.0, score / (word_count ** 0.5)))
    
    # Add small random noise to simulate ML model variance
    noise = (random.random() - 0.5) * 0.1
    final_score = max(-1.0, min(1.0, normalized + noise))
    
    if final_score > 0.15:
        label = "Positive"
    elif final_score < -0.15:
        label = "Negative"
    else:
        label = "Neutral"
    
    return round(final_score, 4), label


def generate_embedding(text: str) -> List[float]:
    """
    Simulated 384-dimensional sentence embedding.
    In production: uses sentence-transformers/all-MiniLM-L6-v2
    """
    # Hash-based deterministic embedding for consistency
    words = text.lower().split()
    vector = [0.0] * 384
    
    for i, word in enumerate(words):
        h = hash(word) & 0x7FFFFFFF
        for j in range(min(8, 384)):
            idx = (h + i * 17 + j * 31) % 384
            vector[idx] += (1.0 / (i + 1)) * math.cos(h * (j + 1))
    
    # Normalize
    magnitude = math.sqrt(sum(x**2 for x in vector)) or 1.0
    vector = [round(x / magnitude, 6) for x in vector]
    return vector


# ─── Logic & Toxicity Scoring ────────────────────────────────────

TOXIC_WORDS = {
    "idiot", "stupid", "moron", "dumb", "hate", "kill", "die", "trash",
    "garbage", "worthless", "pathetic", "loser", "ignorant", "disgusting"
}

LOGICAL_MARKERS = {
    "because", "therefore", "thus", "hence", "since", "given", "evidence",
    "data", "study", "research", "fact", "according", "suggests", "shows",
    "demonstrates", "conclusion", "analysis", "reason", "logic"
}

def score_message(text: str) -> tuple[float, float]:
    """
    Returns (logicScore, toxicityScore)
    logicScore: 0-1 (higher = more logical/coherent)
    toxicityScore: 0-1 (higher = more toxic)
    """
    words = re.findall(r'\b\w+\b', text.lower())
    word_set = set(words)
    
    # Toxicity: based on toxic words + all-caps + excessive punctuation
    toxic_count = len(word_set & TOXIC_WORDS)
    caps_ratio = sum(1 for c in text if c.isupper()) / max(len(text), 1)
    exclamation_count = text.count('!')
    
    toxicity = min(1.0, (
        toxic_count * 0.3 +
        caps_ratio * 0.4 +
        min(exclamation_count, 5) * 0.06
    ))
    
    # Logic: based on logical markers + sentence structure
    logic_markers = len(word_set & LOGICAL_MARKERS)
    word_count = len(words)
    sentence_count = len(re.split(r'[.!?]+', text)) 
    avg_words_per_sentence = word_count / max(sentence_count, 1)
    
    # Good arguments: 10-25 words per sentence
    structure_score = 1.0 - abs(avg_words_per_sentence - 17) / 20
    structure_score = max(0.0, min(1.0, structure_score))
    
    logic = min(1.0, (
        logic_markers * 0.15 +
        structure_score * 0.6 +
        (1.0 - toxicity) * 0.25
    ))
    
    # Add noise
    logic = max(0.0, min(1.0, logic + (random.random() - 0.5) * 0.1))
    toxicity = max(0.0, min(1.0, toxicity + (random.random() - 0.5) * 0.05))
    
    return round(logic, 4), round(toxicity, 4)


# ─── Endpoints ───────────────────────────────────────────────────

@app.get("/health")
async def health():
    return {"status": "ok", "service": "nlp-service"}

@app.post("/analyze", response_model=AnalyzeResponse)
async def analyze(req: AnalyzeRequest):
    """
    Full NLP analysis: sentiment + embedding vector
    """
    if not req.text or len(req.text.strip()) < 3:
        raise HTTPException(status_code=400, detail="Text too short")
    
    try:
        sentiment_score, sentiment_label = analyze_sentiment(req.text)
        vector = generate_embedding(req.text)
        
        logger.info(f"Analyzed text: score={sentiment_score}, label={sentiment_label}")
        
        return AnalyzeResponse(
            sentimentScore=sentiment_score,
            sentimentLabel=sentiment_label,
            vector=vector
        )
    except Exception as e:
        logger.error(f"Analysis failed: {e}")
        raise HTTPException(status_code=500, detail="Analysis failed")

@app.post("/match", response_model=MatchResponse)
async def match(req: MatchRequest):
    """
    Find users with similar opinion vectors (cosine similarity)
    """
    if len(req.vector) != 384:
        raise HTTPException(status_code=400, detail="Vector must be 384-dimensional")
    
    # In production: query MongoDB for nearest neighbors
    # Simulated response for scaffold
    matches = [
        {"userId": f"user_{i}", "score": round(random.uniform(0.6, 0.99), 4)}
        for i in range(req.topK)
    ]
    matches.sort(key=lambda x: x["score"], reverse=True)
    
    return MatchResponse(matches=matches)

@app.post("/score-message", response_model=ScoreMessageResponse)
async def score_message_endpoint(req: ScoreMessageRequest):
    """
    Score a debate message for logic quality and toxicity
    """
    if not req.text or len(req.text.strip()) < 2:
        raise HTTPException(status_code=400, detail="Message too short")
    
    try:
        logic_score, toxicity_score = score_message(req.text)
        
        return ScoreMessageResponse(
            logicScore=logic_score,
            toxicityScore=toxicity_score
        )
    except Exception as e:
        logger.error(f"Scoring failed: {e}")
        raise HTTPException(status_code=500, detail="Scoring failed")


if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
