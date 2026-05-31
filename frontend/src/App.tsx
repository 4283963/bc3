import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import { Navigation } from "@/components/Navigation";
import Home from "@/pages/Home";
import Devices from "@/pages/Devices";
import Settings from "@/pages/Settings";

export default function App() {
  return (
    <Router>
      <div className="min-h-screen">
        <div className="p-6 pb-0">
          <div className="max-w-7xl mx-auto">
            <Navigation />
          </div>
        </div>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/devices" element={<Devices />} />
          <Route path="/settings" element={<Settings />} />
        </Routes>
      </div>
    </Router>
  );
}
