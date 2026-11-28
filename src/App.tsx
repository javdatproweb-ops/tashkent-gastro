import { useState } from 'react';
import { Route, Routes } from 'react-router-dom';
import { GastroProvider, useGastro } from './context/GastroContext';
import { Header } from './components/layout/Header';
import { ApiKeyModal } from './components/layout/ApiKeyModal';
import { AiConciergeDrawer } from './components/ai/AiConciergeDrawer';
import { PlaceAiAssistant } from './components/ai/PlaceAiAssistant';
import { HomePage } from './pages/HomePage';
import { FavoritesPage } from './pages/FavoritesPage';
import { PlaceDetailPage } from './pages/PlaceDetailPage';
import {
  askGeminiGastro,
  buildCatalogSummaryForAi,
} from './services/geminiService';

function AppShell() {
  const { places, setFilters } = useGastro();
  const [aiSearching, setAiSearching] = useState(false);
  const [aiBannerMessage, setAiBannerMessage] = useState<string | null>(null);

  const handleAiSearchSubmit = async (query: string) => {
    setAiSearching(true);
    try {
      const res = await askGeminiGastro({
        mode: 'search',
        query,
        catalogSummary: buildCatalogSummaryForAi(places),
      });

      if (res.suggestedFilters) {
        setFilters((prev) => ({
          ...prev,
          query: '',
          district: res.suggestedFilters?.district ?? 'all',
          cuisine: res.suggestedFilters?.cuisine ?? 'all',
          priceBracket: res.suggestedFilters?.priceBracket ?? 'all',
          features: res.suggestedFilters?.features ?? [],
        }));
      }

      setAiBannerMessage(res.reply);
    } catch {
      setAiBannerMessage(
        'Не удалось выполнить ИИ-поиск — попробуйте обычный поиск или откройте панель ИИ-консьержа.',
      );
    } finally {
      setAiSearching(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col">
      <Header
        onAiSearchSubmit={handleAiSearchSubmit}
        aiSearching={aiSearching}
      />

      <Routes>
        <Route
          path="/"
          element={
            <HomePage
              aiBannerMessage={aiBannerMessage}
              onClearAiBanner={() => setAiBannerMessage(null)}
            />
          }
        />
        <Route path="/favorites" element={<FavoritesPage />} />
        <Route
          path="/place/:slug"
          element={
            <PlaceDetailPage
              renderPlaceAiAssistant={(place, onHighlightDishes) => (
                <PlaceAiAssistant
                  place={place}
                  onHighlightDishes={onHighlightDishes}
                />
              )}
            />
          }
        />
      </Routes>

      <AiConciergeDrawer />
      <ApiKeyModal />
    </div>
  );
}

export default function App() {
  return (
    <GastroProvider>
      <AppShell />
    </GastroProvider>
  );
}
