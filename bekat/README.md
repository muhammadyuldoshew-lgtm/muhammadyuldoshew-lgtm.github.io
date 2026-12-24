# Bekat

O'zbek tilida so'zlashuvchilar uchun rus tili ilovasi: <https://muhammadyuldoshew-lgtm.github.io/bekat/>

Bilimlar xaritasi metro sxemasi ko'rinishida: 109 ta bekat (54 grammatika, 22 lug'at, 8 o'qish, 8 tinglash, 6 yozish, 11 gapirish). Bundan tashqari 51 ta so'z to'plami bor, jami 2322 turli so'z. Bekat poydevori o'zlashtirilgach ochiladi, keyin oraliq takrorlanadi.

## Tuzilishi

| Joy | Nima |
|---|---|
| `js/engine.js` | Diagnostika, takrorlash intervali, kunlik yo'nalish |
| `js/check.js` | Javobni tekshirish va xato tashxisi (so'z shakllari jadvali bo'yicha) |
| `js/steps.js`, `js/player.js` | Mashq turlari va dars pleyeri |
| `js/drill.js` | Trenajyor: jadvaldan cheksiz savol |
| `js/ai.js` | AI suhbat. AI faqat shu yerda ishlatiladi |
| `src/*.txt` | Dars matnlari. **Kontent shu yerda tahrirlanadi** |
| `src/build.py` | `src/*.txt` dan `data/` va `audio/` ni yig'adi |

## Dars qo'shish

`src/grammar*.txt`, `vocab.txt`, `words*.txt` yoki `skills.txt` ga mavjud namunaga qarab yozing. Mashq qatori:

    - Я живу в [Ташкенте|Ташкент|Ташкента|Ташкентом]. = Men Toshkentda yashayman. // izoh

Birinchi variant to'g'ri. Urg'u o'zi qo'yiladi; noaniq so'z uchun `stress.txt` ga yozing. Keyin:

    pip install pymorphy3 pymorphy3-dicts-ru piper-tts
    RU_DICT=<openrussian csv papkasi> RU_VOICE=<ru_RU-dmitri-medium.onnx> python3 src/build.py --audio
    node test/engine.test.mjs

Lug'at CSV: github.com/Badestrand/russian-dictionary. Ovoz modeli: github.com/k2-fsa/sherpa-onnx, `tts-models` relizi.

## Ma'lumotlar

Natijalar va AI kaliti faqat brauzerda (`localStorage`) saqlanadi. Repoda kalit yo'q.
