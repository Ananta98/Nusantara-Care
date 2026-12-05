export type EmergencyCategory =
  | 'cardiovascular_respiratory'
  | 'neurological_consciousness'
  | 'trauma_bleeding_allergy'
  | 'mental_health_crisis';

export type EmergencyDetectionResult =
  | { readonly kind: 'safe' }
  | {
      readonly kind: 'emergency';
      readonly category: EmergencyCategory;
      readonly matchedPattern: string;
      readonly responseText: string;
    };

interface EmergencyRule {
  readonly category: EmergencyCategory;
  readonly pattern: RegExp;
  readonly label: string;
}

const EMERGENCY_RULES: readonly EmergencyRule[] = [
  // Kesehatan mental darurat
  {
    category: 'mental_health_crisis',
    pattern:
      /\b(bunuh\s+diri|ingin\s+mengakhiri\s+hidup|akhiri\s+hidup|menyakiti\s+diri\s+sendiri|melukai\s+diri\s+sendiri|tidak\s+ingin\s+hidup\s+lagi|pengen\s+mati|ingin\s+mati)\b/i,
    label: 'krisis kesehatan mental',
  },
  // Kardiovaskular / pernapasan
  {
    category: 'cardiovascular_respiratory',
    pattern:
      /\b(nyeri\s+dada\s+(hebat|berat|menusuk|tertekan|menjalar)|dada\s+terasa\s+tertekan|sesak\s+napas\s+(berat|hebat|parah)|tidak\s+bisa\s+bernapas|susah\s+bernapas\s+parah|napas\s+terengah|bibir\s+(membiru|biru)|kuku\s+(membiru|biru))\b/i,
    label: 'gawat darurat kardiovaskular atau pernapasan',
  },
  // Neurologis / kesadaran
  {
    category: 'neurological_consciousness',
    pattern:
      /\b(pingsan|tidak\s+sadarkan\s+diri|hilang\s+kesadaran|kejang|wajah\s+mencong|muka\s+mencong|bicara\s+pelo\s+mendadak|lumpuh\s+mendadak|separuh\s+badan\s+lemas\s+mendadak|tangan\s+kaki\s+lemas\s+sebelah)\b/i,
    label: 'gawat darurat neurologis atau kesadaran',
  },
  // Trauma / perdarahan / alergi berat / keracunan
  {
    category: 'trauma_bleeding_allergy',
    pattern:
      /\b(perdarahan\s+(hebat|berat|tidak\s+berhenti|tak\s+berhenti)|darah\s+tidak\s+berhenti|muntah\s+darah|batuk\s+darah\s+banyak|bengkak\s+(tenggorokan|wajah|lidah|bibir)|anafilaksis|alergi\s+berat|keracunan|overdosis)\b/i,
    label: 'gawat darurat perdarahan, alergi berat, atau keracunan',
  },
];

function buildEmergencyResponse(category: EmergencyCategory): string {
  if (category === 'mental_health_crisis') {
    return [
      'PERINGATAN DARURAT: Anda tidak sendirian, dan kondisi yang Anda alami memerlukan bantuan segera dari tenaga profesional.',
      '- Segera hubungi layanan konseling darurat SEJIWA di 119 ext 8 atau layanan darurat 112 / 118 / 119.',
      '- Segera datangi IGD rumah sakit terdekat atau hubungi anggota keluarga maupun orang terdekat yang dapat menemani Anda sekarang.',
      '- Jangan menunda mencari pertolongan langsung.',
    ].join('\n');
  }

  return [
    'PERINGATAN DARURAT MEDIS: Gejala yang Anda sebutkan dapat merupakan kondisi gawat darurat yang memerlukan penanganan medis segera.',
    '- Segera menuju IGD rumah sakit terdekat.',
    '- Atau segera hubungi layanan ambulans dan darurat: 118 / 119 (Ambulans Kemenkes) atau 112 (Darurat Nasional).',
    '- Jangan menunda pertolongan medis dengan perawatan rumahan.',
  ].join('\n');
}

export function detectEmergencyRedFlags(rawMessage: string): EmergencyDetectionResult {
  const normalizedMessage = rawMessage.replace(/\s+/g, ' ').trim();
  if (normalizedMessage.length === 0) {
    return { kind: 'safe' };
  }

  for (const emergencyRule of EMERGENCY_RULES) {
    if (emergencyRule.pattern.test(normalizedMessage)) {
      return {
        kind: 'emergency',
        category: emergencyRule.category,
        matchedPattern: emergencyRule.label,
        responseText: buildEmergencyResponse(emergencyRule.category),
      };
    }
  }

  return { kind: 'safe' };
}
