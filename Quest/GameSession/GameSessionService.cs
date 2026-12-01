using Microsoft.EntityFrameworkCore;

namespace Quest
{
    public class GameSessionService : IGameSessionService
    {
        private readonly QuestContext _db;
        public GameSessionService(QuestContext db)
        {
            _db = db;
        }

        public async Task<GameSession?> GetSessionByIdAsync(int id)
        {
            return await _db.GameSessions
                .Include(g => g.Level)
                .ThenInclude(g => g.Puzzles)
                .AsNoTracking().
                FirstOrDefaultAsync(gs => gs.Id == id);
        }

        public async Task<int> PostGameSessionAsync(string username)
        {
            if (!string.IsNullOrWhiteSpace(username))
            {

                GameSession gameSession = new GameSession()
                {
                    Username = username,
                    CorrectAnswersCount = 0,
                    LevelId = null,
                };

                _db.GameSessions.Add(gameSession);
                await _db.SaveChangesAsync();

                return gameSession.Id;
            }
            else
            {
                throw new Exception();
            }

        }

        public async Task AddLevelToSession(int sessionId, LevelDto levelDto)
        {
            if (levelDto == null || levelDto.LevelId <= 0)
            {
                throw new Exception();
            }

            var session = await _db.GameSessions.FirstOrDefaultAsync(gm => gm.Id == sessionId);
            if (session == null)
            {
                throw new Exception();
            }

            var level = await _db.Levels.FirstOrDefaultAsync(l => l.Id == levelDto.LevelId);
            if (level == null)
            {
                throw new Exception();
            }

            session.CorrectAnswersCount = 0;
            session.ErrorsCount = 0;
            session.LevelId = level.Id;
            session.IsFinish = false;
            await _db.SaveChangesAsync();

        }

        public async Task<bool> SubmitAnswerAsync(int sessionId, SubmitAnswerDto submitAnswer)
        {
            var gameSession = await _db.GameSessions.FirstOrDefaultAsync(gm => gm.Id == sessionId);
            if (gameSession == null || gameSession.IsFinish)
            {
                throw new Exception();
            }

            var puzzle = await _db.Puzzles.FirstOrDefaultAsync(p => p.Id == submitAnswer.PuzzleId);
            if (puzzle == null)
            {
                throw new Exception();
            }

            if (puzzle.CorrectOption != submitAnswer.SelectedOption)
            {
                gameSession.ErrorsCount++;
                if (gameSession.ErrorsCount >= 3)
                {
                    gameSession.CorrectAnswersCount = 0;
                    gameSession.ErrorsCount = 0;
                }
                await _db.SaveChangesAsync();
                return false;
            }

            gameSession.CorrectAnswersCount++;

            var totalPuzzles = await _db.Puzzles.CountAsync(p => p.LevelId == gameSession.LevelId);

            if (gameSession.CorrectAnswersCount >= totalPuzzles)
            {
                gameSession.IsFinish = true;
            }

            await _db.SaveChangesAsync();
            return true;
        }
    }
}
