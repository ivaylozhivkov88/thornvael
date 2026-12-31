# PERF-1 — fps и начален download на live build (01.01.2027)

Място: `https://ivaylozhivkov88.github.io/thornvael/` (живият Deploy от 31.12.2026 / 01.01.2027), реален Chrome 1280×720, герой Warrior Easy в `m01-outskirts` (старт на кампанията), 0 console/page грешки.

## Числа

| Показател | Хардуерен GPU (Intel Iris Xe, ANGLE D3D11) | Софтуерен рендер (SwiftShader, headless) |
|---|---|---|
| FPS (15 s проба в реална игра) | **60.1** (средно 16.7 ms/кадър, p95 17.0 ms, 901 кадъра) | 9.1 (109.6 ms/кадър, p95 166.5 ms) |
| Начален download (transfer) | 8.95 MB / 250 заявки | 13.72 MB / 250 заявки |
| Encoded / decoded тяло | 13.22 MB / 18.87 MB | 18.33 MB / 23.76 MB |
| По тип (transfer) | png 4.09 MB, jpg 2.79 MB, webp 0.86 MB, json 0.44 MB, audio (m4a+mp3) 0.67 MB, js 0.09 MB (кеширан) | png 5.33 MB, jpg 6.43 MB, webp 1.27 MB, json 0.44 MB, m4a 0.15 MB |
| JS heap | 74.6 MB | 83.4 MB |
| Време до playable (headless, cold CDN) | 169 s | 195 s |

Забележки:
- Headless Chrome по подразбиране ползва SwiftShader (софтуер); с `--use-angle=d3d11 --enable-gpu --ignore-gpu-blocklist` ползва реалния Intel Iris Xe GPU — това е меродавното число за играч с GPU.
- Времето до playable в headless е доминирано от софтуерния рендер и cold CDN; не е показател за реалния старт при играч.
- `js` transfer е малък, защото bundle-ите са кеширани от service worker-а между двата пробега.

## Извод спрямо целта ≥30 fps

- **Целта ≥30 fps е изпълнена на хардуерен GPU: 60.1 fps** (p95 кадър 17.0 ms).
- Софтуерният SwiftShader е ~9 fps — очаквано за софтуерен рендер; не се оптимизира за него.
- Начален download: 250 заявки, ~9–14 MB, като най-голямата част са PNG/JPG (портрети, town art, атласи). Без промяна на арт може да се спести ~3–6 MB чрез лениво зареждане на портретите/townart след първия кадър — предложение за одобрение; не е правено сега, за да не се рискува стартовият поток.
- Промени по код/арт за PERF-1: няма (числата покриват целта без промяна).
