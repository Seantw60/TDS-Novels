import '../styles/Reader.css';
import React, { useState, useEffect, useRef } from 'react';

// Define the SpeechSynthesisUtterance outside the component to persist its state
let currentUtterance = null;
const wordSeparators = /([^\s.,;!?"'-]+|[.,;!?"'-]+)/g; // Regex to split and preserve punctuation

export default function Reader({ book, chapterIndex, onPrev, onNext, onBack }) {
    const [isReading, setIsReading] = useState(false);
    // New state to track the index of the word currently being spoken
    const [currentWordIndex, setCurrentWordIndex] = useState(-1); 
    
    // Ref to hold the DOM elements for all the words
    const wordRefs = useRef([]); 

    if (!book) return <div>No book selected.</div>

    const raw = book.chapters[chapterIndex]
    const title = raw && typeof raw === 'object' && raw.title ? raw.title : `Chapter ${chapterIndex + 1}`
    const content = raw && typeof raw === 'object' ? raw.content : raw

    // 1. Split content into an array of words/tokens
    const contentWords = content.match(wordSeparators) || [];
    
    // Function to stop and reset the TTS engine
    const stopReading = () => {
        if (speechSynthesis.speaking) {
            speechSynthesis.cancel();
        }
        setIsReading(false);
        setCurrentWordIndex(-1); // Reset highlight
    };

    // Function to start reading the chapter content
    const startReading = (text) => {
        if (!text || !speechSynthesis) return;

        stopReading(); // Stop any existing speech

        // Note: The content spoken should be the full string, 
        // even though we display it word-by-word for highlighting.
        currentUtterance = new SpeechSynthesisUtterance(text);
        
        // --- KEY FEATURE: Word Boundary Listener ---
        currentUtterance.onboundary = (event) => {
            if (event.name === 'word') {
                // Find the index of the word being spoken based on its character position
                const charIndex = event.charIndex;
                let currentWordStart = 0;
                let wordIndex = -1;

                // Simple check to find which word in our token array corresponds to the boundary
                for (let i = 0; i < contentWords.length; i++) {
                    const wordLength = contentWords[i].length;
                    
                    if (charIndex >= currentWordStart && charIndex < currentWordStart + wordLength) {
                        wordIndex = i;
                        break;
                    }
                    currentWordStart += wordLength;
                }
                
                setCurrentWordIndex(wordIndex);
            }
        };
        // ------------------------------------------

        currentUtterance.onend = () => {
            setIsReading(false);
            setCurrentWordIndex(-1); // Reset highlight
        };
        
        currentUtterance.onerror = (event) => {
            console.error('Speech synthesis error:', event);
            setIsReading(false);
            setCurrentWordIndex(-1);
        };

        speechSynthesis.speak(currentUtterance);
        setIsReading(true);
    };

    // Handler for the main TTS button (Simplified for brevity)
    const handleToggleRead = () => {
        if (isReading) {
            speechSynthesis.pause();
            setIsReading(false);
        } else {
            if (speechSynthesis.paused) {
                speechSynthesis.resume();
                setIsReading(true);
            } else {
                // Read the whole chapter content only
                startReading(content); 
            }
        }
    };
    
    // --- KEY FEATURE: Auto-Scrolling using useEffect ---
    useEffect(() => {
        if (currentWordIndex >= 0) {
            const currentWordElement = wordRefs.current[currentWordIndex];
            if (currentWordElement) {
                currentWordElement.scrollIntoView({
                    behavior: 'smooth',
                    block: 'center', // Centers the word in the view
                });
            }
        }
    }, [currentWordIndex]); 

    // Stop reading whenever the chapter content changes or component unmounts
    useEffect(() => {
        stopReading();
        // Clear all refs when content changes
        wordRefs.current = [];
        return () => {
            stopReading();
        };
    }, [content]); 

    // --- Render ---
    return (
        <div className="reader">
            {/* ... Back Button and Title ... */}
            <button className="back-button" onClick={onBack}>&larr; Back to Details</button>
            <h2>{book.title} — {title}</h2>
            
            <div className="tts-controls">
                <button 
                    onClick={handleToggleRead}
                    className={`tts-button ${isReading ? 'pause' : 'play'}`}
                    disabled={!content}
                >
                    {isReading ? '⏸️ Pause Reading' : '▶️ Start Reading'}
                </button>
                <button 
                    onClick={stopReading} 
                    className="tts-button stop"
                    disabled={!speechSynthesis.speaking && !speechSynthesis.paused}
                >
                    ⏹️ Stop
                </button>
            </div>

            <div className="content">
                {/* 2. Render each word wrapped in a <span> */}
                <pre>
                    {content}
                </pre>
            </div>

            <div className="nav">
                <button onClick={onPrev} disabled={chapterIndex === 0}>Previous</button>
                <button onClick={onNext} disabled={chapterIndex >= book.chapters.length - 1}>Next</button>
            </div>
        </div>
    )
}