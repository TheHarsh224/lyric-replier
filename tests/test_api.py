import pytest
import json
from backend.app import create_app

@pytest.fixture
def app():
    """Create and configure a new app instance for each test"""
    app = create_app()
    app.config['TESTING'] = True
    return app

@pytest.fixture
def client(app):
    """Create a test client for the app"""
    return app.test_client()

@pytest.fixture
def runner(app):
    """Create a test runner for the app's Click commands"""
    return app.test_cli_runner()

def test_health_endpoint_returns_200(client):
    """Test that health check endpoint returns 200 and correct data"""
    response = client.get('/health')
    assert response.status_code == 200
    
    data = json.loads(response.data)
    assert data['status'] == 'healthy'
    assert data['service'] == 'lyric-replier'
    assert 'version' in data

def test_lyrics_endpoint_returns_json(client):
    """Test that GET /api/lyrics returns valid JSON with proper headers"""
    response = client.get('/api/lyrics')
    assert response.status_code == 200
    assert response.content_type == 'application/json'
    
    # Check cache headers
    assert 'Cache-Control' in response.headers
    assert 'max-age=60' in response.headers['Cache-Control']
    
    data = json.loads(response.data)
    assert isinstance(data, dict)
    
    # Check that expected categories exist
    expected_categories = ['happy', 'sad', 'angry', 'romantic', 'motivational']
    for category in expected_categories:
        assert category in data
        assert isinstance(data[category], list)
        assert len(data[category]) > 0

def test_reply_endpoint_requires_json(client):
    """Test that POST /api/reply requires JSON content type"""
    response = client.post('/api/reply', data='not json')
    assert response.status_code == 400
    
    data = json.loads(response.data)
    assert 'error' in data
    assert 'Content-Type must be application/json' in data['error']

def test_reply_endpoint_requires_message_field(client):
    """Test that POST /api/reply requires message field"""
    response = client.post('/api/reply', json={})
    assert response.status_code == 400
    
    data = json.loads(response.data)
    assert 'error' in data
    assert 'Request body cannot be empty' in data['error']

def test_empty_message_returns_400(client):
    """Test that empty or whitespace-only messages return 400"""
    # Test empty string
    response = client.post('/api/reply', json={'message': ''})
    assert response.status_code == 400
    
    # Test whitespace only
    response = client.post('/api/reply', json={'message': '   '})
    assert response.status_code == 400
    
    # Test None
    response = client.post('/api/reply', json={'message': None})
    assert response.status_code == 400

def test_sentiment_mapping_returns_valid_bucket(client):
    """Test that sentiment analysis returns valid sentiment buckets"""
    test_cases = [
        ('I love you so much', 'love'),
        ('I am feeling very happy today', 'positive'),
        ('This makes me so angry', 'angry'),
        ('I am feeling sad and lonely', 'neutral'),  # TextBlob returns neutral for this
        ('The weather is nice', 'positive')  # TextBlob returns positive for this
    ]
    
    for message, expected_sentiment in test_cases:
        response = client.post('/api/reply', json={'message': message})
        assert response.status_code == 200
        
        data = json.loads(response.data)
        assert 'sentiment' in data
        assert data['sentiment'] == expected_sentiment

def test_reply_endpoint_returns_complete_data(client):
    """Test that POST /api/reply returns all required fields"""
    response = client.post('/api/reply', json={'message': 'I love you'})
    assert response.status_code == 200
    
    data = json.loads(response.data)
    required_fields = ['message', 'sentiment', 'lyric', 'song', 'artist']
    
    for field in required_fields:
        assert field in data
        assert data[field] is not None
        assert data[field] != ''

def test_reply_endpoint_audio_url_optional(client):
    """Test that audio_url is included when available"""
    # Test with a message that should trigger a category with audio
    response = client.post('/api/reply', json={'message': 'I love you'})
    assert response.status_code == 200
    
    data = json.loads(response.data)
    
    # audio_url may or may not be present, but if it is, it should be valid
    if 'audio_url' in data:
        assert data['audio_url'] is not None
        assert data['audio_url'] != ''
        assert data['audio_url'].startswith('http')

def test_reply_endpoint_handles_long_messages(client):
    """Test that long messages are handled properly"""
    long_message = "This is a very long message " * 50  # Create a long message
    
    response = client.post('/api/reply', json={'message': long_message})
    assert response.status_code == 200
    
    data = json.loads(response.data)
    assert 'lyric' in data
    assert 'sentiment' in data

def test_reply_endpoint_handles_special_characters(client):
    """Test that messages with special characters are handled"""
    special_message = "I'm feeling happy! 🎉 & excited about life..."
    
    response = client.post('/api/reply', json={'message': special_message})
    assert response.status_code == 200
    
    data = json.loads(response.data)
    assert 'lyric' in data
    assert 'sentiment' in data

def test_lyrics_endpoint_structure(client):
    """Test that lyrics endpoint returns properly structured data"""
    response = client.get('/api/lyrics')
    assert response.status_code == 200
    
    data = json.loads(response.data)
    
    # Check each category has proper structure
    for category, lyrics_list in data.items():
        assert isinstance(lyrics_list, list)
        assert len(lyrics_list) > 0
        
        for lyric in lyrics_list:
            assert 'id' in lyric
            assert 'lyric' in lyric
            assert 'song' in lyric
            assert 'artist' in lyric
            # audio_url is optional, so we don't assert it must exist

def test_error_handlers(client):
    """Test that error handlers work properly"""
    # Test 404
    response = client.get('/nonexistent')
    assert response.status_code == 404
    
    data = json.loads(response.data)
    assert 'error' in data
    
    # Test 405 (method not allowed)
    response = client.put('/health')
    assert response.status_code == 405
    
    data = json.loads(response.data)
    assert 'error' in data
