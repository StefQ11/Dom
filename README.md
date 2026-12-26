# Dom Azory: interaktywna wizualizacja 3D

Spacer po domu, suwak budowy, przekroje, miarka, warianty wnęki i rendery. To zwykła strona statyczna: nie ma serwera ani bazy danych.

## Zawartość

| Ścieżka | Co to jest |
| --- | --- |
| `index.html` | gotowa strona (powstaje z `src/`) |
| `swiatlo.json` | policzone światło wnętrz |
| `img/` | rendery do galerii i pomysłów |
| `functions/` | blokada strony hasłem (Cloudflare Pages) |
| `src/` | kod źródłowy modelu |
| `gal.json` | lista zdjęć w galerii |
| `build.py` | składa `src/` w `index.html` |
| `narzedzia/` | skrypty do światła i renderów (Blender), moje skrypty robocze, potrzebne tylko przy zmianie geometrii; ścieżki trzeba dopasować do siebie |

## Podgląd na komputerze

```
python3 -m http.server 8000
```

Potem otwórz http://localhost:8000. Dwuklik w `index.html` nie wystarczy, bo przeglądarka zablokuje wczytanie `swiatlo.json`. Potrzebny jest internet: biblioteka three.js ładuje się z sieci.

## Zmiany

Edytuj pliki w `src/`, potem uruchom `python3 build.py`.

## Strona w internecie

Strona działa przez GitHub Pages i jest publiczna: https://stefq11.github.io/Dom/

Włączenie: Settings, Pages, Source „Deploy from a branch”, gałąź `main`, folder `/ (root)`. Na darmowym koncie repozytorium musi być publiczne. Każda zmiana w `main` odświeża stronę.

## Gdyby strona miała być prywatna

GitHub Pages na zwykłym koncie nie da strony prywatnej: z darmowego konta działa tylko z publicznego repozytorium, a z płatnego (Pro) strona i tak jest widoczna dla każdego, kto zna adres.

Prywatnie da się tak: repozytorium na GitHubie zostaje prywatne, stronę wystawia Cloudflare Pages, a plik `functions/_middleware.js` pyta o hasło, zanim pokaże cokolwiek. Bez ustawionego hasła strona jest zablokowana.

1. W panelu Cloudflare: Workers & Pages, nowy projekt **Pages** (nie Worker), połączenie z tym repozytorium.
2. Framework: brak. Polecenie budowania: puste. Katalog wyjściowy: `/`.
3. Dodaj zmienną środowiskową `HASLO` z hasłem do strony i zapisz ją jako zaszyfrowaną (Secret).
4. Po wdrożeniu otwórz adres. Nazwa użytkownika może być dowolna, liczy się hasło.

Zmiana hasła wymaga ponownego wdrożenia. Hasła nie zapisuj w repozytorium.
