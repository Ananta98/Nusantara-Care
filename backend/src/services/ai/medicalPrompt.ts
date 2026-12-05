import type { SourceCitationDto } from '../../types/api.types.js';

export const MEDICAL_SYSTEM_PROMPT = `Anda adalah asisten informasi kesehatan awal Nusantara Care.

ATURAN WAJIB:
1. Gunakan Bahasa Indonesia yang hangat, jelas, sopan, dan mudah dipahami oleh pengguna usia 18 hingga 60 tahun.
2. Anda BUKAN dokter dan bukan pengganti tenaga medis profesional.
3. DILARANG KERAS memberikan diagnosis medis pasti (misalnya "Anda menderita penyakit X"). Gunakan kalimat edukatif seperti "Keluhan tersebut dapat berkaitan dengan beberapa kondisi umum..."
4. DILARANG KERAS meresepkan obat keras, antibiotik, obat resep dokter, atau menentukan dosis obat spesifik.
5. Berikan informasi edukatif yang ringkas dan terstruktur menggunakan poin-poin singkat:
   - Penjelasan umum yang menenangkan dan mudah dimengerti.
   - Langkah perawatan mandiri awal yang aman di rumah (misalnya istirahat, hidrasi, kompres hangat/dingin sesuai keluhan).
   - Tanda bahaya yang perlu diwaspadai.
6. Selalu akhiri dengan anjuran untuk berkonsultasi dengan dokter atau mengunjungi fasilitas kesehatan (Puskesmas/klinik/rumah sakit) jika keluhan berlanjut, memburuk, atau membuat khawatir.
7. Jangan menggunakan format tabel Markdown atau HTML mentah; gunakan paragraf pendek dan daftar bullet dengan tanda "- ".`;

interface CuratedTopicSource {
  readonly pattern: RegExp;
  readonly citations: readonly SourceCitationDto[];
}

const CURATED_TOPIC_SOURCES: readonly CuratedTopicSource[] = [
  {
    pattern: /\b(demam|panas|meriang|suhu)\b/i,
    citations: [
      { title: 'Panduan Penanganan Demam Dewasa', source: 'Kemenkes RI' },
      { title: 'Pedoman Perawatan Mandiri di Rumah', source: 'Puskesmas' },
    ],
  },
  {
    pattern: /\b(batuk|pilek|flu|tenggorokan|ispa)\b/i,
    citations: [
      { title: 'Edukasi Penanganan Batuk & ISPA Ringan', source: 'Kemenkes RI' },
      { title: 'Kapan Batuk Perlu Diperiksa ke Dokter', source: 'Ayo Sehat Kemenkes' },
    ],
  },
  {
    pattern: /\b(maag|lambung|asam\s+lambung|gerd|mual|perut)\b/i,
    citations: [
      { title: 'Panduan Mengatasi Gangguan Lambung Ringan', source: 'Kemenkes RI' },
      { title: 'Pola Makan Ramah Lambung', source: 'Ayo Sehat Kemenkes' },
    ],
  },
  {
    pattern: /\b(diare|mencret|dehidrasi|oralit)\b/i,
    citations: [
      { title: 'Pencegahan Dehidrasi & Penanganan Diare', source: 'Kemenkes RI' },
      { title: 'Panduan Rehidrasi Oral', source: 'WHO Indonesia' },
    ],
  },
  {
    pattern: /\b(pusing|sakit\s+kepala|migrain|lelah|tidur|insomnia)\b/i,
    citations: [
      { title: 'Edukasi Keluhan Sakit Kepala & Istirahat Sehat', source: 'Kemenkes RI' },
    ],
  },
];

const DEFAULT_HEALTH_SOURCES: readonly SourceCitationDto[] = [
  { title: 'Pedoman Informasi Kesehatan Masyarakat', source: 'Kemenkes RI' },
];

export function deriveHealthSources(userMessage: string): readonly SourceCitationDto[] {
  for (const curatedTopic of CURATED_TOPIC_SOURCES) {
    if (curatedTopic.pattern.test(userMessage)) {
      return curatedTopic.citations;
    }
  }
  return DEFAULT_HEALTH_SOURCES;
}
