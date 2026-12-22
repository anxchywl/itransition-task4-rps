using Microsoft.Extensions.Caching.Memory;
using RpsGame;

var builder = WebApplication.CreateBuilder(args);
builder.Services.AddMemoryCache();
var app = builder.Build();
app.UseFileServer();

app.MapGet("/api/names/random", MoveNames.Generate);

app.MapPost("/api/rounds", (string[] moves, IMemoryCache rounds) =>
{
    if (!Rules.AreValid(moves))
        return Results.BadRequest();
    var id = Guid.NewGuid();
    var round = new Round(moves);
    rounds.Set(id, round, TimeSpan.FromHours(1));
    return Results.Ok(new { id, round.Hmac });
});

// a round is removed once played so the revealed key is never reused
app.MapPost("/api/rounds/{id:guid}/moves/{playerMove:int}", (Guid id, int playerMove, IMemoryCache rounds) =>
{
    if (!rounds.TryGetValue(id, out Round? round) || round is null)
        return Results.NotFound();
    if (playerMove < 0 || playerMove >= round.Moves.Length)
        return Results.BadRequest();
    rounds.Remove(id);
    return Results.Ok(new { round.ComputerMove, round.Key, Result = round.Play(playerMove).ToString() });
});

app.Run();
