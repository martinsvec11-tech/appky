# Appky

Obal, díky kterému jde webovou appku nainstalovat do mobilu a otevřít na celou obrazovku.

- Projekt je veřejný, protože jinak ho GitHub zdarma jako web nezobrazí.
- **Nejsou tu žádná data, hesla ani adresy appek.** Adresu si pamatuje jen telefon, kde byla zadaná.
- Kdo si otevře tuhle stránku, bez adresy a přihlášení se nikam nedostane.

Další appka = nová složka vedle `denik/` s vlastním `index.html`, `manifest.webmanifest` a ikonami. `obal.js` a `obal.css` jsou společné. Appka sama musí povolit zobrazení uvnitř téhle stránky a po spuštění poslat zprávu `{denik: 'bezi'}`.

`sipky/` používá společný `obal.css`, ale má vlastní `spust.js` a `vzhled.css`: potřebuje navíc nezhasínající displej, zvuk a celou obrazovku i bez horní lišty Androidu. Při opravě v `obal.js` proto zkontroluj i `sipky/spust.js`.

Šipky umí načíst novou verzi tlačítkem: stránka jim po spuštění odpoví `{obal: 'sipky'}` a na zprávu `{sipky: 'znovu'}` je načte znovu.

`byty/` (Správa bytů) má kvůli jiným textům a zprávě `{byty: 'bezi'}` taky vlastní `spust.js` a `vzhled.css`. Při opravě v `obal.js` zkontroluj i `byty/spust.js`.

`launch_handler` v manifestu (`byty/`, `denik/`) zařídí, že druhé otevření z ikony jen vytáhne dopředu už otevřené okno. Platí jen pro appku nainstalovanou přes obal. Chrome si změnu manifestu načte sám, může to trvat asi den a appka se přitom musí jednou zavřít a otevřít.
