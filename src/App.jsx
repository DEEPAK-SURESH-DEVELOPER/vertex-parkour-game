import { BrowserRouter, Link, Route, Routes } from "react-router-dom";
import Home from "./pages/Home.jsx";
import World from "./game/Scene/World.jsx";
import "./App.css";

function Placeholder({ title }) {
  return (
    <main className="placeholder">
      <Link to="/">← Back</Link>
      <p className="eyebrow">VERTEX RUSH / PHASE 01</p>
      <h1>{title}</h1>
      <p>This screen is part of the next development phase.</p>
    </main>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/lobby" element={<Placeholder title="Private lobby" />} />
        <Route path="/game" element={<World mode="gameplay" />} />
        <Route path="/results" element={<Placeholder title="Race results" />} />
        <Route path="*" element={<Home />} />
      </Routes>
    </BrowserRouter>
  );
}
