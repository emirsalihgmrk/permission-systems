# 🔐 Permission Playground

RBAC ve ABAC'ı **canlı deneyerek** öğrenmek için interaktif bir oyun alanı.
Solda kuralları değiştirirsin, sağdaki kutular (Document / Project) anında kilitlenir
ya da açılır; alttaki konsol her dokunuşu **anlık pseudo-policy koduna** çevirir.

**🌐 Canlı demo:** https://permission-systems.vercel.app

> Backend yok, veritabanı yok — tüm state tarayıcıda, Zustand ile yönetilir.

## Neler var?

**RBAC sekmesi**

- Rol × aksiyon izin matrisi (Admin / Editor / Viewer × read / write / delete), kaynak başına ayrı
- Aktif rol seçici: sahne o rolün gözünden çizilir
- `read` yoksa kutuya yayla inen 🔒 kilit; `write` yoksa "Düzenle", `delete` yoksa "Sil" pasif
- Matristen türetilen canlı `policy.pseudo` konsolu

**ABAC sekmesi**

- Bağlam kontrolleri: saat kaydırıcısı (mesai 09–18), IP konumu (Ofis / Dışarı), Document sahipliği
- Gerçekçi bir karar motoru: **deny-override** + **default-deny** (`evaluate()` saf fonksiyondur)
- **Kural editörü:** kendi kuralını (aksiyon + etki + koşullar) ekle/sil, "varsayılana dön"
- Kilit gerekçeleri hem kutunun üstünde hem "Karar günlüğü"nde
- İki kutu aynı bağlamı paylaşır ama sahiplik özniteliği farklıdır — özniteliğin gücünü gösterir

**Ortak**

- **🔗 Bağlantıyı kopyala:** tüm sahne (matris + rol + bağlam + özel kurallar) URL'de paylaşılır
- Kod paneli **Shiki** ile tokenize edilir; özel gramer + tema token'ları anlamsal renklere boyar

## Kurulum

```bash
npm install
npm run dev       # http://localhost:5173
npm run build     # üretim derlemesi
npm run test:run  # birim testleri (Vitest)
```

## Yığın

Vite · React 19 · TypeScript · Zustand 5 (+ immer) · Framer Motion 12 · Tailwind CSS 4 · Shiki 4 · Vitest 4

## Klasör yapısı

```
src/
├── types.ts                  # Alan modeli: Role, Action, Rule, Condition, Decision…
├── stores/
│   ├── rbacStore.ts          # İzin matrisi + aktif rol
│   └── abacStore.ts          # Bağlam + kurallar + DEFAULT_RULES + evaluate()
├── lib/
│   ├── conditions.ts         # Serileştirilebilir koşul motoru: matchesRule, workingHours
│   ├── policyText.ts         # state → pseudo-policy metni (Shiki'ye girdi)
│   ├── highlighter.ts        # Shiki singleton (dinamik import)
│   ├── policyGrammar.ts      # Pseudo-policy için TextMate grameri
│   ├── policyTheme.ts        # Scope → anlamsal renk teması
│   ├── shareState.ts         # URL encode/decode + hydrate
│   └── demoData.ts           # Sahnedeki örnek kartlar
└── components/
    ├── TabBar.tsx
    ├── ShareButton.tsx       # 🔗 durumu URL'ye yazar + panoya kopyalar
    ├── shared/               # İki sekmenin ortak parçaları
    │   ├── ResourceBox.tsx   # Sahne kutusu — saf prop'larla beslenir
    │   ├── LockOverlay.tsx   # 🔒 + gerekçeler
    │   ├── Card.tsx          # Düzenle / Sil butonlu öğe
    │   ├── CodePanel.tsx     # Shiki ile renklenen canlı konsol
    │   ├── Toggle.tsx
    │   └── Segmented.tsx
    ├── rbac/                 # RbacTab, RoleSwitcher, PermissionMatrix
    └── abac/                 # AbacTab, ContextControls, RuleEditor, PolicyLog
```

## Mimari notlar

- **Tek gerçek kaynak store'lardır.** Bileşenler karar hesaplamaz; RBAC'ta matristen
  selector ile okur, ABAC'ta saf `evaluate(action, ctx, rules)` fonksiyonunu çağırır.
- **Kurallar veri, fonksiyon değil.** Her `Rule` serileştirilebilir `Condition[]` taşır;
  bu yüzden kullanıcı formla kural üretebilir ve kurallar URL'de paylaşılabilir.
- **`ResourceBox` hangi sekmede olduğunu bilmez.** `canRead / canWrite / canDelete /
lockReasons` prop'larıyla beslenir; iki model de aynı sahneyi paylaşır.
- **Renkler bilgi taşır:** yeşil `allow`, gül `deny`, kehribar "eşleşen kural yok".
  Yapısal vurgular (sekme, seçim) çivit mavisidir ve kararlarla karışmaz.

## Denemelik üç senaryo

1. RBAC'ta **Viewer**'a geç → Project baştan kilitli. Matristen `Viewer · Project · read`'i aç.
2. ABAC'ta saati **22:00**'ye çek → yazma "mesai dışı" gerekçesiyle kapanır.
3. ABAC'ta **Dışarı + sahiplik kapalı** → Document için hiçbir kural eşleşmez;
   konsolda `∅ varsayılan: reddet` satırını yakala.

## Yol haritası

- [x] Faz 1–4 · State katmanı, sekmeler, RBAC etkileşimi, kilit animasyonları
- [x] Faz 5–7 · Canlı kod paneli, ABAC motoru, karar günlüğü
- [x] Kod paneline Shiki ile gerçek sözdizimi renklendirme
- [x] Kullanıcının kendi ABAC kuralını ekleyebildiği "kural editörü"
- [x] `evaluate()` için Vitest birim testleri
- [x] URL'de paylaşılabilir state (senaryo linkleme)

## Lisans

MIT — dilediğin gibi kullan, öğren, çoğalt.
