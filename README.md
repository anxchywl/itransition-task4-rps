# rock paper scissors

one player web game with any odd number of moves, asp.net core minimal api and bootstrap

- moves form a circle, each one beats the half before it and loses to the half after it
- names, order and number of moves are changed in settings
- the server picks its move first and shows its hmac-sha256, the key is revealed after the player's turn

run: `dotnet run`

## help bot

answers free text questions through any openai compatible api, gemini by default
the key comes from the `Bot__Key` environment variable, `Bot__Endpoint` and `Bot__Model` change the provider
the game works without a key, only the bot is off
