describe('Lyric Replier Smoke Test', () => {
  beforeEach(() => {
    // Wait for backend to be ready before starting tests
    cy.waitForBackend()
    cy.visit('/')
  })

  it('should display the main interface', () => {
    // Check that the main elements are visible
    cy.get('h1').should('contain', '🎵 Lyric Replier')
    cy.get('[data-cy="input-message"]').should('be.visible')
    cy.get('[data-cy="btn-send"]').should('be.visible')
    cy.get('[data-cy="chat-area"]').should('be.visible')
    cy.get('[data-cy="input-search"]').should('be.visible')
  })

  it('should send message and receive lyric response', () => {
    // Clear any existing chat
    cy.clearChat()
    
    // Type "I love you" in the message input
    cy.get('[data-cy="input-message"]').type('I love you')
    
    // Click the send button
    cy.get('[data-cy="btn-send"]').click()
    
    // Wait for the response to appear
    cy.get('[data-cy="chat-area"]').should('contain', 'I love you')
    
    // Check that a bot reply appears
    cy.get('[data-cy="chat-area"]').should('contain', '🤖')
    
    // Assert that the sentiment is either "love" or "positive"
    cy.get('[data-cy="chat-area"]').should('contain.text', '(love)')
    
    // Assert that a lyric appears (not just the user message)
    cy.get('[data-cy="chat-area"]').should('contain', '"')
    
    // Check that song and artist information is displayed
    cy.get('[data-cy="chat-area"]').should('contain', 'by')
  })

  it('should handle search functionality', () => {
    // Type in search input
    cy.get('[data-cy="input-search"]').type('love')
    
    // Wait for search results to appear
    cy.get('[data-cy="search-results"]').should('be.visible')
    
    // Check that search results contain romantic lyrics
    cy.get('[data-cy="search-results"]').should('contain', 'romantic')
    
    // Click on first search result
    cy.get('[data-cy="search-results"]').first().click()
    
    // Verify the selected lyric appears in chat
    cy.get('[data-cy="chat-area"]').should('contain', '[Search result: "love"]')
  })

  it('should display proper error handling', () => {
    // Try to send empty message
    cy.get('[data-cy="btn-send"]').click()
    
    // Should not add anything to chat (button should be disabled)
    cy.get('[data-cy="chat-area"]').should('not.contain', '🤖')
  })

  it('should show loading state during API calls', () => {
    // Type a message
    cy.get('[data-cy="input-message"]').type('I am feeling happy')
    
    // Click send
    cy.get('[data-cy="btn-send"]').click()
    
    // Should show loading state briefly
    cy.get('[data-cy="chat-area"]').should('contain', 'Thinking of a lyric')
    
    // Wait for response
    cy.get('[data-cy="chat-area"]').should('contain', '🤖')
  })
})
