import { apiClient, apiFetchWithFallback } from './apiClient';
import { GameType, GameScore } from '../types';

export const gameService = {
  async submitGameScore(gameType: GameType, score: number, maxScore: number): Promise<GameScore> {
    return apiFetchWithFallback(
      () => apiClient.post<GameScore>('/games/submit', { gameType, score, maxScore }),
      {
        gameType,
        score,
        maxScore,
        completedAt: new Date().toISOString()
      }
    );
  }
};
