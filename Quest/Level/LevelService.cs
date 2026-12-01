using Microsoft.EntityFrameworkCore;

namespace Quest
{
    public class LevelService : ILevelService
    {
        private readonly QuestContext _db;

        public LevelService(QuestContext db)
        {
            _db = db;
        }
        public async Task DeleteLevelAsync(int id)
        {
            var level =  await _db.Levels.FirstOrDefaultAsync(l => l.Id == id);
            if (level != null)
            {
                _db.Levels.Remove(level);
                await _db.SaveChangesAsync();
            }
            else
            {
                throw new Exception();
            }
            
        }

        public async Task<Level?> FindLevelAsync(int id)
        {
            
            return await _db.Levels.AsNoTracking().FirstOrDefaultAsync(l => l.Id == id);
            
        }

        public async Task<List<Level>> GetAllLevelsAsync()
        {
            return await _db.Levels.AsNoTracking().ToListAsync();
        }

        public async Task PostLevelAsync(Level level)
        {
            if (level != null)
            {
                _db.Levels.Add(level);

                await _db.SaveChangesAsync();
            }
            else
            {
                throw new Exception();
            }
            
        }

        public async Task PutLevelAsync(int id , Level newLevel)
        {
            if (newLevel != null)
            {
                var Level = await _db.Levels.FirstOrDefaultAsync(l => l.Id == id);
                if (Level != null)
                {
                    _db.Entry(Level).CurrentValues.SetValues(newLevel);
                    await _db.SaveChangesAsync();

                }
                else
                {
                    throw new Exception("Рівень не знайдено");
                }

            }
            else
            {
                throw new Exception();
            }
        }
    }
}
