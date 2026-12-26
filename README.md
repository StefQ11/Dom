# Dom Azory: interaktywna wizualizacja 3D

Spacer po domu, suwak budowy, przekroje, miarka, warianty wnęki i rendery. To zwykła strona statyczna: nie ma serwera ani bazy danych.

## Zawartość

| Ścieżka | Co to jest |
| --- | --- |
| `index.html` | gotowa strona (powstaje z `src/`) |
| `swiatlo.json` | policzone światło wnętrz |
| `img/` | rendery do galerii i pomysłów |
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

## Prywatna strona w internecie

GitHub Pages na zwykłym koncie nie da strony prywatnej: z darmowego konta działa tylko z publicznego repozytorium, a z płatnego (Pro) strona i tak jest widoczna dla każdego, kto zna adres.

Prywatnie da się tak: repozytorium na GitHubie zostaje prywatne, a stronę wystawia Cloudflare i wpuszcza tylko wybrane adresy e-mail.

1. W panelu Cloudflare utwórz projekt Pages i połącz go z tym repozytorium.
2. Framework: brak. Polecenie budowania: puste. Katalog wyjściowy: `/`.
3. Włącz Cloudflare Access dla **całej domeny** projektu (adres główny `*.pages.dev` i podglądy), z regułą: tylko podane adresy e-mail.
4. Sprawdź w oknie incognito, czy strona pyta o logowanie, zanim komuś wyślesz link.
