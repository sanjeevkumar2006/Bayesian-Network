import { BayesianNetwork } from '../types/bayesian';

export interface PrebuiltNetworkMeta {
  id: string;
  network: BayesianNetwork;
  category: 'Textbook' | 'Healthcare (Educational)' | 'Education' | 'Meteorology' | 'Engineering' | 'Classic Puzzle';
  suggestedScenarios: {
    name: string;
    description: string;
    evidence: Record<string, string>;
  }[];
}

export const PREBUILT_NETWORKS: PrebuiltNetworkMeta[] = [
  {
    id: 'rain-wet-grass',
    category: 'Textbook',
    network: {
      id: 'rain-wet-grass',
      name: 'Rain & Wet Grass',
      description: 'The canonical textbook Bayesian Network. Demonstrates common effect (collider) and explaining away.',
      category: 'Textbook',
      nodes: [
        {
          id: 'rain',
          name: 'Rain',
          label: 'Rain',
          description: 'Whether it has been raining.',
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
          description: 'Whether the lawn sprinkler was active.',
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
          description: 'Observed condition of the lawn grass.',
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
        { id: 'e_rain_wg', source: 'rain', target: 'wetGrass' },
        { id: 'e_sprinkler_wg', source: 'sprinkler', target: 'wetGrass' },
      ],
      nodePositions: {
        rain: { x: 120, y: 80 },
        sprinkler: { x: 420, y: 80 },
        wetGrass: { x: 270, y: 260 },
      },
    },
    suggestedScenarios: [
      {
        name: 'Grass is Observed Wet',
        description: 'See how observing Wet Grass elevates the probability of both Rain and Sprinkler.',
        evidence: { wetGrass: 'Yes' },
      },
      {
        name: 'Explaining Away (Wet Grass + Sprinkler On)',
        description: 'Observing Sprinkler On explains away the wet lawn, dramatically lowering belief in Rain.',
        evidence: { wetGrass: 'Yes', sprinkler: 'On' },
      },
      {
        name: 'Dry Lawn',
        description: 'If the grass is dry, what is the probability that it rained?',
        evidence: { wetGrass: 'No' },
      },
    ],
  },

  {
    id: 'medical-diagnosis',
    category: 'Healthcare (Educational)',
    network: {
      id: 'medical-diagnosis',
      name: 'Medical Diagnosis (Educational Simulation)',
      description: 'Educational simulation model of symptoms caused by an underlying condition. Fictional probabilities only — not medical advice.',
      category: 'Healthcare',
      nodes: [
        {
          id: 'disease',
          name: 'Disease',
          label: 'Disease Present',
          description: 'Presence of underlying target illness.',
          states: ['Positive', 'Negative'],
          nodeType: 'root',
          parents: [],
          children: ['fever', 'cough'],
          cpt: {
            '': { Positive: 0.05, Negative: 0.95 },
          },
        },
        {
          id: 'fever',
          name: 'Fever',
          label: 'High Fever',
          description: 'Elevated body temperature symptom.',
          states: ['Present', 'Absent'],
          nodeType: 'leaf',
          parents: ['disease'],
          children: [],
          cpt: {
            'disease=Positive': { Present: 0.85, Absent: 0.15 },
            'disease=Negative': { Present: 0.1, Absent: 0.9 },
          },
        },
        {
          id: 'cough',
          name: 'Cough',
          label: 'Persistent Cough',
          description: 'Respiratory symptom.',
          states: ['Present', 'Absent'],
          nodeType: 'leaf',
          parents: ['disease'],
          children: [],
          cpt: {
            'disease=Positive': { Present: 0.8, Absent: 0.2 },
            'disease=Negative': { Present: 0.15, Absent: 0.85 },
          },
        },
      ],
      edges: [
        { id: 'e_dis_fever', source: 'disease', target: 'fever' },
        { id: 'e_dis_cough', source: 'disease', target: 'cough' },
      ],
      nodePositions: {
        disease: { x: 260, y: 70 },
        fever: { x: 120, y: 250 },
        cough: { x: 400, y: 250 },
      },
    },
    suggestedScenarios: [
      {
        name: 'Both Symptoms Present',
        description: 'Patient exhibits both Fever and Cough. Observe posterior probability of Disease.',
        evidence: { fever: 'Present', cough: 'Present' },
      },
      {
        name: 'Isolated Fever',
        description: 'Patient has Fever but no Cough.',
        evidence: { fever: 'Present', cough: 'Absent' },
      },
      {
        name: 'Confirmed Disease',
        description: 'Predict probability of symptoms given confirmed diagnosis.',
        evidence: { disease: 'Positive' },
      },
    ],
  },

  {
    id: 'student-performance',
    category: 'Education',
    network: {
      id: 'student-performance',
      name: 'Student Performance Prediction',
      description: 'Multi-layer academic achievement model connecting study habits, class attendance, preparation, and exam outcomes.',
      category: 'Education',
      nodes: [
        {
          id: 'studyHours',
          name: 'Study Hours',
          label: 'Weekly Study Hours',
          description: 'Time invested in self-study.',
          states: ['High', 'Low'],
          nodeType: 'root',
          parents: [],
          children: ['preparation'],
          cpt: {
            '': { High: 0.6, Low: 0.4 },
          },
        },
        {
          id: 'attendance',
          name: 'Attendance',
          label: 'Lecture Attendance',
          description: 'Class lecture participation rate.',
          states: ['High', 'Low'],
          nodeType: 'root',
          parents: [],
          children: ['preparation'],
          cpt: {
            '': { High: 0.75, Low: 0.25 },
          },
        },
        {
          id: 'preparation',
          name: 'Preparation',
          label: 'Exam Preparedness',
          description: 'Overall student readiness before the examination.',
          states: ['Thorough', 'Inadequate'],
          nodeType: 'intermediate',
          parents: ['studyHours', 'attendance'],
          children: ['examResult'],
          cpt: {
            'attendance=High,studyHours=High': { Thorough: 0.92, Inadequate: 0.08 },
            'attendance=High,studyHours=Low': { Thorough: 0.65, Inadequate: 0.35 },
            'attendance=Low,studyHours=High': { Thorough: 0.7, Inadequate: 0.3 },
            'attendance=Low,studyHours=Low': { Thorough: 0.15, Inadequate: 0.85 },
          },
        },
        {
          id: 'examResult',
          name: 'Exam Result',
          label: 'Final Grade',
          description: 'Examination outcome grade.',
          states: ['Pass', 'Fail'],
          nodeType: 'leaf',
          parents: ['preparation'],
          children: [],
          cpt: {
            'preparation=Thorough': { Pass: 0.95, Fail: 0.05 },
            'preparation=Inadequate': { Pass: 0.25, Fail: 0.75 },
          },
        },
      ],
      edges: [
        { id: 'e_study_prep', source: 'studyHours', target: 'preparation' },
        { id: 'e_att_prep', source: 'attendance', target: 'preparation' },
        { id: 'e_prep_exam', source: 'preparation', target: 'examResult' },
      ],
      nodePositions: {
        studyHours: { x: 100, y: 70 },
        attendance: { x: 420, y: 70 },
        preparation: { x: 260, y: 220 },
        examResult: { x: 260, y: 380 },
      },
    },
    suggestedScenarios: [
      {
        name: 'Top Study & Attendance',
        description: 'Student has high study hours and high attendance. Predict exam result.',
        evidence: { studyHours: 'High', attendance: 'High' },
      },
      {
        name: 'Exam Failed (Diagnostic Inference)',
        description: 'Observe Exam Result = Fail and backward infer whether low study or low attendance was more likely.',
        evidence: { examResult: 'Fail' },
      },
      {
        name: 'Cramming Student',
        description: 'Low attendance but high self-study hours.',
        evidence: { attendance: 'Low', studyHours: 'High' },
      },
    ],
  },

  {
    id: 'weather-prediction',
    category: 'Meteorology',
    network: {
      id: 'weather-prediction',
      name: 'Weather Prediction System',
      description: 'Atmospheric model modeling dependencies between Cloud Cover, Humidity levels, and Precipitation.',
      category: 'Meteorology',
      nodes: [
        {
          id: 'cloudy',
          name: 'Cloudy',
          label: 'Cloud Cover',
          description: 'Sky cloud conditions.',
          states: ['Overcast', 'Clear'],
          nodeType: 'root',
          parents: [],
          children: ['humidity', 'rain'],
          cpt: {
            '': { Overcast: 0.45, Clear: 0.55 },
          },
        },
        {
          id: 'humidity',
          name: 'Humidity',
          label: 'Relative Humidity',
          description: 'Atmospheric moisture level.',
          states: ['High', 'Normal'],
          nodeType: 'intermediate',
          parents: ['cloudy'],
          children: ['rain'],
          cpt: {
            'cloudy=Overcast': { High: 0.7, Normal: 0.3 },
            'cloudy=Clear': { High: 0.2, Normal: 0.8 },
          },
        },
        {
          id: 'rain',
          name: 'Rainfall',
          label: 'Precipitation',
          description: 'Likelihood of rain occurrence.',
          states: ['Yes', 'No'],
          nodeType: 'leaf',
          parents: ['cloudy', 'humidity'],
          children: [],
          cpt: {
            'cloudy=Overcast,humidity=High': { Yes: 0.85, No: 0.15 },
            'cloudy=Overcast,humidity=Normal': { Yes: 0.4, No: 0.6 },
            'cloudy=Clear,humidity=High': { Yes: 0.25, No: 0.75 },
            'cloudy=Clear,humidity=Normal': { Yes: 0.02, No: 0.98 },
          },
        },
      ],
      edges: [
        { id: 'e_cloud_hum', source: 'cloudy', target: 'humidity' },
        { id: 'e_cloud_rain', source: 'cloudy', target: 'rain' },
        { id: 'e_hum_rain', source: 'humidity', target: 'rain' },
      ],
      nodePositions: {
        cloudy: { x: 140, y: 70 },
        humidity: { x: 420, y: 70 },
        rain: { x: 280, y: 260 },
      },
    },
    suggestedScenarios: [
      {
        name: 'Overcast Skies',
        description: 'Skies are overcast. Observe how humidity and precipitation probabilities surge.',
        evidence: { cloudy: 'Overcast' },
      },
      {
        name: 'High Humidity on Clear Day',
        description: 'Observe clear sky with high humidity.',
        evidence: { cloudy: 'Clear', humidity: 'High' },
      },
      {
        name: 'Raining Outside',
        description: 'Rain observed; backward infer probable sky and humidity conditions.',
        evidence: { rain: 'Yes' },
      },
    ],
  },

  {
    id: 'machine-failure',
    category: 'Engineering',
    network: {
      id: 'machine-failure',
      name: 'Machine Failure Prediction',
      description: 'Industrial IoT predictive maintenance network linking operating temperature and mechanical vibrations to equipment failure.',
      category: 'Engineering',
      nodes: [
        {
          id: 'temperature',
          name: 'Temperature',
          label: 'Operating Temperature',
          description: 'Motor core operating temperature.',
          states: ['High', 'Normal'],
          nodeType: 'root',
          parents: [],
          children: ['machineFailure'],
          cpt: {
            '': { High: 0.15, Normal: 0.85 },
          },
        },
        {
          id: 'vibration',
          name: 'Vibration',
          label: 'Shaft Vibration',
          description: 'Bearing and shaft vibration amplitude.',
          states: ['Excessive', 'Normal'],
          nodeType: 'root',
          parents: [],
          children: ['machineFailure'],
          cpt: {
            '': { Excessive: 0.12, Normal: 0.88 },
          },
        },
        {
          id: 'machineFailure',
          name: 'Machine Failure',
          label: 'Equipment Status',
          description: 'Operating condition or breakdown.',
          states: ['Failed', 'Operational'],
          nodeType: 'leaf',
          parents: ['temperature', 'vibration'],
          children: [],
          cpt: {
            'temperature=High,vibration=Excessive': { Failed: 0.94, Operational: 0.06 },
            'temperature=High,vibration=Normal': { Failed: 0.45, Operational: 0.55 },
            'temperature=Normal,vibration=Excessive': { Failed: 0.55, Operational: 0.45 },
            'temperature=Normal,vibration=Normal': { Failed: 0.02, Operational: 0.98 },
          },
        },
      ],
      edges: [
        { id: 'e_temp_fail', source: 'temperature', target: 'machineFailure' },
        { id: 'e_vib_fail', source: 'vibration', target: 'machineFailure' },
      ],
      nodePositions: {
        temperature: { x: 120, y: 80 },
        vibration: { x: 420, y: 80 },
        machineFailure: { x: 270, y: 260 },
      },
    },
    suggestedScenarios: [
      {
        name: 'Critical Sensor Alarm',
        description: 'Both high temperature and excessive vibrations detected on the production line.',
        evidence: { temperature: 'High', vibration: 'Excessive' },
      },
      {
        name: 'High Vibration Only',
        description: 'Vibration spike while temperature remains in nominal range.',
        evidence: { temperature: 'Normal', vibration: 'Excessive' },
      },
      {
        name: 'Machine Unexpectedly Failed',
        description: 'Diagnose whether temperature or vibration was the more probable root cause.',
        evidence: { machineFailure: 'Failed' },
      },
    ],
  },

  {
    id: 'monty-hall',
    category: 'Classic Puzzle',
    network: {
      id: 'monty-hall',
      name: 'The Monty Hall Problem',
      description: 'The famous three-door probability paradox modeled with conditional dependencies.',
      category: 'Classic Puzzle',
      nodes: [
        {
          id: 'car',
          name: 'Car Location',
          label: 'Door with Car',
          description: 'Door behind which the grand prize car is located.',
          states: ['Door1', 'Door2', 'Door3'],
          nodeType: 'root',
          parents: [],
          children: ['host'],
          cpt: {
            '': { Door1: 0.3333, Door2: 0.3333, Door3: 0.3334 },
          },
        },
        {
          id: 'player',
          name: 'Player Pick',
          label: 'Contestant Pick',
          description: 'Initial door chosen by the contestant.',
          states: ['Door1', 'Door2', 'Door3'],
          nodeType: 'root',
          parents: [],
          children: ['host'],
          cpt: {
            '': { Door1: 0.3333, Door2: 0.3333, Door3: 0.3334 },
          },
        },
        {
          id: 'host',
          name: 'Host Opens',
          label: 'Door Opened by Host',
          description: 'Host reveals a goat behind a door neither chosen nor hiding the car.',
          states: ['Door1', 'Door2', 'Door3'],
          nodeType: 'leaf',
          parents: ['car', 'player'],
          children: [],
          cpt: {
            'car=Door1,player=Door1': { Door1: 0, Door2: 0.5, Door3: 0.5 },
            'car=Door1,player=Door2': { Door1: 0, Door2: 0, Door3: 1.0 },
            'car=Door1,player=Door3': { Door1: 0, Door2: 1.0, Door3: 0 },
            'car=Door2,player=Door1': { Door1: 0, Door2: 0, Door3: 1.0 },
            'car=Door2,player=Door2': { Door1: 0.5, Door2: 0, Door3: 0.5 },
            'car=Door2,player=Door3': { Door1: 1.0, Door2: 0, Door3: 0 },
            'car=Door3,player=Door1': { Door1: 0, Door2: 1.0, Door3: 0 },
            'car=Door3,player=Door2': { Door1: 1.0, Door2: 0, Door3: 0 },
            'car=Door3,player=Door3': { Door1: 0.5, Door2: 0.5, Door3: 0 },
          },
        },
      ],
      edges: [
        { id: 'e_car_host', source: 'car', target: 'host' },
        { id: 'e_player_host', source: 'player', target: 'host' },
      ],
      nodePositions: {
        car: { x: 120, y: 70 },
        player: { x: 420, y: 70 },
        host: { x: 270, y: 260 },
      },
    },
    suggestedScenarios: [
      {
        name: 'Pick Door 1, Host Opens Door 3',
        description: 'Observe the 2/3 probability advantage of switching to Door 2!',
        evidence: { player: 'Door1', host: 'Door3' },
      },
    ],
  },
];
