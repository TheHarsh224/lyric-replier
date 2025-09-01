import React, { useState, useEffect } from 'react'

function App() {
  const [message, setMessage] = useState('')
  const [replies, setReplies] = useState([])
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState('')
  const [searchQuery, setSearchQuery] = useState('')
  const [searchResults, setSearchResults] = useState([])
  const [lyricsDatabase, setLyricsDatabase] = useState({})
  const [isSearching, setIsSearching] = useState(false)

  // Load lyrics database on component mount
  useEffect(() => {
    loadLyricsDatabase()
  }, [])

  const loadLyricsDatabase = async () => {
    try {
      const response = await fetch('http://localhost:5000/api/lyrics')
      if (response.ok) {
        const data = await response.json()
        setLyricsDatabase(data)
      }
    } catch (error) {
      console.error('Error loading lyrics database:', error)
    }
  }

  const handleSearch = (query) => {
    setSearchQuery(query)
    
    if (!query.trim()) {
      setSearchResults([])
      return
    }

    setIsSearching(true)
    
    // Client-side filtering of lyrics
    const results = []
    const queryLower = query.toLowerCase()
    
    Object.entries(lyricsDatabase).forEach(([category, lyrics]) => {
      lyrics.forEach(lyric => {
        if (
          lyric.lyric.toLowerCase().includes(queryLower) ||
          lyric.song.toLowerCase().includes(queryLower) ||
          lyric.artist.toLowerCase().includes(queryLower)
        ) {
          results.push({
            ...lyric,
            category
          })
        }
      })
    })
    
    setSearchResults(results)
    setIsSearching(false)
  }

  const handleLyricClick = (lyric) => {
    // Add the selected lyric as a bot reply
    const newReply = {
      id: Date.now(),
      userMessage: `[Search result: "${searchQuery}"]`,
      lyric: lyric.lyric,
      song: lyric.song,
      artist: lyric.artist,
      sentiment: mapCategoryToSentiment(lyric.category),
      audioUrl: lyric.audio_url
    }
    
    setReplies(prev => [...prev, newReply])
    setSearchQuery('')
    setSearchResults([])
  }

  const mapCategoryToSentiment = (category) => {
    const mapping = {
      'happy': 'positive',
      'sad': 'negative',
      'angry': 'angry',
      'romantic': 'love',
      'motivational': 'neutral'
    }
    return mapping[category] || 'neutral'
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!message.trim()) return

    setIsLoading(true)
    setError('')
    
    try {
      const response = await fetch('http://localhost:5000/api/reply', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ message: message.trim() })
      })

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`)
      }

      const data = await response.json()
      
      setReplies(prev => [...prev, {
        id: Date.now(),
        userMessage: message,
        lyric: data.lyric,
        song: data.song,
        artist: data.artist,
        sentiment: data.sentiment,
        audioUrl: data.audio_url
      }])
      
      setMessage('')
    } catch (error) {
      console.error('Error:', error)
      setError('Sorry, I encountered an error. Please try again.')
    } finally {
      setIsLoading(false)
    }
  }

  const getSentimentBadgeColor = (sentiment) => {
    const colors = {
      'positive': 'bg-green-100 text-green-800 border-green-200',
      'negative': 'bg-red-100 text-red-800 border-red-200',
      'neutral': 'bg-gray-100 text-gray-800 border-gray-200',
      'love': 'bg-pink-100 text-pink-800 border-pink-200',
      'angry': 'bg-orange-100 text-orange-800 border-orange-200'
    }
    return colors[sentiment] || colors.neutral
  }

  const formatSentiment = (sentiment) => {
    const labels = {
      'positive': 'happy',
      'negative': 'sad',
      'neutral': 'neutral',
      'love': 'love',
      'angry': 'angry'
    }
    return labels[sentiment] || sentiment
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      <div className="max-w-4xl mx-auto p-6">
        {/* Header */}
        <header className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gray-800 mb-2">
            🎵 Lyric Replier
          </h1>
          <p className="text-gray-600 text-lg">
            Chat with me and I'll reply with song lyrics that match your mood!
          </p>
        </header>

        {/* Search Section */}
        <div className="bg-white rounded-2xl shadow-xl p-6 mb-6">
          <h2 className="text-xl font-semibold text-gray-800 mb-4">🔍 Search Lyrics</h2>
          <div className="relative">
            <input
              data-cy="input-search"
              type="text"
              value={searchQuery}
              onChange={(e) => handleSearch(e.target.value)}
              placeholder="Search for lyrics, songs, or artists..."
              className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
            />
            {isSearching && (
              <div className="absolute right-3 top-3">
                <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-purple-500"></div>
              </div>
            )}
          </div>

          {/* Search Results */}
          {searchResults.length > 0 && (
            <div 
              data-cy="search-results"
              className="mt-4 max-h-64 overflow-y-auto border border-gray-200 rounded-xl"
            >
              {searchResults.map((lyric, index) => (
                <div
                  key={`${lyric.id}-${index}`}
                  onClick={() => handleLyricClick(lyric)}
                  className="p-3 hover:bg-purple-50 cursor-pointer border-b border-gray-100 last:border-b-0 transition-colors"
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <p className="text-gray-800 font-medium">{lyric.lyric}</p>
                      <p className="text-sm text-gray-600 mt-1">
                        {lyric.song} by {lyric.artist}
                      </p>
                      <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium mt-2 ${getSentimentBadgeColor(mapCategoryToSentiment(lyric.category))}`}>
                        {lyric.category}
                      </span>
                    </div>
                    {lyric.audio_url && (
                      <span className="text-purple-500 text-sm ml-2">🎵</span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}

          {searchQuery && searchResults.length === 0 && !isSearching && (
            <div className="mt-4 text-center text-gray-500 py-4">
              No lyrics found for "{searchQuery}"
            </div>
          )}
        </div>

        {/* Main Chat Interface */}
        <main className="bg-white rounded-2xl shadow-xl overflow-hidden">
          {/* Chat Area */}
          <div 
            data-cy="chat-area"
            className="h-96 overflow-y-auto p-6 bg-gray-50"
          >
            {replies.length === 0 && !isLoading && (
              <div className="text-center text-gray-500 py-8">
                <div className="text-6xl mb-4">🎤</div>
                <p className="text-lg">Start a conversation or search for lyrics to get started!</p>
              </div>
            )}

            {replies.map(reply => (
              <div key={reply.id} className="mb-6">
                {/* User Message */}
                <div className="flex justify-end mb-3">
                  <div className="bg-blue-500 text-white px-4 py-2 rounded-2xl rounded-br-md max-w-xs lg:max-w-md">
                    <p className="text-sm">{reply.userMessage}</p>
                  </div>
                </div>

                {/* Bot Reply */}
                <div className="flex justify-start mb-3">
                  <div className="bg-white border border-gray-200 px-4 py-3 rounded-2xl rounded-bl-md max-w-xs lg:max-w-md shadow-sm">
                    <div className="flex items-center gap-2 mb-2">
                      <span className="text-2xl">🤖</span>
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${getSentimentBadgeColor(reply.sentiment)}`}>
                        ({formatSentiment(reply.sentiment)})
                      </span>
                    </div>
                    
                    <p className="text-gray-800 mb-2 italic">"{reply.lyric}"</p>
                    
                    <div className="text-xs text-gray-500 mb-2">
                      — {reply.song} by {reply.artist}
                    </div>

                    {/* Audio Player */}
                    {reply.audioUrl && (
                      <div className="mt-3">
                        <audio 
                          controls 
                          className="w-full h-10"
                          preload="none"
                        >
                          <source src={reply.audioUrl} type="audio/mpeg" />
                          Your browser does not support the audio element.
                        </audio>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ))}

            {/* Loading State */}
            {isLoading && (
              <div className="flex justify-start">
                <div className="bg-white border border-gray-200 px-4 py-3 rounded-2xl rounded-bl-md shadow-sm">
                  <div className="flex items-center gap-2">
                    <span className="text-2xl">🤖</span>
                    <div className="flex space-x-1">
                      <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></div>
                      <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{animationDelay: '0.1s'}}></div>
                      <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{animationDelay: '0.2s'}}></div>
                    </div>
                    <span className="text-gray-500 text-sm">Thinking of a lyric...</span>
                  </div>
                </div>
              </div>
            )}

            {/* Error Message */}
            {error && (
              <div className="flex justify-start">
                <div className="bg-red-50 border border-red-200 px-4 py-3 rounded-2xl rounded-bl-md max-w-xs lg:max-w-md">
                  <div className="flex items-center gap-2">
                    <span className="text-2xl">⚠️</span>
                    <span className="text-red-700 text-sm">{error}</span>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Input Form */}
          <div className="p-6 bg-white border-t border-gray-100">
            <form onSubmit={handleSubmit} className="flex gap-3">
              <input
                data-cy="input-message"
                type="text"
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Type your message here..."
                disabled={isLoading}
                className="flex-1 px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent disabled:bg-gray-100 disabled:cursor-not-allowed"
              />
              <button
                data-cy="btn-send"
                type="submit"
                disabled={isLoading || !message.trim()}
                className="px-6 py-3 bg-blue-500 text-white font-medium rounded-xl hover:bg-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors"
              >
                {isLoading ? 'Sending...' : 'Send'}
              </button>
            </form>
          </div>
        </main>

        {/* Footer */}
        <footer className="text-center mt-8 text-gray-500 text-sm">
          <p>Powered by sentiment analysis and a love for music 🎶</p>
        </footer>
      </div>
    </div>
  )
}

export default App
