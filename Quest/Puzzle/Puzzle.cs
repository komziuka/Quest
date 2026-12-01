namespace Quest
{
    public class Puzzle
    {
        public int Id { get; set; }
        public string Question { get; set; } = null!;

        public string OptionA { get; set; } = null!;
        public string OptionB { get; set; } = null!;
        public string OptionC { get; set; } = null!;

        public char CorrectOption { get; set; }
        public string ObjectType { get; set; } = "student-pc";

        public int LevelId { get; set; }
        public Level Level { get; set; } = null!;
    }
}
