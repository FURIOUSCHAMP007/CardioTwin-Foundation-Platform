/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { PatientProfile } from './types';

/**
 * Custom physiological simulation engine representing the causal drug action rules of CardioTwin (Phases 7 & 8)
 * Compares current active medicines against baseline profile to calculate dynamic trajectory projections (t+30, t+90, t+365).
 */
export function simulatePatientMetrics(
  basePatient: PatientProfile,
  simmedMeds: { sglt2i: boolean; arni: boolean; betaBlocker: boolean; mra: boolean; loopDiuretic: boolean }
) {
  // Deep clone baseline metrics
  const sim = { ...basePatient };
  
  // Calculate reverse-remodeling multiplier based on medication changes relative to patient's baseline
  let efMultiplier = 1.0;
  let bnpMultiplier = 1.0;
  let volumeReduction = 0; // mL reduction in LVEDV
  let potassiumShift = 0; // mEq/L
  let creatinineShift = 0; // mg/dL
  let hrAdjustment = 0; // bpm
  
  // SGLT2i Effects (DAPA-HF / EMPEROR-Reduced)
  if (simmedMeds.sglt2i && !basePatient.medications.sglt2i) {
    efMultiplier += 0.08; // ~2% absolute increase
    bnpMultiplier *= 0.82; // 18% decline
    volumeReduction += 8;
  } else if (!simmedMeds.sglt2i && basePatient.medications.sglt2i) {
    efMultiplier -= 0.08;
    bnpMultiplier /= 0.82;
    volumeReduction -= 8;
  }

  // ARNI Effects (PARADIGM-HF / PROVE-HF)
  if (simmedMeds.arni && !basePatient.medications.arni) {
    efMultiplier += 0.16; // ~4% absolute increase
    bnpMultiplier *= 0.70; // 30% decline
    volumeReduction += 18;
    creatinineShift += 0.05; // slight initial bump
  } else if (!simmedMeds.arni && basePatient.medications.arni) {
    efMultiplier -= 0.16;
    bnpMultiplier /= 0.70;
    volumeReduction -= 18;
    creatinineShift -= 0.05;
  }

  // Beta-Blocker Effects (COPERNICUS / MERIT-HF)
  if (simmedMeds.betaBlocker && !basePatient.medications.betaBlocker) {
    efMultiplier += 0.12; // ~3% absolute increase
    bnpMultiplier *= 0.85; // 15% decline
    volumeReduction += 12;
    hrAdjustment -= 12; // HR reduction
  } else if (!simmedMeds.betaBlocker && basePatient.medications.betaBlocker) {
    efMultiplier -= 0.12;
    bnpMultiplier /= 0.85;
    volumeReduction -= 12;
    hrAdjustment += 12;
  }

  // MRA Effects (EMPHASIS-HF / RALES)
  if (simmedMeds.mra && !basePatient.medications.mra) {
    efMultiplier += 0.05; // ~1% absolute increase
    bnpMultiplier *= 0.90; // 10% decline
    volumeReduction += 5;
    potassiumShift += 0.4; // crucial safety metric
    creatinineShift += 0.1;
  } else if (!simmedMeds.mra && basePatient.medications.mra) {
    efMultiplier -= 0.05;
    bnpMultiplier /= 0.90;
    volumeReduction -= 5;
    potassiumShift -= 0.4;
    creatinineShift -= 0.1;
  }

  // Loop Diuretics (Decongestion only, little effect on remodeling/survival)
  if (simmedMeds.loopDiuretic && !basePatient.medications.loopDiuretic) {
    bnpMultiplier *= 0.85; // rapid transient decongestion decrease
    potassiumShift -= 0.3; // wasting effect
  } else if (!simmedMeds.loopDiuretic && basePatient.medications.loopDiuretic) {
    bnpMultiplier /= 0.85;
    potassiumShift += 0.3;
  }

  // Apply caps to physiological limits
  const finalEF = Math.min(75, Math.max(10, Math.round(basePatient.ejectionFraction * efMultiplier)));
  const finalBNP = Math.max(20, Math.round(basePatient.bnp * bnpMultiplier));
  const finalLVEDV = Math.max(80, Math.round(basePatient.lvedv - volumeReduction));
  const finalPotassium = Math.min(7.0, Math.max(2.5, Math.round((basePatient.potassium + potassiumShift) * 10) / 10));
  const finalCreatinine = Math.min(4.5, Math.max(0.4, Math.round((basePatient.creatinine + creatinineShift) * 10) / 10));
  const finalHR = Math.min(130, Math.max(45, basePatient.heartRate + hrAdjustment));

  // Compute 1-Year Cardiovascular Hospitalization and Mortality Probabilities (Causal Inference estimate)
  // Higher EF, lower BNP and lower LGE fibrosis improve survival
  const baseRiskScore = (3000 - finalEF * 35 + finalBNP * 0.4 + basePatient.lgeFibrosis * 15 + finalCreatinine * 200) / 1000;
  const hfHospitalizationRisk = Math.min(95, Math.max(2, Math.round(100 / (1 + Math.exp(-baseRiskScore + 1.5)))));
  const mortalityRisk = Math.min(85, Math.max(1, Math.round(100 / (1 + Math.exp(-baseRiskScore + 0.5)))));

  // Generate continuous time points: -12m, -6m, 0 (Current), +1m, +3m, +12m
  // In our model, future improvements happen gradually over 12 months.
  const simMonths = [-12, -6, 0, 1, 3, 12];
  const simEF = [
    basePatient.trajectory.ef[0],
    basePatient.trajectory.ef[1],
    basePatient.ejectionFraction,
    Math.round(basePatient.ejectionFraction + (finalEF - basePatient.ejectionFraction) * 0.3),
    Math.round(basePatient.ejectionFraction + (finalEF - basePatient.ejectionFraction) * 0.7),
    finalEF
  ];

  const simBNP = [
    basePatient.trajectory.bnp[0],
    basePatient.trajectory.bnp[1],
    basePatient.bnp,
    Math.round(basePatient.bnp + (finalBNP - basePatient.bnp) * 0.5),
    Math.round(basePatient.bnp + (finalBNP - basePatient.bnp) * 0.8),
    finalBNP
  ];

  const simLVEDV = [
    basePatient.trajectory.lvedv[0],
    basePatient.trajectory.lvedv[1],
    basePatient.lvedv,
    Math.round(basePatient.lvedv + (finalLVEDV - basePatient.lvedv) * 0.3),
    Math.round(basePatient.lvedv + (finalLVEDV - basePatient.lvedv) * 0.7),
    finalLVEDV
  ];

  const baseKidneyRisk = finalCreatinine > 1.5 ? 50 : 15;
  const simKidneyRisk = [
    basePatient.trajectory.kidneyRisk[0],
    basePatient.trajectory.kidneyRisk[1],
    basePatient.trajectory.kidneyRisk[2],
    Math.round(baseKidneyRisk + (finalCreatinine * 10)),
    Math.round(baseKidneyRisk + (finalCreatinine * 12)),
    Math.round(baseKidneyRisk + (finalCreatinine * 15))
  ];

  return {
    ejectionFraction: finalEF,
    bnp: finalBNP,
    lvedv: finalLVEDV,
    potassium: finalPotassium,
    creatinine: finalCreatinine,
    heartRate: finalHR,
    hfHospitalizationRisk,
    mortalityRisk,
    trajectory: {
      months: simMonths,
      ef: simEF,
      bnp: simBNP,
      lvedv: simLVEDV,
      kidneyRisk: simKidneyRisk
    }
  };
}

