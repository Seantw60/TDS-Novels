import React from 'react'
import '../styles/BookDetails.css'

export default function BookDetails({ book, onRead, onBack, onToggleSave, saved }) {
  if (!book) return <div>No book selected.</div>

  return (
    <div className="book-details">
      <button className="back-button" onClick={onBack}>&larr; Back</button>
      <h2 className="title">{book.title}</h2>
      <p className="author"><em>by {book.author}</em></p>
      <p className="synopsis">{book.synopsis}</p>

      <h3>Chapters</h3>
      <ol>
        {book.chapters.map((c, i) => (
          <li key={i}>{typeof c === 'object' && c.title ? c.title : `Chapter ${i + 1}`}</li>
        ))}
      </ol>

      <div className="actions">
        <button className="btn" onClick={() => onRead(book.id, 0)}>Read First Chapter</button>
        <button className="btn secondary" onClick={() => onToggleSave(book.id)}>
          {saved.includes(book.id) ? 'Remove from Library' : 'Save to Library'}
        </button>
      </div>
    </div>
  )
}
