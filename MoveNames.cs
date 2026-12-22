using Bogus;

namespace RpsGame;

public static class MoveNames
{
    public static string Generate()
    {
        var commerce = new Faker().Commerce;
        return $"{commerce.ProductMaterial()} {commerce.Product()}";
    }
}
