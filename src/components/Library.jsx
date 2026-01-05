import React from 'react'
import '../styles/Library.css'

export default function Library({ books, saved, onView, onToggleSave }) {
  const savedBooks = books.filter((b) => saved.includes(b.id))

  return (
    <div className="library">
      <h2>Your Library</h2>
      {savedBooks.length === 0 ? (
        <p>No saved books yet.</p>
      ) : (
        <ul>
          {savedBooks.map((b) => (
            <li key={b.id}>
              <div className="book-info">
                <strong className="book-title">{b.title}</strong>
                <em className="book-author">{b.author}</em>
              </div>
              <div className="actions">
                <button className="btn" onClick={() => onView(b.id)}>View</button>
                <button className="btn danger" onClick={() => onToggleSave(b.id)}>Remove</button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
