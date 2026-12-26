# Appky

Obal, díky kterému jde webovou appku nainstalovat do mobilu a otevřít na celou obrazovku.

- Projekt je veřejný, protože jinak ho GitHub zdarma jako web nezobrazí.
- **Nejsou tu žádná data, hesla ani adresy appek.** Adresu si pamatuje jen telefon, kde byla zadaná.
- Kdo si otevře tuhle stránku, bez adresy a přihlášení se nikam nedostane.

Další appka = nová složka vedle `denik/` s vlastním `index.html`, `manifest.webmanifest` a ikonami. `obal.js` a `obal.css` jsou společné. Appka sama musí povolit zobrazení uvnitř téhle stránky a po spuštění poslat zprávu `{denik: 'bezi'}`.
