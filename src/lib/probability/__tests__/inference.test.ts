import { describe, it, expect } from 'vitest';
import { BayesianNetwork } from '../../../types/bayesian';
import { computeExactBeliefs, queryVariableElimination, computeJointProbability } from '../exactInference';
import { validateDAG, wouldCauseCycle } from '../dagValidation';
import { checkDSeparation } from '../dSeparation';
import { computeMarkovBlanket } from '../markovBlanket';

// Rain and Wet Grass Network
const rainWetGrassNetwork: BayesianNetwork = {
  id: 'rain-wet-grass',
  name: 'Rain and Wet Grass',
  description: 'Classic textbook Bayesian network demonstrating explaining away.',
  nodes: [
    {
      id: 'rain',
      name: 'Rain',
      label: 'Rain',
      states: ['Yes', 'No'],
      nodeType: 'root',
      parents: [],
      children: ['wetGrass'],
      cpt: {
        '': { Yes: 0.2, No: 0.8 },
      },
    },
    {
      id: 'sprinkler',
      name: 'Sprinkler',
      label: 'Sprinkler',
      states: ['On', 'Off'],
      nodeType: 'root',
      parents: [],
      children: ['wetGrass'],
      cpt: {
        '': { On: 0.3, Off: 0.7 },
      },
    },
    {
      id: 'wetGrass',
      name: 'Wet Grass',
      label: 'Wet Grass',
      states: ['Yes', 'No'],
      nodeType: 'leaf',
      parents: ['rain', 'sprinkler'],
      children: [],
      cpt: {
        'rain=Yes,sprinkler=On': { Yes: 0.99, No: 0.01 },
        'rain=Yes,sprinkler=Off': { Yes: 0.8, No: 0.2 },
        'rain=No,sprinkler=On': { Yes: 0.9, No: 0.1 },
        'rain=No,sprinkler=Off': { Yes: 0.0, No: 1.0 },
      },
    },
  ],
  edges: [
    { id: 'e1', source: 'rain', target: 'wetGrass' },
    { id: 'e2', source: 'sprinkler', target: 'wetGrass' },
  ],
};

describe('Bayesian Exact Probability Engine', () => {
  it('correctly calculates prior marginal probabilities', () => {
    const { beliefs } = computeExactBeliefs(rainWetGrassNetwork, {});

    // Rain prior
    expect(beliefs['rain'].states['Yes']).toBeCloseTo(0.2, 4);
    expect(beliefs['rain'].states['No']).toBeCloseTo(0.8, 4);

    // Sprinkler prior
    expect(beliefs['sprinkler'].states['On']).toBeCloseTo(0.3, 4);
    expect(beliefs['sprinkler'].states['Off']).toBeCloseTo(0.7, 4);

    // Wet Grass prior:
    // P(WG=Yes) = 0.2*0.3*0.99 + 0.2*0.7*0.80 + 0.8*0.3*0.90 + 0.8*0.7*0.00 = 0.3874
    expect(beliefs['wetGrass'].states['Yes']).toBeCloseTo(0.3874, 4);
    expect(beliefs['wetGrass'].states['No']).toBeCloseTo(1 - 0.3874, 4);
  });

  it('correctly calculates posterior probability given evidence P(Rain=Yes | WetGrass=Yes)', () => {
    const { beliefs } = computeExactBeliefs(rainWetGrassNetwork, { wetGrass: 'Yes' });

    // P(Rain=Yes | WG=Yes) = (0.2*0.3*0.99 + 0.2*0.7*0.8) / 0.3874 = 0.1714 / 0.3874 ≈ 0.442436
    expect(beliefs['rain'].states['Yes']).toBeCloseTo(0.1714 / 0.3874, 4);
    expect(beliefs['wetGrass'].states['Yes']).toBe(1.0); // Evidence is 100%
  });

  it('demonstrates "Explaining Away" effect when both WetGrass=Yes and Sprinkler=On are observed', () => {
    // Before knowing sprinkler: P(Rain=Yes | WG=Yes) ≈ 44.24%
    // After observing Sprinkler=On:
    // P(Rain=Yes | WG=Yes, Sprinkler=On) = (0.2*0.3*0.99) / (0.2*0.3*0.99 + 0.8*0.3*0.9) = 0.0594 / 0.2754 ≈ 0.21568
    const { beliefs } = computeExactBeliefs(rainWetGrassNetwork, {
      wetGrass: 'Yes',
      sprinkler: 'On',
    });

    expect(beliefs['rain'].states['Yes']).toBeCloseTo(0.0594 / 0.2754, 4);
    // Probability of Rain drops significantly because Sprinkler explains away the wet grass!
    expect(beliefs['rain'].states['Yes']).toBeLessThan(0.44);
  });

  it('computes exact joint probability for a complete state assignment', () => {
    const jointP = computeJointProbability(rainWetGrassNetwork, {
      rain: 'Yes',
      sprinkler: 'On',
      wetGrass: 'Yes',
    });

    // P(R=Yes)*P(S=On)*P(WG=Yes|R=Yes,S=On) = 0.2 * 0.3 * 0.99 = 0.0594
    expect(jointP).toBeCloseTo(0.0594, 6);
  });
});

describe('DAG Validation and Structure', () => {
  it('validates a correct DAG without cycles', () => {
    const result = validateDAG(rainWetGrassNetwork.nodes, rainWetGrassNetwork.edges);
    expect(result.isValid).toBe(true);
    expect(result.hasCycle).toBe(false);
    expect(result.topologicalOrder).toBeDefined();
  });

  it('detects cycles and prevents cycle-forming edges', () => {
    // If we try to add wetGrass -> rain, that would create wetGrass -> rain -> wetGrass cycle
    const causesCycle = wouldCauseCycle(
      rainWetGrassNetwork.nodes,
      rainWetGrassNetwork.edges,
      'wetGrass',
      'rain'
    );
    expect(causesCycle).toBe(true);
  });

  it('correctly calculates Markov Blanket of a node', () => {
    const mb = computeMarkovBlanket(rainWetGrassNetwork, 'rain');
    // Parents: none
    // Children: wetGrass
    // Co-parents of children: sprinkler
    expect(mb.blanketNodeIds).toContain('wetGrass');
    expect(mb.blanketNodeIds).toContain('sprinkler');
    expect(mb.totalBlanketSize).toBe(2);
  });
});

describe('D-Separation and Conditional Independence', () => {
  it('identifies Rain and Sprinkler are marginally independent without evidence', () => {
    const res = checkDSeparation(rainWetGrassNetwork, 'rain', 'sprinkler', []);
    expect(res.isIndependent).toBe(true);
  });

  it('identifies Rain and Sprinkler become conditionally dependent given WetGrass (collider activated)', () => {
    const res = checkDSeparation(rainWetGrassNetwork, 'rain', 'sprinkler', ['wetGrass']);
    expect(res.isIndependent).toBe(false);
    expect(res.activePaths.length).toBeGreaterThan(0);
  });
});
