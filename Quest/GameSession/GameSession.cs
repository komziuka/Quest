namespace Quest
{
    public class GameSession
    {
        
        public int Id { get; set; }
        public string? Username { get; set; }
        public bool IsFinish { get; set; } = false;
        public int CorrectAnswersCount { get; set; }
        public int ErrorsCount { get; set; }

        public int? LevelId { get; set; }
        public Level? Level { get; set; }
    }
}
