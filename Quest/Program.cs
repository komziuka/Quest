using Microsoft.AspNetCore.Authentication;
using Microsoft.AspNetCore.Authentication.Cookies;
using Microsoft.EntityFrameworkCore;
using Quest;
using System.Reflection.Metadata.Ecma335;
using System.Security.Claims;

var builder = WebApplication.CreateBuilder(args);

builder.Services.AddDbContext<QuestContext>(options =>
    options.UseNpgsql(builder.Configuration.GetConnectionString("DefaultConnection")));
builder.Services.AddAuthentication(CookieAuthenticationDefaults.AuthenticationScheme)
    .AddCookie(options =>
    {
        options.Events.OnRedirectToLogin = context =>
        {
            context.Response.StatusCode = StatusCodes.Status401Unauthorized;
            return Task.CompletedTask;
        };
    });
builder.Services.AddAuthorization();

builder.Services.AddScoped<ILevelService, LevelService>();
builder.Services.AddScoped<IPuzzleService, PuzzleService>();
builder.Services.AddScoped<IGameSessionService, GameSessionService>();


var app = builder.Build();

app.UseStaticFiles();
app.UseAuthentication();
app.UseAuthorization();

var adminAuth = app.MapGroup("/api/admin/auth");
var adminLevels = app.MapGroup("/api/admin/levels");
var adminPuzzles = app.MapGroup("/api/admin/puzzles");
var game = app.MapGroup("/api/game");


//adminAuth.MapPost("/reg", async (AuthRequest request, QuestContext db) =>
//{
//    string hash = BCrypt.Net.BCrypt.HashPassword(request.Password);

//    AdminAuth adminAuth = new AdminAuth { AdminName = request.Username, PasswordHash = hash };
//    db.AdminAuths.Add(adminAuth);
//    await db.SaveChangesAsync();

//    return Results.Ok(new { message = $"Зареєстровано адміна - {adminAuth.AdminName}" });
//});

adminAuth.MapPost("/login", async (AuthRequest requets, QuestContext db, HttpContext context) =>
{
    var admin = await db.AdminAuths.FirstOrDefaultAsync(ad => ad.AdminName == requets.Username);
    if(admin == null)
    {
        return Results.Unauthorized();
    }

    bool isValid = BCrypt.Net.BCrypt.Verify(requets.Password, admin.PasswordHash);

    if(!isValid)
    {
        return Results.Unauthorized();
    }

    var claims = new List<Claim> { new Claim(ClaimTypes.Name, admin.AdminName) };
    var identity = new ClaimsIdentity(claims, CookieAuthenticationDefaults.AuthenticationScheme);
    var principal = new ClaimsPrincipal(identity);

    await context.SignInAsync(CookieAuthenticationDefaults.AuthenticationScheme, principal);

    return Results.Ok(new { message = "Ви успішно увійшли" });
});

adminAuth.MapPost("/logout", async (HttpContext context) =>
{
    await context.SignOutAsync(CookieAuthenticationDefaults.AuthenticationScheme);
    return Results.Ok(new { message = "Ви успішно вийшли з акаунту" });
});

////////////////////////

adminLevels.MapGet("/", async (ILevelService levelService) =>
{
    var levels = await levelService.GetAllLevelsAsync();
    return Results.Json(levels);
}).RequireAuthorization();

adminLevels.MapGet("/{id}", async (int id, ILevelService levelService) =>
{
    var level = await levelService.FindLevelAsync(id);
    return Results.Json(level);
}).RequireAuthorization();

adminLevels.MapPost("/", async (Level level, ILevelService levelService) =>
{
    if (level != null)
    {
        try
        {
            await levelService.PostLevelAsync(level);
            return Results.Ok(new { message = "Додано новий рівень" });
        }
        catch
        {
            return Results.BadRequest(new { message = "Ви ввели не всі дані" });
        }

    }
    return Results.BadRequest(new { message = "Ім'я рівня не може бути порожнім" });

}).RequireAuthorization();

adminLevels.MapPut("/{id}", async (int id, Level updatedLevel, ILevelService levelService) =>
{
    if (updatedLevel != null)
    {
        try
        {
            await levelService.PutLevelAsync(id, updatedLevel);
            return Results.Ok(new { message = "Змінено дані рівня" });
        }
        catch
        {
            return Results.NotFound(new { message = "Рівень з таким ID не знайдено" });
        }
    }

    return Results.NotFound(new { message = "Ви ввели некоректні дані" });
}).RequireAuthorization();

adminLevels.MapDelete("/{id}", async (int id, ILevelService levelService) =>
{
    try
    {
        await levelService.DeleteLevelAsync(id);
        return Results.NoContent();
    }
    catch
    {
        return Results.BadRequest(new { message = "Ви ввели некоректні дані" });
    }

    
}).RequireAuthorization();

