using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace Quest.Migrations
{
    /// <inheritdoc />
    public partial class InGameSessionLevelIdnullableType : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "FK_GameSessions_Levels_LevelId",
                table: "GameSessions");

            migrationBuilder.AlterColumn<int>(
                name: "LevelId",
                table: "GameSessions",
                type: "integer",
                nullable: true,
                oldClrType: typeof(int),
                oldType: "integer");

            migrationBuilder.AddForeignKey(
                name: "FK_GameSessions_Levels_LevelId",
                table: "GameSessions",
                column: "LevelId",
                principalTable: "Levels",
                principalColumn: "Id");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "FK_GameSessions_Levels_LevelId",
                table: "GameSessions");

            migrationBuilder.AlterColumn<int>(
                name: "LevelId",
                table: "GameSessions",
                type: "integer",
                nullable: false,
                defaultValue: 0,
                oldClrType: typeof(int),
                oldType: "integer",
                oldNullable: true);

            migrationBuilder.AddForeignKey(
                name: "FK_GameSessions_Levels_LevelId",
                table: "GameSessions",
                column: "LevelId",
                principalTable: "Levels",
                principalColumn: "Id",
                onDelete: ReferentialAction.Cascade);
        }
    }
}
