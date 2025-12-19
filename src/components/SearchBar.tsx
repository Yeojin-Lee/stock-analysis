import React, { useState, useRef, useEffect } from 'react';
import { GLOBAL_TICKERS } from '../constants/tickers';

interface SearchBarProps {
    onSearch: (ticker: string) => void;
}

const SearchBar: React.FC<SearchBarProps> = ({ onSearch }) => {
    const [input, setInput] = useState('');
    const [suggestions, setSuggestions] = useState<typeof GLOBAL_TICKERS>([]);
    const [selectedIndex, setSelectedIndex] = useState(-1);
    const [showSuggestions, setShowSuggestions] = useState(false);
    const wrapperRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        // Close dropdown when clicking outside
        const handleClickOutside = (event: MouseEvent) => {
            if (wrapperRef.current && !wrapperRef.current.contains(event.target as Node)) {
                setShowSuggestions(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const value = e.target.value;
        setInput(value);

        if (value.trim()) {
            const filtered = GLOBAL_TICKERS.filter(ticker =>
                ticker.name.toLowerCase().includes(value.toLowerCase()) || // Match name (case-insensitive)
                ticker.code.toLowerCase().includes(value.toLowerCase()) // Match code
            );
            setSuggestions(filtered);
            setShowSuggestions(true);
            setSelectedIndex(-1);
        } else {
            setSuggestions([]);
            setShowSuggestions(false);
        }
    };

    const handleKeyDown = (e: React.KeyboardEvent) => {
        if (e.key === 'ArrowDown') {
            e.preventDefault();
            setSelectedIndex(prev => (prev < suggestions.length - 1 ? prev + 1 : prev));
        } else if (e.key === 'ArrowUp') {
            e.preventDefault();
            setSelectedIndex(prev => (prev > 0 ? prev - 1 : prev));
        } else if (e.key === 'Enter') {
            e.preventDefault();
            if (selectedIndex >= 0 && suggestions[selectedIndex]) {
                handleSelect(suggestions[selectedIndex]);
            } else if (input.trim()) {
                // If standard input (e.g. US stock like TSLA), just submit
                onSearch(input.toUpperCase());
                setShowSuggestions(false);
            }
        } else if (e.key === 'Escape') {
            setShowSuggestions(false);
        }
    };

    const handleSelect = (ticker: { name: string, code: string }) => {
        setInput(ticker.name); // Show name in input
        onSearch(ticker.code); // Submit code
        setShowSuggestions(false);
        setSelectedIndex(-1);
    };

    return (
        <div ref={wrapperRef} className="relative max-w-md w-full">
            <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <svg className="h-5 w-5 text-gray-400" viewBox="0 0 20 20" fill="currentColor">
                        <path fillRule="evenodd" d="M8 4a4 4 0 100 8 4 4 0 000-8zM2 8a6 6 0 1110.89 3.476l4.817 4.817a1 1 0 01-1.414 1.414l-4.816-4.816A6 6 0 012 8z" clipRule="evenodd" />
                    </svg>
                </div>
                <input
                    type="text"
                    className="block w-full pl-10 pr-3 py-2 border border-gray-700 rounded-lg leading-5 bg-gray-700 text-gray-300 placeholder-gray-400 focus:outline-none focus:bg-gray-600 focus:text-white transition-colors duration-200 sm:text-sm"
                    placeholder="종목명 또는 코드 검색 (예: 삼성, TSLA)"
                    value={input}
                    onChange={handleInputChange}
                    onKeyDown={handleKeyDown}
                    onFocus={() => { if (input.trim()) setShowSuggestions(true); }}
                    autoComplete="off"
                />
            </div>

            {showSuggestions && suggestions.length > 0 && (
                <ul className="absolute z-10 w-full mt-1 bg-gray-800 border border-gray-700 rounded-md shadow-lg max-h-60 overflow-auto">
                    {suggestions.map((ticker, index) => (
                        <li
                            key={ticker.code}
                            className={`px-4 py-2 cursor-pointer flex justify-between items-center ${index === selectedIndex ? 'bg-gray-700 text-white' : 'text-gray-300 hover:bg-gray-700 hover:text-white'
                                }`}
                            onClick={() => handleSelect(ticker)}
                        >
                            <span className="font-medium">{ticker.name}</span>
                            <span className="text-xs text-gray-500">{ticker.code}</span>
                        </li>
                    ))}
                </ul>
            )}
        </div>
    );
};

export default SearchBar;
