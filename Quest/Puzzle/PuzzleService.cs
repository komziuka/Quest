using Microsoft.EntityFrameworkCore;

namespace Quest
{
    public class PuzzleService : IPuzzleService
    {
        private readonly QuestContext _db;

        public PuzzleService(QuestContext db)
        {
            _db = db;
        }

        public async Task DeletePuzzleAsync(int id)
        {
            var puzzle =  await _db.Puzzles.FirstOrDefaultAsync(l => l.Id == id);
            if (puzzle != null)
            {
                _db.Puzzles.Remove(puzzle);
                await _db.SaveChangesAsync();
            }
            else
            {
                throw new Exception();
            }
        }

        public async Task<Puzzle?> FindPuzzleAsync(int id)
        {
            return await _db.Puzzles.AsNoTracking().FirstOrDefaultAsync(pz => pz.Id == id);
            
        }

        public async Task<List<Puzzle>> GetAllPuzzlesAsync()
        {
            return await _db.Puzzles.AsNoTracking().ToListAsync();
        }

        public async Task PostPuzzleAsync(Puzzle puzzle)
        {
            if(puzzle != null)
            {
                _db.Puzzles.Add(puzzle);
                await _db.SaveChangesAsync();
            }
            else
            {
                throw new Exception();
            }
        }

        public async Task PutPuzzleAsync(int id, Puzzle newPuzzle)
        {
            if(newPuzzle != null)
            {
                var puzzle = await _db.Puzzles.FirstOrDefaultAsync(pz => pz.Id == id);
                if (puzzle != null)
                {
                    _db.Entry(puzzle).CurrentValues.SetValues(newPuzzle);
                    await _db.SaveChangesAsync();
                }
                else
                {
                    throw new Exception("Питання не знайдено");
                }
            }
            else
            {
                throw new Exception();
            }
        }


    }
}
