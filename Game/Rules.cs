namespace RpsGame.Game;

public static class Rules
{
    public static bool AreValid(string[] moves) =>
        moves.Length >= 3
        && moves.Length % 2 == 1
        && !moves.Any(string.IsNullOrWhiteSpace)
        && moves.Distinct(StringComparer.OrdinalIgnoreCase).Count() == moves.Length;

    // moves form a circle and each one beats the half that goes right before it
    public static Outcome Judge(int playerMove, int computerMove, int count)
    {
        var distance = (playerMove - computerMove + count) % count;
        if (distance == 0)
            return Outcome.Draw;
        return distance <= count / 2 ? Outcome.Win : Outcome.Lose;
    }
}
