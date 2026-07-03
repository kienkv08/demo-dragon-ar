import React from 'react';
import logo from './logo.svg';
import './App.css';
import ARScanner from './ARScanner';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import ArVideo from "./ArVideo";

function App() {
  return (
    <BrowserRouter>
      <div className="min-h-screen bg-cream flex flex-col">
        <main className="flex-1">
          <Routes>
            <Route path="/" element={<ARScanner onClose={() => {}} />} />
            <Route path="/ar-video/:id" element={<ArVideo />} />
          </Routes>
        </main>
      </div>
    </BrowserRouter>
  );
}

export default App;
