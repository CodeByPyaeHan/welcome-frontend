import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Sidebar from './components/Sidebar';
import EventPage from './components/EventPage';
import TitlePage from './components/TitlePage';
import CandidatesPage from './components/CandidatesPage';
import UsersPage from './components/UsersPage';
import GuestsPage from './components/GuestsPage';
import ResultsPage from './components/ResultsPage';
import { Toaster } from './components/ui/sonner';

export default function App() {
  return (
    <BrowserRouter>
      <div className="flex h-screen bg-background overflow-hidden">
        <Sidebar />
        <main className="flex-1 overflow-y-auto">
          <Routes>
            <Route path="/" element={<EventPage />} />
            <Route path="/title" element={<TitlePage />} />
            <Route path="/candidates" element={<CandidatesPage />} />
            <Route path="/users" element={<UsersPage />} />
            <Route path="/guests" element={<GuestsPage />} />
            <Route path="/result" element={<ResultsPage />} />
          </Routes>
        </main>
        <Toaster />
      </div>
    </BrowserRouter>
  );
}
