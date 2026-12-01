namespace Quest
{
    public class PuzzlesDto
    {
        public int Id { get; set; }
        public string Question { get; set; } = null!;
        public string LevelName { get; set; } = null!;

        public string OptionA { get; set; } = null!;
        public string OptionB { get; set; } = null!;
        public string OptionC { get; set; } = null!;

        public string ObjectType { get; set; }
        public int DesksCount { get; set; }
        public int ComputersCount { get; set; }
        public string ThemeColor { get; set; } = null!;

    }
}
