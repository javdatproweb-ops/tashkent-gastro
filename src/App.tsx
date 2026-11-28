import { Route, Routes } from 'react-router-dom';
import { GastroProvider } from './context/GastroContext';
import { Header } from './components/layout/Header';
import { HomePage } from './pages/HomePage';
import { FavoritesPage } from './pages/FavoritesPage';
import { PlaceDetailPage } from './pages/PlaceDetailPage';

export default function App() {
  return (
    <GastroProvider>
      <div className="min-h-screen flex flex-col">
        <Header />
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/favorites" element={<FavoritesPage />} />
          <Route path="/place/:slug" element={<PlaceDetailPage />} />
        </Routes>
      </div>
    </GastroProvider>
  );
}
