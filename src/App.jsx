import React, { useEffect, useState } from 'react'
import booksData from './data/books'
import BookList from './components/BookList'
import BookDetails from './components/BookDetails'
import Reader from './components/Reader'
import Library from './components/Library'
import Admin from './components/Admin'
import './App.css'

const STORAGE_KEY = 'tds-library'

export default function App() {
  const [view, setView] = useState('list') // list | details | reader | library
  const [selectedBookId, setSelectedBookId] = useState(null)
  const [chapterIndex, setChapterIndex] = useState(0)
  const [saved, setSaved] = useState(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY)
      return raw ? JSON.parse(raw) : []
    } catch (e) {
      return []
    }
  })

  // books state: initialized from localStorage (if present) or seeded data
  const [books, setBooks] = useState(() => {
    try {
      const raw = localStorage.getItem('tds-books')
      return raw ? JSON.parse(raw) : booksData
    } catch (e) {
      return booksData
    }
  })

  const [isAdmin, setIsAdmin] = useState(false)

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(saved))
    } catch (e) {
      // ignore
    }
  }, [saved])

  useEffect(() => {
    try {
      localStorage.setItem('tds-books', JSON.stringify(books))
    } catch (e) {
      // ignore
    }
  }, [books])

  // On mount try to fetch a public/tds-books.json file and, if present, use it
  useEffect(() => {
    let cancelled = false
    async function loadPublicFile() {
      try {
        const resp = await fetch('/tds-books.json', { cache: 'no-store' })
        if (!resp.ok) return
        const data = await resp.json()
        // support two formats: legacy array or signed object {tds_export:true, books:[]}
        const booksFromFile = Array.isArray(data) ? data : (data && Array.isArray(data.books) ? data.books : null)
        if (booksFromFile && !cancelled) {
          setBooks(booksFromFile)
          // also persist to localStorage
          try {
            localStorage.setItem('tds-books', JSON.stringify(booksFromFile))
          } catch (e) {
            // ignore
          }
        }
      } catch (e) {
        // ignore fetch errors
      }
    }
    loadPublicFile()
    return () => { cancelled = true }
  }, [])

  const selectedBook = books.find((b) => b.id === selectedBookId)

  function handleCreateBook(book) {
    setBooks((prev) => [...prev, book])
    setSelectedBookId(book.id)
    setView('details')
  }

  function handleDeleteBook(bookId) {
    if (!confirm || confirm('Remove this book?')) {
      setBooks((prev) => prev.filter((b) => b.id !== bookId))
      if (selectedBookId === bookId) {
        setSelectedBookId(null)
        setView('list')
      }
    }
  }

  function handleUpdateBook(updated) {
    setBooks((prev) => prev.map((b) => (b.id === updated.id ? { ...b, title: updated.title, author: updated.author, synopsis: updated.synopsis, chapters: updated.chapters } : b)))
    if (selectedBookId === updated.id) {
      // keep viewing the updated book
      setSelectedBookId(updated.id)
      setView('details')
    }
  }

  function handleImportBooks(newBooks) {
    if (!Array.isArray(newBooks)) return
    setBooks(newBooks)
    setSelectedBookId(null)
    setView('list')
  }

  function handleView(bookId) {
    setSelectedBookId(bookId)
    setView('details')
  }

  function handleRead(bookId, startIndex = 0) {
    setSelectedBookId(bookId)
    setChapterIndex(startIndex)
    setView('reader')
  }

  function handleToggleSave(bookId) {
    setSaved((prev) => {
      if (prev.includes(bookId)) return prev.filter((id) => id !== bookId)
      return [...prev, bookId]
    })
  }

  function handlePrev() {
    setChapterIndex((i) => Math.max(0, i - 1))
  }

  function handleNext() {
    setChapterIndex((i) => i + 1)
  }

  const demonicTitle = 'The Demonical System: When Lightning Strikes'
  const rootClass = `app-root ${selectedBook && selectedBook.title === demonicTitle ? 'demonic-theme' : ''}`

  return (
    <div className={rootClass}>
      <header className="app-header">
        <h1>Novel Website (TDS)</h1>
        <nav>
          <button onClick={() => setView('list')} className="nav-btn">Stories</button>
          <button onClick={() => setView('library')} className="nav-btn">Library ({saved.length})</button>
          <button onClick={() => setView(isAdmin ? 'list' : 'admin')} className="nav-btn">{isAdmin ? 'Exit Admin' : 'Admin'}</button>
          <button onClick={() => setIsAdmin((v) => !v)} className="nav-btn">{isAdmin ? 'Disable Admin' : 'Enable Admin'}</button>
        </nav>
      </header>

      <main className="app-main">
        <section className="content-area">
          {view === 'list' && (
            <div className="list-books">
              <BookList books={books} onView={handleView} onToggleSave={handleToggleSave} saved={saved} />
            </div>
          )}

          {view === 'details' && (
            <div className="book-details">
              <BookDetails
                book={selectedBook}
                onRead={handleRead}
                onBack={() => setView('list')}
                onToggleSave={handleToggleSave}
                saved={saved}
              />
            </div>
          )}

          {view === 'reader' && (
            <div className="reader">
              <Reader
                book={selectedBook}
                chapterIndex={chapterIndex}
                onPrev={() => {
                  handlePrev()
                }}
                onNext={() => {
                  handleNext()
                }}
                onBack={() => setView('details')}
              />
            </div>
          )}
        </section>

        <aside className="side-area">
          {view === 'library' && (
            <div className="library">
              <Library books={books} saved={saved} onView={handleView} onToggleSave={handleToggleSave} />
            </div>
          )}

          {view === 'admin' && isAdmin && (
            <div className="admin-form">
              <Admin books={books} onCreateBook={handleCreateBook} onDeleteBook={handleDeleteBook} onUpdateBook={handleUpdateBook} onImportBooks={handleImportBooks} onBack={() => setView('list')} />
            </div>
          )}

          {view === 'admin' && !isAdmin && (
            <div className="admin-disabled">
              <p>Admin access is disabled. Toggle "Enable Admin" to access writer tools.</p>
            </div>
          )}

          {view !== 'library' && view !== 'admin' && (
            <div className="side-overview">
              <h3>Quick Library</h3>
              <p className="read-the-docs">Saved books: {saved.length}</p>
              <div className="quick-library-actions">
                <button className="btn secondary" onClick={() => setView('library')}>Open Library</button>
              </div>
            </div>
          )}
        </aside>
      </main>
    </div>
  )
}

