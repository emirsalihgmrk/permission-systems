# 🔐 Permission Playground

RBAC ve ABAC'ı **canlı deneyerek** öğrenmek için interaktif bir oyun alanı.
Solda kuralları değiştirirsin, sağdaki kutular (Document / Project) anında kilitlenir
ya da açılır; alttaki konsol her dokunuşu **anlık pseudo-policy koduna** çevirir.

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
- Kilit gerekçeleri hem kutunun üstünde hem "Karar günlüğü"nde
- İki kutu aynı bağlamı paylaşır ama sahiplik özniteliği farklıdır — özniteliğin gücünü gösterir

## Kurulum

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # üretim derlemesi
```

## Yığın

Vite · React 19 · TypeScript · Zustand 5 (+ immer) · Framer Motion 12 · Tailwind CSS 4

## Klasör yapısı

```
src/
├── types.ts                  # Alan modeli: Role, Action, Policy, Decision…
├── stores/
│   ├── rbacStore.ts          # İzin matrisi + aktif rol
│   └── abacStore.ts          # Bağlam + POLICIES + evaluate()
├── lib/
│   ├── policyText.ts         # state → kod paneli satırları
│   └── demoData.ts           # Sahnedeki örnek kartlar
└── components/
    ├── TabBar.tsx
    ├── shared/               # İki sekmenin ortak parçaları
    │   ├── ResourceBox.tsx   # Sahne kutusu — saf prop'larla beslenir
    │   ├── LockOverlay.tsx   # 🔒 + gerekçeler
    │   ├── Card.tsx          # Düzenle / Sil butonlu öğe
    │   ├── CodePanel.tsx     # Canlı policy konsolu
    │   ├── Toggle.tsx
    │   └── Segmented.tsx
    ├── rbac/                 # RbacTab, RoleSwitcher, PermissionMatrix
    └── abac/                 # AbacTab, ContextControls, PolicyLog
```

## Mimari notlar

- **Tek gerçek kaynak store'lardır.** Bileşenler karar hesaplamaz; RBAC'ta matristen
  selector ile okur, ABAC'ta saf `evaluate(action, ctx)` fonksiyonunu çağırır.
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
- [ ] Kod paneline Shiki ile gerçek sözdizimi renklendirme
- [ ] Kullanıcının kendi ABAC kuralını ekleyebildiği "kural editörü"
- [ ] `evaluate()` için Vitest birim testleri
- [ ] URL'de paylaşılabilir state (senaryo linkleme)

## Lisans

MIT — dilediğin gibi kullan, öğren, çoğalt.
