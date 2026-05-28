
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Home from "./Home";
import Exam from "./Exam";
import "./index.css";

export default function App() {
  return (
    <BrowserRouter>
      <div className="app">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/exam" element={<Exam />} />
        </Routes>
      </div>
    </BrowserRouter>
  );
}
