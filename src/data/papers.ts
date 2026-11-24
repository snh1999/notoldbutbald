import type { Paper } from './types';

export const papers: Paper[] = [
  {
    title:
      'Handling Incomplete Multimodal Data in ASD Diagnosis: A Masked Autoencoder Approach with Sex-Stratified Fusion',
    year: 2026,
    isPublished: true,
    venue: 'Brain and Behavior, 16(11)',
    authors: ['Jarin Alam Prity', 'Sahriar Nur Nahin', 'Ahmad Wasim Wardak', 'Md. Mahfujul Hasan'],
    url: 'https://doi.org/10.1002/brb3.71904',
  },
  {
    title:
      'Zero-Shot Cognitive Integration for Multimodal Research Data: A Unified Framework for Semantic Fusion, Graceful Degradation, and Cross-Domain Generalization',
    year: 2027,
    isPublished: true,
    venue:
      'Cognitive Data Systems for Next-Generation Research Infrastructures, IGI Global Scientific Publishing (201–234)',
    authors: ['Jarin Alam Prity', 'Ahmad Wasim Wardak', 'Akif Mahdi', 'Sahriar Nur Nahin'],
    url: 'https://doi.org/10.4018/979-8-2600-1227-7.ch006',
  },
  {
    title: 'FedArch: A Unified Framework for Advanced Federated Learning Architectures',
    year: 2026,
    isPublished: true,
    venue:
      '2026 IEEE 2nd International Conference on Quantum Photonics, Artificial Intelligence & Networking (QPAIN)',
    authors: [
      'Jarin Alam Prity',
      'Shrimoti Pritela Rani Das',
      'Sahriar Nur Nahin',
      'Popy Rani Boidya',
      'Sanjeda Akter Lily',
    ],
    url: 'https://doi.org/10.1109/QPAIN69676.2026.11545690',
  },
  {
    title: 'An End to End System for Online Handwritten Bangla Character Recognition',
    year: 2022,
    isPublished: false,
    venue: 'Undergraduate Thesis, Islamic University of Technology',
    authors: ['Sahriar Nur Nahin', 'Kazi Fahim Imam', 'Nabil Rahman', 'Anika Tasnim'],
    skills: ['python'],
  },
];

/** Papers tagged with the skill, shown under the papers section of a result. */
export function papersForSkill(slug: string): Paper[] {
  return papers.filter((paper) => paper.skills?.includes(slug));
}
