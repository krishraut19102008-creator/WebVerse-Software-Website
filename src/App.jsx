import { BrowserRouter, Routes, Route, Link } from 'react-router-dom';
import IncidentModule from './features/incidents/IncidentModule';
import ResourceModule from './features/resources/ResourceModule';
import ShelterModule from './features/shelters/ShelterModule';
import CitizenModule from './features/citizen/CitizenModule';

export default function App() {
  return (
    <BrowserRouter>
      <nav className="flex gap-4 p-3 border-b">
        <Link to="/report">Report</Link>
        <Link to="/admin">Admin</Link>
        <Link to="/resources">Resources</Link>
        <Link to="/shelters">Shelters</Link>
      </nav>
      <Routes>
        <Route path="/report" element={<CitizenModule />} />
        <Route path="/admin" element={<IncidentModule />} />
        <Route path="/resources" element={<ResourceModule />} />
        <Route path="/shelters" element={<ShelterModule />} />
      </Routes>
    </BrowserRouter>
  );
}