using Microsoft.EntityFrameworkCore;

namespace Quest
{
    public class QuestContext : DbContext
    {
        public DbSet<GameSession> GameSessions { get; set; } = null!;
        public DbSet<Level> Levels { get; set; } = null!;
        public DbSet<Puzzle> Puzzles { get; set; } = null!;
        public DbSet<AdminAuth> AdminAuths { get; set; }

        public QuestContext(DbContextOptions<QuestContext> options) : base(options)
        {

        }

        protected override void OnModelCreating(ModelBuilder modelBuilder)
        {
            modelBuilder.Entity<Puzzle>().HasIndex(l => l.Question).IsUnique();
            modelBuilder.Entity<Level>().HasIndex(l => l.Name).IsUnique();
            modelBuilder.Entity<Puzzle>().HasIndex(p => p.LevelId);

            modelBuilder.Entity<Puzzle>()
                .HasOne(p => p.Level)
                .WithMany(l => l.Puzzles)
                .HasForeignKey(p => p.LevelId)
                .OnDelete(DeleteBehavior.Cascade);


            modelBuilder.Entity<GameSession>()
                .HasOne(gs => gs.Level)
                .WithMany()
                .HasForeignKey(gs => gs.LevelId)
                .OnDelete(DeleteBehavior.SetNull);
        }
    }
}
