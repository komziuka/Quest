namespace Quest
{
    public interface ILevelService
    {
        Task<List<Level>> GetAllLevelsAsync();
        Task PostLevelAsync(Level level);
        Task PutLevelAsync(int id, Level newLevel);
        Task DeleteLevelAsync(int id);
        Task<Level?> FindLevelAsync(int id);
    }
}
