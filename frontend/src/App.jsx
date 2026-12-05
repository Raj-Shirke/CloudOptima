import { BrowserRouter, Routes, Route } from "react-router-dom";

import Automation from "./pages/Automation";

import Layout from "./components/Layout";

import Dashboard from "./pages/Dashboard";
import Resources from "./pages/Resources";
import Costs from "./pages/Costs";
import Analytics from "./pages/Analytics";
import Recommendations from "./pages/Recommendations";
import Database from "./pages/Database";
import Forecasting from "./pages/Forecasting";
import Settings from "./pages/Settings";

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Layout />}>
          <Route index element={<Dashboard />} />

          <Route path="automation" element={<Automation />} />

          <Route path="resources" element={<Resources />} />

          <Route path="costs" element={<Costs />} />

          <Route path="analytics" element={<Analytics />} />

          <Route path="recommendations" element={<Recommendations />} />

          <Route path="database" element={<Database />} />

          <Route path="forecasting" element={<Forecasting />} />

          <Route path="settings" element={<Settings />} />

          <Route path="*" element={<h1>Page not found</h1>} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
