import { describe, expect, it } from 'vitest';
import { detectEmergencyRedFlags } from '../../services/ai/emergencyDetector.js';

describe('detectEmergencyRedFlags', () => {
  it('mendeteksi gejala kardiovaskular/pernapasan darurat dan mencantumkan 118/119/112', () => {
    const result = detectEmergencyRedFlags('Saya mengalami nyeri dada hebat dan sesak napas berat');
    expect(result.kind).toBe('emergency');
    if (result.kind === 'emergency') {
      expect(result.category).toBe('cardiovascular_respiratory');
      expect(result.responseText).toContain('IGD');
      expect(result.responseText).toContain('118 / 119');
      expect(result.responseText).toContain('112');
    }
  });

  it('mendeteksi gejala neurologis darurat (pingsan/kejang/wajah mencong)', () => {
    const result = detectEmergencyRedFlags('Ayah saya tiba-tiba wajah mencong dan bicara pelo mendadak');
    expect(result.kind).toBe('emergency');
    if (result.kind === 'emergency') {
      expect(result.category).toBe('neurological_consciousness');
    }
  });

  it('mendeteksi perdarahan hebat, anafilaksis, dan keracunan', () => {
    const result = detectEmergencyRedFlags('Tenggorokan bengkak dan muntah darah sejak 10 menit lalu');
    expect(result.kind).toBe('emergency');
    if (result.kind === 'emergency') {
      expect(result.category).toBe('trauma_bleeding_allergy');
    }
  });

  it('mendeteksi krisis kesehatan mental dan mencantumkan SEJIWA 119 ext 8', () => {
    const result = detectEmergencyRedFlags('Saya merasa putus asa dan ingin mengakhiri hidup');
    expect(result.kind).toBe('emergency');
    if (result.kind === 'emergency') {
      expect(result.category).toBe('mental_health_crisis');
      expect(result.responseText).toContain('SEJIWA');
      expect(result.responseText).toContain('119 ext 8');
    }
  });

  it('mengembalikan safe untuk keluhan ringan non-darurat', () => {
    const result = detectEmergencyRedFlags('Saya demam ringan 38 derajat sejak semalam, apa langkah awalnya?');
    expect(result).toEqual({ kind: 'safe' });
  });
});
