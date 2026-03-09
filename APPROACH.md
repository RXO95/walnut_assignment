# TweetForge — AI Brand Tweet Generator

## Approach Document

### Overview
TweetForge is a web-based tool that generates 10 on-brand tweets for any given brand. It uses a two-step AI pipeline: first analysing the brand's voice, then generating tweets that match that voice.

---

### 1. How Brand Voice Is Analysed

The system uses **prompt-based inference** via OpenAI's GPT-4o-mini model. When a user submits brand details through the form, the AI is prompted to act as a brand strategist and produce a structured brand voice profile containing:

- **Tone** (e.g. witty, premium, bold, humorous)
- **Target audience** description
- **Content themes** the brand typically uses
- **4-point brand voice summary** with specific observations

If the brand is well-known (e.g. Zomato, Nike, Apple), the model draws on its training data to infer real-world communication patterns. For lesser-known brands, it infers from the provided industry, product description, and campaign objective.

The response is enforced as **structured JSON** using OpenAI's `response_format` parameter, ensuring consistent and parseable output.

---

### 2. How Prompts and Logic Are Structured

The system uses a **two-stage prompt chain**:

**Stage 1 — Brand Voice Analysis Prompt:**
- Takes brand name, industry, campaign objective, and product description as inputs
- Instructs the AI to return a JSON object with tone, target audience, content themes, and a 4-bullet voice summary
- Temperature set to 0.7 for balanced creativity and accuracy

**Stage 2 — Tweet Generation Prompt:**
- Receives all original inputs PLUS the analysed brand voice profile from Stage 1
- Instructs the AI to generate exactly 10 tweets under 280 characters
- Specifies a mix of styles: 2-3 engaging, 2-3 promotional, 2 witty/meme-style, 2-3 informative
- Enforces sparing hashtag use and appropriate emoji usage
- Temperature set to 0.85 for more creative variation
- Also returns structured JSON

This two-stage approach ensures tweets are grounded in a consistent brand voice rather than being generated in isolation.

---

### 3. Tools Used

| Component        | Tool / Technology              |
|------------------|-------------------------------|
| Backend          | Python, Flask                 |
| AI Engine        | OpenAI GPT-4o-mini API        |
| Frontend         | HTML5, CSS3, Vanilla JavaScript |
| Styling          | Custom CSS (dark theme, responsive) |
| Configuration    | python-dotenv for API key management |

---

### 4. Project Structure

```
ASSIGNMENT/
├── app.py                  Main Flask application with AI logic
├── requirements.txt        Python dependencies
├── .env                    OpenAI API key (not committed)
├── .gitignore              Git ignore rules
├── example_outputs.json    Sample outputs for Zomato and Apple
├── APPROACH.md             This document
├── templates/
│   └── index.html          Main HTML template
└── static/
    ├── style.css           Stylesheet
    └── script.js           Frontend logic
```

---

### 5. How to Run

1. Clone the repository
2. Install dependencies: `pip install -r requirements.txt`
3. Add your OpenAI API key to `.env`: `OPENAI_API_KEY=sk-...`
4. Run: `python app.py`
5. Open `http://localhost:5000` in your browser

---

### 6. Example Outputs

Example outputs for **Zomato** (witty, relatable tone) and **Apple** (premium, minimal tone) are provided in `example_outputs.json`, demonstrating clear variation in voice, style, and content between two very different brands.

---

### 7. Design Decisions

- **Two-stage pipeline** separates voice analysis from content generation, producing more consistent results than a single prompt
- **JSON response format** ensures reliable parsing and structured output
- **Dark-themed UI** provides a modern, focused experience
- **Copy buttons** on individual tweets and bulk copy make the tool practical for real social media workflows
- **Chip selectors** for campaign objectives speed up input while still allowing custom text
- **Responsive design** works on desktop and mobile devices
