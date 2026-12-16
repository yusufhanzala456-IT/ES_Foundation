import React from 'react';
import { BrowserRouter, Routes, Route, Navigate, Link } from 'react-router-dom';
import ScienceCanvasBackground from './components/ScienceCanvasBackground';
import LiveClassroomPanel from './components/LiveClassroomPanel';
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import Batches from './pages/Batches';

class PanelErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { error: null };
  }

  static getDerivedStateFromError(error) {
    return { error };
  }

  render() {
    if (this.state.error) {
      return (
        <div className="p-6 text-sm text-red-700 bg-red-50 rounded-xl">
          <strong>Live Classroom Render Error:</strong>{' '}
          {this.state.error?.message || String(this.state.error)}
        </div>
      );
    }
    return this.props.children;
  }
}

function LiveClassPage() {
  return (
    <div className="min-h-screen p-4 md:p-6">
      <div className="max-w-7xl mx-auto mb-3 flex items-center justify-between">
        <Link
          to="/batches"
          className="px-3.5 py-1.5 rounded-xl bg-[#0B1221] text-slate-200 text-xs font-bold border border-sky-400/25 hover:border-sky-400/50 transition"
        >
          ← Back to Batches
        </Link>
      </div>
      <div className="max-w-7xl mx-auto rounded-2xl">
        <PanelErrorBoundary>
          <LiveClassroomPanel />
        </PanelErrorBoundary>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <div className="relative min-h-screen w-full text-white overflow-x-hidden">
        <ScienceCanvasBackground />

        <div className="relative z-10">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/batches" element={<Batches />} />
            <Route path="/live-class" element={<LiveClassPage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </div>
      </div>
    </BrowserRouter>
  );
}