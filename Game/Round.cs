using System.Security.Cryptography;
using System.Text;

namespace RpsGame.Game;

public class Round
{
    public Round(string[] moves)
    {
        Moves = moves;
        ComputerMove = RandomNumberGenerator.GetInt32(moves.Length);
        Key = RandomNumberGenerator.GetHexString(64, lowercase: true);
        var hash = HMACSHA256.HashData(Encoding.UTF8.GetBytes(Key), Encoding.UTF8.GetBytes(moves[ComputerMove]));
        Hmac = Convert.ToHexStringLower(hash);
    }

    public string[] Moves { get; }

    public int ComputerMove { get; }

    public string Key { get; }

    public string Hmac { get; }

    public Outcome Play(int playerMove) => Rules.Judge(playerMove, ComputerMove, Moves.Length);
}
