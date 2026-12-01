namespace Quest
{
    public class AdminAuth
    {
        public int Id { get; set; }
        public string AdminName { get; set; } = null!;
        public string PasswordHash { get; set; } = null!;
    }
}
