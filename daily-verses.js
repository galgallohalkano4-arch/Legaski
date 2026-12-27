
/* MY DEEN - 365 DAILY QURAN VERSES */
(() => {
  "use strict";

  const references = `
1:5 2:2 2:21 2:45 2:152 2:153 2:155 2:156 2:186 2:216
2:255 2:261 2:263 2:286 3:8 3:26 3:31 3:102 3:139 3:159
3:173 3:185 3:200 4:36 4:58 4:110 5:8 5:32 6:59 7:23
7:31 7:56 8:2 8:24 8:46 9:40 9:51 9:71 9:119 10:57
10:62 10:63 10:107 11:6 11:88 12:18 12:64 12:87 13:11 13:28
14:7 14:34 16:18 16:78 16:114 27:19 29:17 31:12 31:14 34:13
39:7 42:23 2:37 2:54 2:160 2:199 2:222 3:89 3:135 4:110
5:39 5:74 6:54 7:153 8:33 9:104 9:112 9:118 11:3 11:52
11:90 16:119 24:22 24:31 25:70 39:53 39:54 40:3 42:25 42:37
42:40 48:2 57:21 64:17 66:8 71:10 71:12 73:20 4:147 3:136
12:18 12:64 12:86 12:87 12:90 15:56 16:127 17:82 18:10 19:4
21:83 21:87 21:88 21:90 23:109 2:45 2:249 2:250 3:120 3:125
3:146 3:186 6:34 7:128 8:65 11:11 11:115 12:90 13:22 14:12
16:42 16:96 18:28 20:130 25:75 8:2 9:40 9:51 10:84 10:107
11:56 13:28 14:11 16:42 29:59 33:3 33:48 39:38 65:2 65:7
2:110 2:238 2:277 4:103 5:12 8:3 11:114 17:78 17:79 20:14
23:1 23:2 29:45 31:17 73:2 73:4 87:14 87:15 3:191 7:205
8:45 33:41 33:42 39:23 62:10 63:9 94:7 94:8 3:134 16:90
17:23 17:24 17:26 17:27 17:53 24:27 25:63 31:18 31:19 41:34
49:10 49:11 49:12 49:13 60:8 76:8 76:9 90:12 90:13 90:14
2:255 3:29 6:73 6:101 6:102 6:103 7:54 13:9 13:10 20:110
21:22 23:116 25:2 59:22 59:23 2:164 3:190 3:191 6:95 6:96
7:57 10:5 10:6 13:2 14:32 14:33 16:10 16:12 16:14 17:44
21:30 21:31 21:32 36:33 36:40 2:117 2:172 3:27 6:141 7:10
11:6 14:34 16:18 17:70 29:60 30:20 30:21 30:22 30:40 42:12
4:87 6:32 7:8 7:9 10:26 10:45 14:48 17:13 17:14 18:49
19:95 20:15 21:47 23:99 23:100 23:115 27:87 29:57 36:51 36:52
39:68 39:69 39:70 40:16 40:17 45:26 45:27 50:20 50:22 50:30
56:1 56:7 56:10 57:12 57:13 56:88 69:19 69:25 75:1 75:2
78:17 78:18 79:34 80:33 99:6 2:25 3:15 3:133 4:57 9:72
31:13 31:16 31:20 31:22 31:27 17:36 17:37 29:8 46:15 2:83
2:177 2:215 2:267 2:271 2:274 3:92 4:8 4:9 4:29 4:32
4:135 5:2 5:13 5:54 6:151 6:152 7:199 9:60 9:103 13:20
13:21 13:25 16:97 17:34 17:35 23:8 24:30 25:67 26:88 28:77
29:69 30:38 31:4 33:35 35:29 39:9 39:10 39:18 41:33 42:36
42:38 47:7 47:17 49:6 49:15 57:7 57:11 57:18 59:9 59:10
64:11 76:3 90:17 91:9 103:3
`.trim().split(/\s+/);

  const CACHE_KEY = "myDeenDailyQuranVerses_v1";
  const API = "https://api.alquran.cloud/v1";

  function getKenyaDay() {
    const parts = new Intl.DateTimeFormat("en-GB", {
      timeZone: "Africa/Nairobi",
      year: "numeric",
      month: "2-digit",
      day: "2-digit"
    }).formatToParts(new Date());

    const p = {};
    parts.forEach(x => p[x.type] = x.value);

    const today = Date.UTC(+p.year, +p.month - 1, +p.day);
    const first = Date.UTC(+p.year, 0, 1);

    return Math.floor((today - first) / 86400000) % 365;
  }

  function showVerse(verses) {
    const verse = verses[getKenyaDay()];

    const arabic = document.getElementById("dailyVerseArabic");
    const english = document.getElementById("dailyVerseTranslation");
    const reference = document.getElementById("dailyVerseReference");

    if (!arabic || !english || !reference) {
      console.error("Daily Quran Verse display elements missing.");
      return;
    }

    arabic.textContent = verse.arabic;
    english.textContent = "“" + verse.translation + "”";
    reference.textContent = "(" + verse.surah + " " + verse.reference + ")";
  }

  async function downloadVerses() {
    const surahs = [...new Set(
      references.map(ref => Number(ref.split(":")[0]))
    )];

    const collected = {};

    for (let i = 0; i < surahs.length; i += 4) {
      const group = surahs.slice(i, i + 4);

      await Promise.all(group.map(async number => {
        const response = await fetch(
          `${API}/surah/${number}/editions/quran-uthmani,en.sahih`
        );

        if (!response.ok) {
          throw new Error("Download failed for Surah " + number);
        }

        const result = await response.json();

        if (result.code !== 200 || !Array.isArray(result.data)) {
          throw new Error("Invalid Quran data for Surah " + number);
        }

        const arabic = result.data[0];
        const english = result.data[1];

        const englishMap = new Map(
          english.ayahs.map(a => [a.numberInSurah, a.text])
        );

        arabic.ayahs.forEach(a => {
          const ref = number + ":" + a.numberInSurah;

          if (references.includes(ref)) {
            collected[ref] = {
              arabic: a.text,
              translation: englishMap.get(a.numberInSurah),
              surah: arabic.englishName,
              reference: ref
            };
          }
        });
      }));
    }

    const complete = references.map(ref => {
      const verse = collected[ref];

      if (!verse || !verse.arabic || !verse.translation) {
        throw new Error("Missing verse: " + ref);
      }

      return verse;
    });

    if (complete.length !== 365) {
      throw new Error("The collection is not complete.");
    }

    localStorage.setItem(CACHE_KEY, JSON.stringify(complete));
    return complete;
  }

  async function startDailyVerse() {
    try {
      const saved = localStorage.getItem(CACHE_KEY);

      if (saved) {
        const verses = JSON.parse(saved);

        if (Array.isArray(verses) && verses.length === 365) {
          showVerse(verses);
          return;
        }
      }

      const verses = await downloadVerses();
      showVerse(verses);

    } catch (error) {
      console.error("Daily Quran Verse error:", error);
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", startDailyVerse);
  } else {
    startDailyVerse();
  }

})();
