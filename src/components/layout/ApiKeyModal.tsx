import { useState, type FormEvent } from 'react';
import { CheckCircle2, ExternalLink, KeyRound, Sparkles, X } from 'lucide-react';
import { useGastro } from '../../context/GastroContext';
import { askGeminiGastro } from '../../services/geminiService';

export function ApiKeyModal() {
  const { isApiKeyModalOpen, setApiKeyModalOpen, geminiApiKey, saveGeminiKey } =
    useGastro();

  const [inputKey, setInputKey] = useState(geminiApiKey);
  const [testing, setTesting] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string>('');

  if (!isApiKeyModalOpen) return null;

  const handleSaveAndTest = async (e: FormEvent) => {
    e.preventDefault();
    saveGeminiKey(inputKey);
    if (!inputKey.trim()) {
      setStatusMessage(
        'Ключ очищен — включён встроенный семантический режим (или серверный ключ .env).',
      );
      return;
    }

    setTesting(true);
    setStatusMessage('');
    try {
      const res = await askGeminiGastro({
        mode: 'concierge',
        query: 'Посоветуй плов в Ташкенте в одном предложении',
        catalogSummary: [],
      });
      setStatusMessage(
        res.liveApi
          ? `✓ Успешно подключена облачная модель ${res.modelUsed}!`
          : 'Ключ сохранён, но Google API не подтвердил его — проверьте корректность строки AIzaSy...',
      );
    } catch {
      setStatusMessage('Не удалось проверить ключ — проверьте интернет-соединение.');
    } finally {
      setTesting(false);
    }
  };

  return (
    <div
      data-testid="api-key-modal"
      className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4"
    >
      <div
        className="w-full max-w-lg rounded-3xl border p-6 shadow-2xl space-y-4"
        style={{
          backgroundColor: 'var(--bg-surface)',
          borderColor: 'var(--border-subtle)',
        }}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-xl bg-orange-600/12 text-orange-600 flex items-center justify-center">
              <KeyRound className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-display font-bold text-lg">
                Подключение Gemini 3.1 Flash Lite
              </h3>
              <p className="text-xs opacity-75">
                Модель: <code className="font-mono">gemini-3.1-flash-lite</code>
              </p>
            </div>
          </div>
          <button
            type="button"
            aria-label="Закрыть окно настройки API"
            onClick={() => setApiKeyModalOpen(false)}
            className="p-1.5 rounded-xl hover:bg-black/5 dark:hover:bg-white/10 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div
          className="rounded-2xl p-3.5 text-xs space-y-1.5 leading-relaxed"
          style={{ backgroundColor: 'var(--bg-muted)' }}
        >
          <p className="font-semibold flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-orange-600" />
            Как бесплатно получить ключ за 30 секунд:
          </p>
          <ol className="list-decimal list-inside space-y-1 opacity-85">
            <li>
              Откройте{' '}
              <a
                href="https://aistudio.google.com/apikey"
                target="_blank"
                rel="noreferrer"
                className="text-orange-600 font-semibold inline-flex items-center gap-0.5 hover:underline"
              >
                Google AI Studio <ExternalLink className="w-3 h-3" />
              </a>{' '}
              под своим Google-аккаунтом.
            </li>
            <li>
              Нажмите <strong>«Create API key»</strong> →{' '}
              <strong>«Create API key in new project»</strong>.
            </li>
            <li>Скопируйте ключ (начинается на <code>AIzaSy...</code>) и вставьте ниже.</li>
          </ol>
        </div>

        <form onSubmit={handleSaveAndTest} className="space-y-3 text-xs">
          <label className="block space-y-1">
            <span className="font-semibold">Ваш GEMINI_API_KEY:</span>
            <input
              type="password"
              data-testid="gemini-key-input"
              value={inputKey}
              onChange={(e) => setInputKey(e.target.value)}
              placeholder="AIzaSy..."
              className="w-full px-3.5 py-2.5 rounded-xl border font-mono outline-none"
              style={{
                backgroundColor: 'var(--bg-muted)',
                borderColor: 'var(--border-subtle)',
              }}
            />
          </label>

          {statusMessage && (
            <div className="flex items-start gap-2 p-3 rounded-xl bg-emerald-600/10 text-emerald-700 dark:text-emerald-300 text-xs">
              <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{statusMessage}</span>
            </div>
          )}

          <div className="flex items-center justify-end gap-2 pt-1">
            <button
              type="button"
              onClick={() => {
                setInputKey('');
                saveGeminiKey('');
                setStatusMessage('Локальный ключ удалён.');
              }}
              className="px-3.5 py-2 rounded-xl border border-[var(--border-subtle)] font-semibold cursor-pointer"
            >
              Очистить
            </button>
            <button
              type="submit"
              disabled={testing}
              data-testid="save-gemini-key-btn"
              className="px-4 py-2 rounded-xl bg-orange-600 hover:bg-orange-700 text-white font-bold cursor-pointer disabled:opacity-60"
            >
              {testing ? 'Проверяем Gemini 3.1...' : 'Сохранить и проверить'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
