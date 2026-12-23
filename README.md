# rock paper scissors

web game against the computer with any odd number of moves and a help bot

live: https://itransition-task4-rps.onrender.com

## rules

- moves form a circle, each one beats the half before it and loses to the half after it
- add, rename, remove and reorder moves in settings

## fair play

1. the server picks its move and a random 256 bit key
2. the page shows the hmac-sha256 of the move before the player picks
3. after the player's turn the key is revealed, so anyone can calculate the hmac and compare

## help bot

answers questions about the current moves, for example "what beats rock?"

## run

needs the .net 10 sdk, opens on http://localhost:5292

```
dotnet run
```

for the bot set a gemini api key first, the game works without it

```
export Bot__Key=your_key
```

## stack

asp.net core minimal api, bootstrap, sortablejs, bogus, openai sdk with gemini
