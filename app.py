import os
import json
from flask import Flask, render_template, request, jsonify
from openai import OpenAI
from dotenv import load_dotenv

load_dotenv()

app = Flask(__name__)
client = OpenAI(api_key=os.getenv("OPENAI_API_KEY"))

BRAND_VOICE_PROMPT = """You are a brand strategist and social media expert. Analyse the following brand information and produce a detailed brand voice profile.

Brand Name: {brand_name}
Industry/Category: {industry}
Campaign Objective: {campaign_objective}
About the Brand's Products: {about_products}

Return your response as valid JSON with exactly this structure:
{{
  "brand_voice_summary": [
    "bullet point 1 about the brand tone",
    "bullet point 2 about the target audience",
    "bullet point 3 about content themes",
    "bullet point 4 about communication style"
  ],
  "tone": "one or two word tone descriptor",
  "target_audience": "short description of target audience",
  "content_themes": ["theme1", "theme2", "theme3"]
}}

Be specific and insightful. Base your analysis on real-world knowledge of the brand if it exists, or infer intelligently from the provided information."""

TWEET_GENERATION_PROMPT = """You are a world-class social media copywriter. Using the brand voice profile below, generate exactly 10 tweets for the brand.

Brand Name: {brand_name}
Industry: {industry}
Campaign Objective: {campaign_objective}
About Products: {about_products}

Brand Voice Profile:
- Tone: {tone}
- Target Audience: {target_audience}
- Content Themes: {content_themes}
- Voice Summary: {voice_summary}

Requirements:
1. Generate exactly 10 tweets.
2. Each tweet must be under 280 characters.
3. Include a mix of these styles:
   - 2-3 engaging / conversational tweets
   - 2-3 promotional tweets
   - 2 witty / meme-style tweets
   - 2-3 informative / value-driven tweets
4. Use hashtags sparingly (1-2 per tweet max).
5. Include emojis where appropriate for the brand voice.
6. Each tweet must feel authentic to the brand's real communication style.

Return your response as valid JSON with exactly this structure:
{{
  "tweets": [
    {{
      "text": "tweet text here",
      "style": "engaging|promotional|witty|informative"
    }}
  ]
}}

Only return the JSON, no other text."""


@app.route("/")
def index():
    return render_template("index.html")


@app.route("/generate", methods=["POST"])
def generate():
    data = request.json
    brand_name = data.get("brand_name", "").strip()
    industry = data.get("industry", "").strip()
    campaign_objective = data.get("campaign_objective", "").strip()
    about_products = data.get("about_products", "").strip()

    if not campaign_objective and not brand_name:
        return jsonify({"error": "Please provide at least a brand name or campaign objective."}), 400

    try:
        voice_response = client.chat.completions.create(
            model="gpt-4o-mini",
            messages=[
                {"role": "system", "content": "You are a brand analysis expert. Always respond with valid JSON only."},
                {"role": "user", "content": BRAND_VOICE_PROMPT.format(
                    brand_name=brand_name or "Not specified",
                    industry=industry or "Not specified",
                    campaign_objective=campaign_objective or "General engagement",
                    about_products=about_products or "Not specified"
                )}
            ],
            temperature=0.7,
            response_format={"type": "json_object"}
        )

        voice_data = json.loads(voice_response.choices[0].message.content)

        tweet_response = client.chat.completions.create(
            model="gpt-4o-mini",
            messages=[
                {"role": "system", "content": "You are a social media copywriter. Always respond with valid JSON only."},
                {"role": "user", "content": TWEET_GENERATION_PROMPT.format(
                    brand_name=brand_name or "Not specified",
                    industry=industry or "Not specified",
                    campaign_objective=campaign_objective or "General engagement",
                    about_products=about_products or "Not specified",
                    tone=voice_data.get("tone", "professional"),
                    target_audience=voice_data.get("target_audience", "general audience"),
                    content_themes=", ".join(voice_data.get("content_themes", [])),
                    voice_summary=" | ".join(voice_data.get("brand_voice_summary", []))
                )}
            ],
            temperature=0.85,
            response_format={"type": "json_object"}
        )

        tweet_data = json.loads(tweet_response.choices[0].message.content)

        return jsonify({
            "brand_voice": voice_data,
            "tweets": tweet_data.get("tweets", [])
        })

    except Exception as e:
        return jsonify({"error": str(e)}), 500


if __name__ == "__main__":
    app.run(debug=True, port=5000)
