// node test-chart-facts.mjs — cases from the digest of 2026-12-26
import assert from 'assert';
import { buildCorpus, numbersIn, rejectEffect, valueHasEvidence } from './chart-facts.js';
import { checkBrief } from './chart-agent.js';

const trump = buildCorpus({ content_no: 'Verdien har stupt med 8,5 milliarder dollar i år, tilsvarende 84,5 milliarder kroner. Bitcoin-kursen er nesten halvert siden starten av året og ligger nå rundt 50.000 dollar. Valgkampen i 2024.' });
const parcels = buildCorpus({ content_no: 'Minst 35 000 pakker kommer hver dag, rundt 24 i minuttet.' }, 'In August 2026, 1.1 million small parcels arrived, up from 700,000 parcels in August 2025. It raised $200 million.');
const brief = (o) => ({ type: 'ratioBars', title: 'Test', unit: '', ...o });

assert.deepEqual(numbersIn('35 000 pakker og 1,1 millioner', 'no').map((n) => n.value), [35000, 1100000]);
assert.deepEqual(numbersIn('$8.5 billion, 35,000 and 0.206 percent', 'en').map((n) => n.value), [8.5e9, 35000, 0.206]);
assert.equal(numbersIn('2024 tokens', 'no')[0].value, 2024);
assert.equal(valueHasEvidence({ value: 8.5, unit: 'mrd. dollar', quote: 'stupt med 8,5 milliarder dollar i år' }, trump), null);
assert(valueHasEvidence({ value: 8.5, unit: 'mrd. kr', quote: 'stupt med 8,5 milliarder dollar i år' }, trump));
assert(valueHasEvidence({ value: 100, unit: 'tusen dollar', quote: 'Bitcoin var 100 000 dollar ved nyttår' }, trump));
// the invented bitcoin chart and the currency "growth"
assert(checkBrief(brief({ unit: 'tusen dollar', values: [{ label: 'Nyttår', value: 100, quote: 'nesten halvert siden starten av året' }, { label: 'Nå', value: 50, quote: 'ligger nå rundt 50.000 dollar' }] }), trump));
assert(checkBrief(brief({ unit: 'mrd.', values: [{ label: 'USD', value: 8.5, quote: 'stupt med 8,5 milliarder dollar' }, { label: 'NOK', value: 84.5, quote: 'tilsvarende 84,5 milliarder kroner' }] }), trump));
assert(checkBrief(brief({ unit: 'mrd.', values: [{ label: 'Verditap', value: 8.5, quote: 'stupt med 8,5 milliarder dollar' }, { label: 'I norske', value: 84.5, quote: 'tilsvarende 84,5 milliarder kroner' }] }), trump), 'mixed currencies must be refused');
// a real comparison across languages passes
assert.equal(checkBrief(brief({ unit: 'tusen', values: [{ label: 'August 2025', value: 700, quote: 'up from 700,000 parcels in August 2025' }, { label: 'August 2026', value: 1100, quote: 'In August 2026, 1.1 million small parcels arrived' }] }), parcels), null);
assert(checkBrief(brief({ cue: '110 av 162', unit: 'tusen', values: [{ label: 'A', value: 700, quote: 'up from 700,000 parcels in August 2025' }, { label: 'B', value: 1100, quote: 'In August 2026, 1.1 million small parcels arrived' }] }), parcels, 'Minst 35 000 pakker'), 'cue must be spoken');
assert(/total that contains/.test(checkBrief(brief({ type: 'ratioBars', unit: 'tusen', values: [{ label: 'A', value: 700, quote: 'up from 700,000 parcels in August 2025' }, { label: 'Totalt', value: 1100, quote: 'In August 2026, 1.1 million small parcels arrived' }] }), parcels)), 'part against its total');
// effects chosen by other models
assert(rejectEffect('percentRing', { value: 98 }, trump));
assert(rejectEffect('lineTrend', { points: [] }, trump));
assert(rejectEffect('timelineNodes', { nodes: [{ date: 'Torsdag' }, { date: 'Nå' }, { date: 'Snart' }] }, trump));
assert(rejectEffect('timelineNodes', { nodes: [{ date: 'Q1 2027' }, { date: 'Q2 2027' }, { date: '2024' }] }, trump));
assert.equal(rejectEffect('titleTakeover', { title: '8,5 MRD. DOLLAR TAPT', kicker: 'Trump-familiens krypto' }, trump), null);
assert(rejectEffect('titleTakeover', { title: '9 MRD. DOLLAR TAPT' }, trump));
console.log('chart-facts: all ok');
