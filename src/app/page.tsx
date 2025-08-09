
"use client";

import { useState, useRef } from "react";

const ClockIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
  </svg>
);

const CursorClickIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 15l-2 5L9 9l11 4-5 2zm0 0l5 5M7.188 8.812a9.025 9.025 0 011.414-1.414l.707.707a1 1 0 001.414-1.414l-.707-.707a9.025 9.025 0 01-1.414 1.414l-.707-.707a1 1 0 00-1.414 1.414l.707.707z" />
    </svg>
);

const LinkIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1" />
    </svg>
);

export default function Home() {
  const [url, setUrl] = useState("");
  const [expiryType, setExpiryType] = useState("days");
  const [expiryValue, setExpiryValue] = useState<number>(7);
  const [shortLink, setShortLink] = useState("");
  const generateSectionRef = useRef<HTMLDivElement>(null);

  const handleGenerate = async () => {
    const res = await fetch("/api/create", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        original_url: url,
        expiry_type: expiryType,
        expiry_value: expiryValue,
      }),
    });
    const data = await res.json();
    setShortLink(data.short_code);
  };

  const handleExpiryValueChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    if (value === '') {
      setExpiryValue(0);
    } else {
      const numValue = parseInt(value, 10);
      setExpiryValue(isNaN(numValue) ? 0 : numValue);
    }
  };

  const scrollToGenerate = () => {
    generateSectionRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <div className="bg-black text-white min-h-screen font-sans">
      <nav className="flex items-center justify-between p-6 max-w-7xl mx-auto">
        <h1 className="text-2xl font-bold">GoneSoon</h1>
        <button onClick={scrollToGenerate} className="bg-green-500 text-black font-bold py-2 px-4 rounded-full">Sign Up</button>
      </nav>

      <main className="max-w-7xl mx-auto">
        <section className="text-center py-20">
          <h2 className="text-5xl font-bold">Create temporary, expiring links.</h2>
          <p className="text-lg text-gray-400 mt-4">Paste a URL, choose an expiry rule, and get a short link that disappears.</p>
          <div ref={generateSectionRef} className="mt-8 max-w-2xl mx-auto bg-gray-900 p-6 rounded-lg">
            <div className="flex flex-col gap-4">
              <input
                type="text"
                placeholder="Enter your long URL"
                className="bg-gray-800 border border-gray-700 rounded-md p-3 text-white w-full"
                value={url}
                onChange={(e) => setUrl(e.target.value)}
              />
              <div className="flex gap-4">
                <select
                  className="bg-gray-800 border border-gray-700 rounded-md p-3 text-white w-full"
                  value={expiryType}
                  onChange={(e) => setExpiryType(e.target.value)}
                >
                  <option value="days">Expire after days</option>
                  <option value="clicks">Expire after clicks</option>
                </select>
                <input
                  type="number"
                  className="bg-gray-800 border border-gray-700 rounded-md p-3 text-white w-32"
                  value={expiryValue}
                  onChange={handleExpiryValueChange}
                />
              </div>
              <button
                className="bg-green-500 text-black font-bold py-3 px-6 rounded-full w-full"
                onClick={handleGenerate}
              >
                Generate Expiry Link
              </button>
            </div>
            {shortLink && (
              <div className="mt-4 text-left">
                <p className="text-gray-400">Your short link:</p>
                <a
                  href={`/${shortLink}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-green-400 break-all"
                >
                  {typeof window !== 'undefined' && window.location.origin}/{shortLink}
                </a>
              </div>
            )}
          </div>
        </section>

        <section className="py-20">
          <h3 className="text-3xl font-bold text-center">Why use GoneSoon?</h3>
          <div className="grid md:grid-cols-3 gap-8 mt-12 text-center">
            <div className="bg-gray-900 p-8 rounded-lg">
                <div className="flex justify-center text-green-400 mb-4">
                    <ClockIcon />
                </div>
              <h4 className="text-xl font-bold">Time-based Expiry</h4>
              <p className="text-gray-400 mt-2">Set a link to expire after a certain number of days. Perfect for temporary promotions.</p>
            </div>
            <div className="bg-gray-900 p-8 rounded-lg">
                <div className="flex justify-center text-green-400 mb-4">
                    <CursorClickIcon />
                </div>
              <h4 className="text-xl font-bold">Click-based Expiry</h4>
              <p className="text-gray-400 mt-2">Set a link to expire after a certain number of clicks. Ideal for sharing with a limited audience.</p>
            </div>
            <div className="bg-gray-900 p-8 rounded-lg">
                <div className="flex justify-center text-green-400 mb-4">
                    <LinkIcon />
                </div>
              <h4 className="text-xl font-bold">Simple & Fast</h4>
              <p className="text-gray-400 mt-2">No registration required. Just paste your link, set the rules, and go.</p>
            </div>
          </div>
        </section>

        <section className="py-20 text-center">
            <h3 className="text-3xl font-bold">Ready to get started?</h3>
            <p className="text-lg text-gray-400 mt-4">Create your first expiring link in seconds.</p>
            <button onClick={scrollToGenerate} className="bg-green-500 text-black font-bold py-3 px-6 rounded-full mt-8">Get Started Now</button>
        </section>
      </main>

      <footer className="text-center py-10 border-t border-gray-800 mt-20">
        <p className="text-gray-500">&copy; 2025 GoneSoon. All rights reserved.</p>
      </footer>
    </div>
  );
}
