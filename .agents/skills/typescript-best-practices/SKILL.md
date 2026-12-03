---
name: typescript-best-practices
description: >-
  TypeScript best practices with strong typing, domain-specific variable naming,
  branded IDs, Zod schema-first validation, discriminated unions, and safe
  narrowing. Use when reading, writing, reviewing, or refactoring any .ts or
  .tsx file.
---

# TypeScript Best Practices (Strong Typing & Safety)

Adapted from `cursor/plugins/pstack/skills/typescript-best-practices` and tailored for **Nusantara Care** (TypeScript `strict: true` + Zod + Express + React).

## Core Principle: Strong Typing & Semantic Variable Naming

Gunakan **strong type** pada setiap variabel, parameter, nilai kembali (*return type*), dan state agar kesalahan tertangkap saat kompilasi (*compile time*), bukan saat runtime:

- **Nama variabel harus mencerminkan tipe dan makna domainnya:** Hindari nama generik seperti `data`, `item`, `res`, `val`, `id`. Gunakan nama yang selaras dengan strong type-nya, misalnya `validatedSessionId: SessionId`, `authenticatedUser: AuthUser`, `emergencyResult: EmergencyDetectionResult`, `chatSubmitState: ChatSubmitState`.
- **Anote batas fungsi & variabel non-trivial secara eksplisit:** Selalu tulis tipe eksplisit untuk parameter fungsi, *return type* fungsi publik/service/hook, state React (`useState<ChatFetchState>`), serta koleksi kosong (`const citations: SourceCitation[] = []`).
- **Validasi sekali di batas (*boundary*), percaya penuh pada tipe di dalam:** Parse input eksternal (`req.body`, `req.params`, `req.query`, respons API, `process.env`, hasil query DB) menggunakan **Zod** menjadi tipe domain yang kuat.

---

## Rules Summary

| Rule | Summary |
|---|---|
| **Strong variable typing & naming** | Pasangkan nama variabel spesifik domain dengan strong type (`UserId`, `SessionId`, `MessageId`, `AuthUser`) agar ID atau struktur berbeda tidak pernah tertukar. |
| **Discriminated unions** | Model state/varian dengan literal discriminant `kind` (atau `status`) sehingga *impossible states* tidak bisa direpresentasikan. Hindari tumpukan boolean + optional fields (`{ loading, data?, error? }`). |
| **Branded types** | Brand primitif dengan `& { readonly __brand: "X" }` (mis. `UserId`, `SessionId`, `MessageId`) agar string mentah tidak tertukar. Brand hanya dibuat lewat parser/type guard terverifikasi (`input is SessionId`), **bukan** `as`. |
| **Constructive modeling** | Bentuk tipe agar nilai ilegal tidak dapat dibuat: `[T, ...T[]]` untuk non-empty, `[T, T][]` untuk pasangan, `{ start: Date; durationMs: number }` untuk rentang waktu. |
| **Simplest total type** | Pertahankan `T[]` selama semua operasi bersifat total. Perkuat ke `NonEmpty<T>` hanya saat tipe longgar memaksa `!`, cast `as`, atau throw `"should never happen"`. |
| **`unknown` over `any`** | Dilarang menggunakan `any`. Semua data eksternal bertipe `unknown` dan wajib di-parse/narrow sebelum dipakai. |
| **Schemas before guards (Zod)** | Gunakan **Zod** sebagai *single source of truth* untuk validasi runtime dan infer tipe TypeScript dengan `z.infer<typeof Schema>`. Jangan menduplikasi interface dan type guard manual yang bisa drift. |
| **No `as` casts** | Setiap `as` adalah potensi runtime crash. Jangan cast data tak tervalidasi; gunakan parsing Zod, narrowing, atau `satisfies`. |
| **Narrowing hierarchy** | Urutan prioritas: Discriminant `switch`/`if` > operator `in` > `typeof`/`instanceof` > user-defined type guard > `as` (hanya setelah verifikasi). |
| **Honest type guards** | Type guard (`isX` / `hasX`) wajib benar-benar memverifikasi seluruh klaim tipenya. Guard yang berbohong lebih berbahaya daripada `as`. |
| **Exhaustiveness check** | Selalu gunakan `const _exhaustive: never = x;` pada cabang `default` agar compiler error saat varian union baru ditambahkan. |
| **`satisfies` over `as`** | Gunakan `satisfies` untuk memvalidasi bentuk objek tanpa melebarkan (*widening*) literal type. |
| **Boundary validation** | Parse data eksternal sekali di titik masuk (*route validator / API client / env loader*). Jangan biarkan `Record<string, unknown>` bocor ke layer service/UI. |
| **Schema-derived types** | Gunakan `Pick`, `Omit`, `Parameters`, `ReturnType`, `Awaited`, `typeof`, dan `z.infer` sebelum membuat interface duplikat baru. |
| **Object args** | Untuk fungsi dengan 2+ parameter bertipe serupa (mis. beberapa `string` atau opsional), gunakan objek parameter ber-nama agar urutan argumen tidak tertukar. |
| **Real tests** | Uji dengan TypeScript test nyata (unit/integration) dan **Playwright** untuk UI/E2E. Jangan mock hal yang bisa dijalankan langsung secara lokal. |
| **Structured telemetry** | Gunakan structured logger dengan konteks ID yang jelas (tanpa membocorkan secret). Dilarang meninggalkan `console.log` di kode produksi. |

Contoh kode lengkap untuk setiap aturan tersedia di `references/patterns.md`.
