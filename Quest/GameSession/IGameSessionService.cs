namespace Quest
{
    public interface IGameSessionService
    {
        Task<int> PostGameSessionAsync(string username);
        Task AddLevelToSession(int sessionId, LevelDto levelDto);
        Task<GameSession?> GetSessionByIdAsync(int id);
        Task<bool> SubmitAnswerAsync(int sessionId, SubmitAnswerDto submitAnswer);
    }
}
