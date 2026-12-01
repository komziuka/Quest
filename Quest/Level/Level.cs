namespace Quest
{
    public class Level
    {
        public int Id { get; set; }
        public string Name { get; set; } = null!;
        public int DesksCount { get; set; }
        public int ComputersCount { get; set; }
        public string ThemeColor { get; set; } = null!;

        public List<Puzzle> Puzzles { get; set; } = new();
    }
}
