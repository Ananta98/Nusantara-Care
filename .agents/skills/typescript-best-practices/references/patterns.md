# TypeScript Patterns — Nusantara Care

Contoh implementasi untuk setiap aturan pada `SKILL.md` (diadaptasi dari `cursor/plugins/pstack/skills/typescript-best-practices/references/patterns.md`).

---

## 1. Strong Variable Typing & Branded Types

Gunakan branded types dengan pola `& { readonly __brand: "X" }` dan nama variabel spesifik domain agar `UserId`, `SessionId`, dan `MessageId` tidak pernah tertukar saat dipanggil.

```ts
import { z } from "zod";

export type UserId = string & { readonly __brand: "UserId" };
export type SessionId = string & { readonly __brand: "SessionId" };
export type MessageId = string & { readonly __brand: "MessageId" };

const uuidSchema = z.string().uuid();

export function isSessionId(input: string): input is SessionId {
  return uuidSchema.safeParse(input).success;
}

export function parseSessionId(input: string): SessionId {
  if (!isSessionId(input)) {
    throw new Error(`Invalid session id: ${input}`);
  }
  return input;
}

// Don't: nama generik + primitif mentah mudah tertukar
// deleteSession(id1: string, id2: string)

// Do: strong type + nama variabel eksplisit + object args
export async function deleteChatSession(params: {
  sessionId: SessionId;
  ownerUserId: UserId;
}): Promise<void> {
  const { sessionId, ownerUserId } = params;
  // Compiler mencegah tertukarnya sessionId dengan ownerUserId
  void sessionId;
  void ownerUserId;
}
```

---

## 2. Discriminated Unions (No Optional-Field Bags)

Model state UI atau hasil operasi dengan discriminant `kind` sehingga kombinasi state mustahil tidak dapat dibuat.

```ts
// Don't: boolean + optional fields mengizinkan state kontradiktif
type BadChatState = {
  loading: boolean;
  messages?: ChatMessage[];
  error?: string;
};

// Do: hanya state valid yang mungkin direpresentasikan
type ChatLoadState =
  | { kind: "idle" }
  | { kind: "loading" }
  | { kind: "ready"; sessionTitle: string; messages: readonly ChatMessage[] }
  | { kind: "error"; errorMessage: string };
```

---

## 3. Constructive Modeling & Simplest Total Type

Bentuk tipe agar nilai ilegal tidak dapat dikonstruksi, tetapi gunakan `NonEmpty<T>` hanya ketika tipe `T[]` memaksa `!` atau cast.

```ts
export type NonEmpty<T> = readonly [T, ...T[]];

export const isNonEmpty = <T>(items: readonly T[]): items is NonEmpty<T> =>
  items.length > 0;

// Total pada T[] biasa — tidak perlu NonEmpty
export function countMessages(messages: readonly ChatMessage[]): number {
  return messages.length;
}

// Membutuhkan elemen pertama — gunakan NonEmpty agar tidak memakai `!`
export function getLatestSession(sessions: NonEmpty<ChatSessionSummary>): ChatSessionSummary {
  return sessions[0];
}
```

---

## 4. `unknown` over `any` & Zod Schema-First (`z.infer`)

Data eksternal (request HTTP, respons API, `JSON.parse`, `process.env`) selalu bertipe `unknown`. Validasi sekali dengan Zod dan infer tipenya.

```ts
import { z } from "zod";

export const registerInputSchema = z.object({
  full_name: z.string().trim().min(2, "Nama minimal 2 karakter").max(100),
  email: z.string().trim().email("Format email tidak valid"),
  password: z.string().min(6, "Password minimal 6 karakter").max(72),
});

export type RegisterInput = z.infer<typeof registerInputSchema>;

export function parseRegisterInput(rawPayload: unknown): RegisterInput {
  return registerInputSchema.parse(rawPayload);
}
```

Jika tipe didefinisikan lebih dulu, anotasi validator dengan `z.ZodType<T>` agar compiler menolak schema yang tidak lengkap:

```ts
export type SourceCitation = {
  title: string;
  reference: string;
};

export const sourceCitationSchema: z.ZodType<SourceCitation> = z.object({
  title: z.string().min(1),
  reference: z.string().min(1),
});
```

---

## 5. No `as` Casts & `satisfies` over `as`

Hindari `as` yang membungkam compiler. Gunakan `satisfies` agar tipe tervalidasi tanpa menghilangkan literal type.

```ts
type EmergencyHotline = {
  readonly label: string;
  readonly dialNumber: string;
};

// Don't: melebarkan tipe & tidak menjaga literal key
// const HOTLINES = { ... } as Record<string, EmergencyHotline>;

// Do: memvalidasi bentuk sekaligus mempertahankan literal keys
export const EMERGENCY_HOTLINES = {
  ambulancePrimary: { label: "Ambulans Kemenkes", dialNumber: "119" },
  ambulanceAlt: { label: "Ambulans", dialNumber: "118" },
  nationalEmergency: { label: "Darurat Nasional", dialNumber: "112" },
  mentalHealth: { label: "SEJIWA", dialNumber: "119 ext 8" },
} as const satisfies Record<string, EmergencyHotline>;
```

---

## 6. Narrowing Hierarchy & Exhaustiveness Check

Urutan narrowing: Discriminant `switch`/`if` > `in` > `typeof`/`instanceof` > honest type guard > `as` (terakhir, hanya pasca-validasi).

Selalu tambahkan exhaustiveness check dengan `never`:

```ts
export type FeedbackValue = "up" | "down" | null;

export function getFeedbackLabel(feedbackValue: FeedbackValue): string {
  switch (feedbackValue) {
    case "up":
      return "Membantu";
    case "down":
      return "Kurang Tepat";
    case null:
      return "Belum dinilai";
    default: {
      const _exhaustive: never = feedbackValue;
      return _exhaustive;
    }
  }
}
```

---

## 7. Schema-Derived Types & Object Args

Gunakan utility types (`Pick`, `Omit`, `ReturnType`, `Parameters`, `Awaited`) alih-alih menduplikasi interface:

```ts
export type UserProfileDto = {
  id: UserId;
  full_name: string;
  email: string;
  role: "user" | "admin";
  disclaimer_accepted_at: string | null;
};

export type PublicProfilePreview = Pick<UserProfileDto, "id" | "full_name" | "email">;
```

Gunakan object arguments untuk fungsi dengan beberapa parameter agar self-documenting dan tahan salah urutan:

```ts
export async function updateMessageFeedback(params: {
  messageId: MessageId;
  ownerUserId: UserId;
  feedbackValue: FeedbackValue;
}): Promise<void> {
  void params;
}
```
