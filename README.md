# rock paper scissors

one player web game with any odd number of moves, asp.net core minimal api and bootstrap

- moves form a circle, each one beats the half before it and loses to the half after it
- names, order and number of moves are changed in settings
- the server picks its move first and shows its hmac-sha256, the key is revealed after the player's turn

live: https://itransition-task4-rps.onrender.com

run: `dotnet run`, needs the .net 10 sdk

## structure

- `Program.cs` api endpoints
- `Game/` rules, rounds with hmac, random move names
- `Bot/` help bot
- `wwwroot/` the page

## help bot

answers free text questions through any openai compatible api, gemini by default
the key comes from the `Bot__Key` environment variable, `Bot__Endpoint` and `Bot__Model` change the provider
the game works without a key, only the bot is off