////////////////////////


adminPuzzles.MapGet("/", async (IPuzzleService puzzleService) =>
{
    var puzzles = await puzzleService.GetAllPuzzlesAsync();
    return Results.Json(puzzles);
}).RequireAuthorization();

adminPuzzles.MapGet("/{id}", async (int id, IPuzzleService puzzleService) =>
{
    var puzzle = await puzzleService.FindPuzzleAsync(id);
    return Results.Json(puzzle);
}).RequireAuthorization();

adminPuzzles.MapPost("/", async (Puzzle puzzle, IPuzzleService puzzleService) =>
{
    if(puzzle != null)
    {
        try
        {
            await puzzleService.PostPuzzleAsync(puzzle);
            return Results.Ok(new { message = "Додано нове запитання" });
        }
        catch
        {
            return Results.BadRequest(new { message = "Ви ввели не всі дані" });
        }
    }
    return Results.BadRequest(new { message = "Об'єкт пустий" });
}).RequireAuthorization();

adminPuzzles.MapPut("/{id}", async (int id, Puzzle updatePuzzle, IPuzzleService puzzleService) =>
{
    if(updatePuzzle != null)
    {
        try
        {
            await puzzleService.PutPuzzleAsync(id, updatePuzzle);
            return Results.Ok(new { message = "Змінено дані питання" });
        }
        catch
        {
            return Results.NotFound(new { message = "Питання з таким ID не знайдено" });
        }
    }
    
    return  Results.BadRequest(new { message = "Рівень пустий" });
}).RequireAuthorization();

adminPuzzles.MapDelete("/{id}", async (int id, IPuzzleService puzzleService) =>
{
    
    try
    {
        await puzzleService.DeletePuzzleAsync(id);
        return Results.NoContent();
    }
    catch
    {
        return Results.BadRequest(new { message = "Ви ввели некоректні дані" });
    }
}).RequireAuthorization();

////////////////////////

game.MapGet("/levels", async (ILevelService levelService) =>
{
    var levels = await levelService.GetAllLevelsAsync();
    return Results.Json(levels);
});

game.MapPost("/sessions", async (GameSessionDto session, IGameSessionService sessionService) =>
{
    if (session != null)
    {
        try
        {
            int id = await sessionService.PostGameSessionAsync(session.Username);
            return Results.Ok(new { sessionId = id });
        }
        catch
        {
            return Results.NotFound(new { message = "Некоректні дані" });
        }
    }
    return Results.NotFound(new { message = "Некоректні дані" });
});

game.MapPost("/sessions/{sessionId}/selectLevel", async (int sessionId, LevelDto levelDto, IGameSessionService sessionService) =>
{
    try
    {
        await sessionService.AddLevelToSession(sessionId, levelDto);
        return Results.Ok(new { message = "Рівень додано" });
    }
    catch
    {
        return Results.BadRequest();
    }
});

game.MapGet("/sessions/{sessionId}/puzzles", async (int sessionId, IGameSessionService sessionService) =>
{
    var session = await sessionService.GetSessionByIdAsync(sessionId);
    if(session != null)
    {
        if(session.IsFinish)
        {
            return Results.Ok(new { message = "Гру вже закічнено!" });
        }

        var puzzles = session.Level.Puzzles.ToList();

        if (puzzles == null || puzzles.Count() == 0)
        {
            return Results.NotFound(new { message = "У цьому рівні питання відсутні" });
        }

        var question = puzzles.Select(p => new PuzzlesDto
        {
            Id = p.Id,
            OptionA = p.OptionA,
            OptionB = p.OptionB,
            OptionC = p.OptionC,
            Question = p.Question,
            LevelName = session.Level.Name,

            ObjectType = p.ObjectType,
            DesksCount = session.Level.DesksCount,
            ComputersCount = session.Level.ComputersCount,
            ThemeColor = session.Level.ThemeColor,

        });

        return Results.Ok(question);
    }
    else
    {
        return Results.NotFound(new {message = "Такого користувача не знайдено"});
    }
});

game.MapPost("/sessions/{sessionId}/answers", async (int sessionId, IGameSessionService sessionService, SubmitAnswerDto submitAnswer) =>
{
    var isCorrect = await sessionService.SubmitAnswerAsync(sessionId, submitAnswer);
    return Results.Ok(new {isCorrect = isCorrect});
    
});




app.MapGet("/", () => Results.File("game.html", "text/html; charset=utf-8"));

app.MapGet("/admin", () => Results.File("admin.html", "text/html; charset=utf-8"));

app.Run();