/**
 * A highly reliable, local React Markdown parser that outputs fully styled semantic elements
 * to guarantee robust visual separation, lists, and highlighting.
 */
export function parseMarkdown(text: string): React.ReactNode {
  if (!text) return null;

  const lines = text.split('\n');
  return React.createElement(
    'div',
    { className: 'space-y-3 font-sans text-slate-700 text-sm leading-relaxed' },
    lines.map((line, idx) => {
      // Headers
      if (line.startsWith('### ')) {
        return React.createElement(
          'h4',
          { key: idx, className: 'text-base font-semibold text-navy-900 mt-4 border-b border-slate-100 pb-1 font-display' },
          line.replace('### ', '')
        );
      }
      if (line.startsWith('## ')) {
        return React.createElement(
          'h3',
          { key: idx, className: 'text-lg font-bold text-navy-900 mt-5 font-display' },
          line.replace('## ', '')
        );
      }
      if (line.startsWith('# ')) {
        return React.createElement(
          'h2',
          { key: idx, className: 'text-xl font-extrabold text-navy-900 mt-6 mb-2 font-display' },
          line.replace('# ', '')
        );
      }

      // Blockquotes or Info boxes
      if (line.startsWith('> ') || line.startsWith('* ')) {
        const cleanText = line.substring(2);
        
        if (line.startsWith('> ')) {
          return React.createElement(
            'blockquote',
            { key: idx, className: 'border-l-4 border-med-blue bg-med-light/40 px-3 py-2 rounded text-xs text-navy-800 my-2 italic' },
            parseInlineStyles(cleanText)
          );
        }

        // Bullet points
        return React.createElement(
          'div',
          { key: idx, className: 'flex items-start space-x-2 pl-2' },
          React.createElement('span', { className: 'text-med-blue mt-1.5 text-xs' }, '■'),
          React.createElement('p', { className: 'flex-1' }, parseInlineStyles(cleanText))
        );
      }

      // Horizontal Rule
      if (line.trim() === '---') {
        return React.createElement('hr', { key: idx, className: 'border-slate-100 my-4' });
      }

      // Regular paragraph
      if (line.trim() === '') return null;

      return React.createElement(
        'p',
        { key: idx, className: 'text-slate-700' },
        parseInlineStyles(line)
      );
    })
  );
}

// Parses **bold** elements inline
function parseInlineStyles(text: string): React.ReactNode[] {
  const parts = text.split(/(\*\*.*?\*\*)/g);
  return parts.map((part, index) => {
    if (part.startsWith('**') && part.endsWith('**')) {
      return React.createElement(
        'strong',
        { key: index, className: 'font-semibold text-navy-900 font-sans' },
        part.slice(2, -2)
      );
    }
    return part;
  });
}
