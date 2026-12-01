using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace Quest.Migrations
{
    /// <inheritdoc />
    public partial class UpdateGameSession : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "FK_GameSessions_Levels_LevelId",
                table: "GameSessions");

            migrationBuilder.AddForeignKey(
                name: "FK_GameSessions_Levels_LevelId",
                table: "GameSessions",
                column: "LevelId",
                principalTable: "Levels",
                principalColumn: "Id",
                onDelete: ReferentialAction.SetNull);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "FK_GameSessions_Levels_LevelId",
                table: "GameSessions");

            migrationBuilder.AddForeignKey(
                name: "FK_GameSessions_Levels_LevelId",
                table: "GameSessions",
                column: "LevelId",
                principalTable: "Levels",
                principalColumn: "Id");
        }
    }
}
