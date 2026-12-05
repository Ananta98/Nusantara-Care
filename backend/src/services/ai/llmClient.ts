import { GoogleGenAI } from '@google/genai';
import { getEnv } from '../../config/env.js';
import { AppError } from '../../utils/appError.js';
import { logger } from '../../utils/logger.js';

export const LLM_TIMEOUT_MS = 15_000;
export const MAX_CONTEXT_MESSAGES = 10;

export interface ConversationTurn {
  readonly role: 'user' | 'model';
  readonly text: string;
}

export interface LlmGenerateParams {
  readonly systemInstruction: string;
  readonly history: readonly ConversationTurn[];
  readonly onChunk?: (chunkText: string) => void;
}

export interface LlmClient {
  readonly generateReply: (params: LlmGenerateParams) => Promise<string>;
}

function createAbortError(timeoutMs: number): Error {
  const timeoutError = new Error(`Permintaan ke layanan AI melebihi batas waktu ${timeoutMs}ms`);
  timeoutError.name = 'AbortError';
  return timeoutError;
}

export function createGeminiLlmClient(): LlmClient {
  return {
    async generateReply(params: LlmGenerateParams): Promise<string> {
      const { GEMINI_API_KEY, GEMINI_MODEL } = getEnv();
      const aiClient = new GoogleGenAI({ apiKey: GEMINI_API_KEY });
      const abortController = new AbortController();

      let timeoutHandle: ReturnType<typeof setTimeout> | null = null;
      const resetTimeout = (): void => {
        if (timeoutHandle !== null) {
          clearTimeout(timeoutHandle);
        }
        timeoutHandle = setTimeout(() => {
          abortController.abort(createAbortError(LLM_TIMEOUT_MS));
        }, LLM_TIMEOUT_MS);
      };

      resetTimeout();

      const formattedContents = params.history.slice(-MAX_CONTEXT_MESSAGES).map((turn) => ({
        role: turn.role,
        parts: [{ text: turn.text }],
      }));

      try {
        if (params.onChunk !== undefined) {
          const responseStream = await aiClient.models.generateContentStream({
            model: GEMINI_MODEL,
            contents: formattedContents,
            config: {
              systemInstruction: params.systemInstruction,
              thinkingConfig: { thinkingBudget: 0 },
              abortSignal: abortController.signal,
            },
          });

          let accumulatedReply = '';
          for await (const streamChunk of responseStream) {
            resetTimeout();
            const deltaText = streamChunk.text;
            if (typeof deltaText === 'string' && deltaText.length > 0) {
              accumulatedReply += deltaText;
              params.onChunk(deltaText);
            }
          }

          const trimmedReply = accumulatedReply.trim();
          if (trimmedReply.length === 0) {
            throw new Error('Respons streaming kosong dari Gemini');
          }

          return trimmedReply;
        }

        const generatedResponse = await aiClient.models.generateContent({
          model: GEMINI_MODEL,
          contents: formattedContents,
          config: {
            systemInstruction: params.systemInstruction,
            thinkingConfig: { thinkingBudget: 0 },
            abortSignal: abortController.signal,
          },
        });

        const trimmedReply = generatedResponse.text?.trim() ?? '';
        if (trimmedReply.length === 0) {
          throw new Error('Respons kosong dari Gemini');
        }

        return trimmedReply;
      } catch (caughtError: unknown) {
        if (caughtError instanceof AppError) {
          throw caughtError;
        }

        const errorMessage =
          caughtError instanceof Error ? caughtError.message : 'Kesalahan tidak diketahui';
        const isTimeout =
          abortController.signal.aborted ||
          (caughtError instanceof Error && caughtError.name === 'AbortError');

        logger.error('Gagal menghasilkan respons dari Gemini API', {
          model: GEMINI_MODEL,
          isTimeout,
          errorMessage,
        });

        throw new AppError({
          statusCode: isTimeout ? 504 : 500,
          message: isTimeout
            ? 'Layanan AI sedang sibuk dan melebihi batas waktu. Silakan coba lagi.'
            : 'Terjadi kesalahan saat menghubungi layanan AI. Silakan coba lagi.',
        });
      } finally {
        if (timeoutHandle !== null) {
          clearTimeout(timeoutHandle);
        }
      }
    },
  };
}

export const defaultGeminiLlmClient: LlmClient = createGeminiLlmClient();
