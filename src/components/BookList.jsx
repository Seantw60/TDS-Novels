import React from 'react'
import '../styles/BookList.css'

export default function BookList({ books, onView, onToggleSave, saved }) {
  return (
    <div className="list-books">
      <h2>Available Stories</h2>
      <ul>
        {books.map((b) => (
          <li key={b.id}>
            <div className="book-info">
              <strong className="book-title">{b.title}</strong>
              <em className="book-author">{b.author}</em>
            </div>
            <div className="actions">
              <button className="btn" onClick={() => onView(b.id)}>View</button>
              <button className="btn secondary" onClick={() => onToggleSave(b.id)}>
                {saved.includes(b.id) ? 'Remove from Library' : 'Save to Library'}
              </button>
            </div>
          </li>
        ))}
      </ul>
    </div>
  )
}
