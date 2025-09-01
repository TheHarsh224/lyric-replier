// ***********************************************
// This example commands.js shows you how to
// create various custom commands and overwrite
// existing commands.
//
// For more comprehensive examples of custom
// commands please read more here:
// https://on.cypress.io/custom-commands
// ***********************************************

// Custom command to wait for backend to be ready
Cypress.Commands.add('waitForBackend', () => {
  cy.request({
    method: 'GET',
    url: 'http://localhost:5000/health',
    failOnStatusCode: false,
  }).then((response) => {
    if (response.status !== 200) {
      cy.wait(1000)
      cy.waitForBackend()
    }
  })
})

// Custom command to clear chat history
Cypress.Commands.add('clearChat', () => {
  cy.get('[data-cy="chat-area"]').then(($chat) => {
    if ($chat.find('.mb-6').length > 0) {
      cy.reload()
    }
  })
})
