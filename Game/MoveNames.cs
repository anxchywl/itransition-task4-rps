using Bogus;

namespace RpsGame.Game;

public static class MoveNames
{
    public static string Generate()
    {
        var commerce = new Faker().Commerce;
        return $"{commerce.ProductMaterial()} {commerce.Product()}";
    }
}
