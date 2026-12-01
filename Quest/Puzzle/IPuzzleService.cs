namespace Quest
{
    public interface IPuzzleService
    {
        Task<List<Puzzle>> GetAllPuzzlesAsync();
        Task<Puzzle?> FindPuzzleAsync(int id);
        Task PostPuzzleAsync(Puzzle puzzle);
        Task PutPuzzleAsync(int id, Puzzle newPuzzle);
        Task DeletePuzzleAsync(int id);
    }
}
