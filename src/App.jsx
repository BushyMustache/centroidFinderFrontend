import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';

import VideoChooser from './pages/VideoChooser.jsx';
import VideoPreview from './pages/VideoPreview.jsx';

import './App.css';

function App() {

    return (
        <BrowserRouter>
            <Routes>
                <Route path="/" element={<Navigate to="/videos" replace />} />
                <Route path="/videos" element={<VideoChooser />} />
                <Route path="/preview/:filename" element={<VideoPreview />} />
            </Routes>
        </BrowserRouter>
    );
}

export default App;
