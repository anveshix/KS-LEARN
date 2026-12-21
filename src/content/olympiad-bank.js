// Original, compact practice blueprints. These are NOT official examination papers.
import { L } from '../core/i18n.js';
export const DOMAINS = ['mental_ability', 'math', 'science', 'language'];
export const DOMAIN_LABEL = {
  mental_ability: L('Reasoning', 'तर्क'), math: L('Mathematics', 'गणित'),
  science: L('Science / EVS', 'विज्ञान / पर्यावरण'), language: L('Reading', 'पठन'),
};
export const TOPICS = {
  number_series: { domain: 'mental_ability', label: L('Number patterns', 'संख्या क्रम'), exams: ['JNVST', 'Netarhat', 'IMO'] },
  odd_one_out: { domain: 'mental_ability', label: L('Odd one out', 'अलग संख्या'), exams: ['JNVST', 'Netarhat', 'IMO'] },
  mirror_image: { domain: 'mental_ability', label: L('Mirror direction', 'दर्पण में दिशा'), exams: ['JNVST', 'Netarhat'] },
  shape_pattern: { domain: 'mental_ability', label: L('Shape patterns', 'आकृति क्रम'), exams: ['JNVST', 'Netarhat'] },
  place_value: { domain: 'math', label: L('Place value', 'स्थानीय मान'), exams: ['JNVST', 'CHS', 'IMO'] },
  word_problem_ratio: { prerequisite: { skill: 'm.tables', topic: 'equal_groups' }, domain: 'math', label: L('Equal share word problems', 'बराबर बाँटने के प्रश्न'), exams: ['JNVST', 'Netarhat', 'IMO'] },
  data_reading: { prerequisite: { skill: 'm.sub3', topic: 'place_value' }, domain: 'math', label: L('Reading data', 'आँकड़े पढ़ना'), exams: ['JNVST', 'CHS', 'IMO'] },
  equal_groups: { domain: 'math', label: L('Equal groups', 'समान समूह'), exams: ['JNVST', 'Netarhat', 'CHS', 'IMO'] },
  perimeter: { prerequisite: { skill: 'm.add3', topic: 'place_value' }, domain: 'math', label: L('Perimeter', 'परिमाप'), exams: ['JNVST', 'Netarhat', 'CHS', 'IMO'] },
  plant_needs: { domain: 'science', label: L('Plant investigation', 'पौधों की जाँच'), exams: ['NSO', 'CHS'] },
  shadows: { domain: 'science', label: L('Light and shadows', 'प्रकाश और परछाईं'), exams: ['NSO', 'CHS'] },
  reading_inference: { domain: 'language', label: L('Reading clues', 'पठन संकेत'), exams: ['IEO', 'JNVST', 'CHS'] },
  vocabulary: { domain: 'language', label: L('Words in context', 'संदर्भ में शब्द'), exams: ['IEO', 'CHS'] },
};
export const topicsFor = domain => Object.keys(TOPICS).filter(id => TOPICS[id].domain === domain);
