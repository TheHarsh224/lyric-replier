"""
Lyric Replier Backend API

A Flask application that analyzes message sentiment and returns appropriate song lyrics.

Setup:
1. Create virtual environment: python -m venv .venv
2. Activate: .venv\Scripts\activate (Windows) or source .venv/bin/activate (Unix)
3. Install dependencies: pip install -r requirements.txt
4. Download TextBlob corpora: python -m textblob.download_corpora
5. Run: python -m backend.app or python backend/app.py

The server will start on http://127.0.0.1:5000
"""

import logging
import json
import os
from flask import Flask, request, jsonify
from flask_cors import CORS
from textblob import TextBlob
import random

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

def create_app():
    """Application factory function"""
    app = Flask(__name__)
    
    # Enable CORS for frontend
    CORS(app, origins=["http://localhost:5173"], methods=["GET", "POST"])
    
    # Load lyrics database from JSON file
    def load_lyrics_db():
        """Load lyrics database from JSON file"""
        try:
            lyrics_file_path = os.path.join(os.path.dirname(__file__), 'data', 'lyrics.json')
            with open(lyrics_file_path, 'r', encoding='utf-8') as f:
                return json.load(f)
        except Exception as e:
            logger.error(f"Error loading lyrics database: {e}")
            # Fallback to empty database
            return {}
    
    # Load lyrics database
    LYRICS_DB = load_lyrics_db()
    
    def analyze_sentiment(text):
        """
        Analyze text sentiment using TextBlob and map to custom categories
        Returns: positive, negative, neutral, love, or angry
        """
        try:
            # Create TextBlob object
            blob = TextBlob(text.lower())
            
            # Get polarity (-1 to 1) and subjectivity (0 to 1)
            polarity = blob.polarity
            subjectivity = blob.subjectivity
            
            # Check for love-related keywords first
            love_keywords = ['love', 'heart', 'romance', 'sweet', 'darling', 'honey', 'dear']
            if any(keyword in text.lower() for keyword in love_keywords):
                return "love"
            
            # Check for anger-related keywords
            angry_keywords = ['angry', 'mad', 'furious', 'hate', 'rage', 'fury', 'outrage']
            if any(keyword in text.lower() for keyword in angry_keywords):
                return "angry"
            
            # Map polarity to sentiment categories
            if polarity > 0.3:
                return "positive"
            elif polarity < -0.3:
                return "negative"
            else:
                return "neutral"
                
        except Exception as e:
            logger.error(f"Error analyzing sentiment: {e}")
            return "neutral"
    
    def map_sentiment_to_category(sentiment):
        """
        Map sentiment analysis result to lyrics category
        Returns: happy, sad, angry, romantic, or motivational
        """
        mapping = {
            "positive": "happy",
            "negative": "sad", 
            "love": "romantic",
            "angry": "angry",
            "neutral": "motivational"
        }
        return mapping.get(sentiment, "motivational")
    
    def get_lyric_for_category(category):
        """Get a random lyric from the specified category"""
        if category in LYRICS_DB and LYRICS_DB[category]:
            return random.choice(LYRICS_DB[category])
        else:
            # Fallback to motivational if category not found
            fallback_category = "motivational"
            if fallback_category in LYRICS_DB and LYRICS_DB[fallback_category]:
                return random.choice(LYRICS_DB[fallback_category])
            else:
                # Ultimate fallback
                return {
                    "id": "fallback_1",
                    "lyric": "Music is the universal language of mankind",
                    "song": "Universal Song",
                    "artist": "Traditional"
                }
    
    @app.route('/health', methods=['GET'])
    def health():
        """Health check endpoint"""
        logger.info("Health check requested")
        return jsonify({
            'status': 'healthy',
            'service': 'lyric-replier',
            'version': '1.0.0'
        })
    
    @app.route('/api/lyrics', methods=['GET'])
    def get_lyrics():
        """
        GET endpoint that returns the full lyrics database
        Useful for frontend search and browsing
        """
        try:
            logger.info("Lyrics database requested")
            
            # Set cache headers for 60 seconds
            response = jsonify(LYRICS_DB)
            response.headers['Cache-Control'] = 'max-age=60'
            
            return response, 200
            
        except Exception as e:
            logger.error(f"Error returning lyrics database: {e}")
            return jsonify({'error': 'Internal server error'}), 500
    
    @app.route('/api/reply', methods=['POST'])
    def reply():
        """
        Main API endpoint that analyzes message sentiment and returns appropriate lyric
        
        Expected JSON: {"message": "<text>"}
        Returns: {"message": "<original>", "sentiment": "<bucket>", "lyric": "<string>", "song": "<string>", "artist": "<string>", "audio_url": "<string>"}
        """
        try:
            # Validate request
            if not request.is_json:
                logger.warning("Request missing JSON content-type")
                return jsonify({'error': 'Content-Type must be application/json'}), 400
            
            data = request.get_json()
            if not data:
                logger.warning("Request body is empty")
                return jsonify({'error': 'Request body cannot be empty'}), 400
            
            # Validate message field
            if 'message' not in data:
                logger.warning("Request missing 'message' field")
                return jsonify({'error': 'Missing required field: message'}), 400
            
            message = data['message']
            if not message or not message.strip():
                logger.warning("Message field is empty or whitespace only")
                return jsonify({'error': 'Message cannot be empty or whitespace only'}), 400
            
            # Trim whitespace
            message = message.strip()
            
            # Log the incoming request
            logger.info(f"Processing message: '{message[:50]}{'...' if len(message) > 50 else ''}'")
            
            # Analyze sentiment
            sentiment = analyze_sentiment(message)
            logger.info(f"Detected sentiment: {sentiment}")
            
            # Map sentiment to category
            category = map_sentiment_to_category(sentiment)
            logger.info(f"Mapped to category: {category}")
            
            # Get appropriate lyric from category
            lyric_data = get_lyric_for_category(category)
            
            # Prepare response
            response_data = {
                'message': message,
                'sentiment': sentiment,
                'lyric': lyric_data['lyric'],
                'song': lyric_data['song'],
                'artist': lyric_data['artist']
            }
            
            # Include audio_url if present
            if 'audio_url' in lyric_data:
                response_data['audio_url'] = lyric_data['audio_url']
            
            logger.info(f"Returning response with category: {category}")
            return jsonify(response_data), 200
            
        except Exception as e:
            logger.error(f"Unexpected error in reply endpoint: {e}")
            return jsonify({'error': 'Internal server error'}), 500
    
    @app.errorhandler(404)
    def not_found(error):
        """Handle 404 errors"""
        return jsonify({'error': 'Endpoint not found'}), 404
    
    @app.errorhandler(405)
    def method_not_allowed(error):
        """Handle method not allowed errors"""
        return jsonify({'error': 'Method not allowed'}), 405
    
    @app.errorhandler(500)
    def internal_error(error):
        """Handle internal server errors"""
        logger.error(f"Internal server error: {error}")
        return jsonify({'error': 'Internal server error'}), 500
    
    return app

def main():
    """Main function to run the application"""
    app = create_app()
    
    logger.info("Starting Lyric Replier Backend Server...")
    logger.info("Server will be available at: http://127.0.0.1:5000")
    logger.info("API endpoints:")
    logger.info("  GET  http://127.0.0.1:5000/api/lyrics")
    logger.info("  POST http://127.0.0.1:5000/api/reply")
    logger.info("  GET  http://127.0.0.1:5000/health")
    
    app.run(
        host='127.0.0.1',
        port=5000,
        debug=True
    )

if __name__ == '__main__':
    main()
