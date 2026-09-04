export type WikiDocType =
  | 'ARCH'     // Architektur
  | 'COMP'     // Komponente
  | 'FUNC'     // Funktion
  | 'API'      // API
  | 'SDK'      // SDK
  | 'PIPE'     // Pipeline
  | 'LANG'     // Programmiersprache
  | 'SEC'      // Security
  | 'TEST'     // Test
  | 'OPS'      // Betrieb
  | 'GUIDE'    // Bedienungsanleitung
  | 'SPEC'     // Technische Spezifikation
  | 'RFC'      // Änderungsvorschlag
  | 'ADR'      // Architecture Decision Record
  | 'TROUBLE'  // Fehlerbehebung
  | 'RELEASE'  // Release
  | 'STANDARD' // Standard
  | 'ASSET'    // Asset
  | 'MODEL'    // KI-Modell
  | 'AGENT';   // KI-Agent

export type SoftwareLifecycleStage =
  | 'IDEA'
  | 'PROPOSAL'
  | 'DESIGN'
  | 'PROTOTYPE'
  | 'ALPHA'
  | 'BETA'
  | 'RELEASE CANDIDATE'
  | 'STABLE'
  | 'LTS'
  | 'DEPRECATED'
  | 'ARCHIVED';

export type WikiCategory =
  | 'Core'
  | 'Architecture'
  | 'System'
  | 'AI'
  | 'Engineering'
  | 'Operations'
  | 'Registry'
  | 'Lifecycle'
  | 'Graph';

export interface WikiChapter {
  id: string; // e.g., '00', '01', ... '30'
  number: string;
  title: string;
  subtitle: string;
  icon: string;
  category: WikiCategory;
  docType?: WikiDocType;
  subsections: WikiSubsection[];
}

export interface WikiSubsection {
  id: string; // e.g., '00.1', '02.1'
  title: string;
  summary: string;
  tags: string[];
  docType?: WikiDocType;
  lifecycle?: SoftwareLifecycleStage;
  content: WikiContentBlock[];
  componentIds?: string[];
  apis?: string[];
  pipelines?: string[];
}

export interface WikiContentBlock {
  type:
    | 'text'
    | 'ascii-diagram'
    | 'table'
    | 'code'
    | 'callout'
    | 'component-card'
    | 'pipeline-flow'
    | 'troubleshoot-box'
    | 'dependency-tree'
    | 'lifecycle-bar';
  title?: string;
  content?: string;
  codeLang?: string;
  headers?: string[];
  rows?: string[][];
  calloutType?: 'info' | 'warning' | 'security' | 'tip';
  steps?: { title: string; desc: string; icon?: string; badge?: string }[];
  troubleshoot?: {
    problem: string;
    cause: string;
    diagnosis: string;
    solution: string;
    prevention: string;
  };
}

// 31. Software Object Model (SOM) Specification
export interface SoftwareObjectModel {
  identity: {
    id: string; // e.g. 'SHV-CORE-001', 'GOS-KRN-001'
    docId?: string; // e.g. 'COMP-SHV-001'
    name: string;
    type: 'Kernel' | 'AI Core' | 'DAW Engine' | 'Blockchain Node' | 'Service' | 'Library' | 'Driver' | 'Plugin' | 'UI Shell' | 'Pipeline' | 'Model' | 'Agent';
    version: string;
  };
  ownership: {
    project: 'Globus OS' | 'Aurora' | 'ShivaCore' | 'A-TownChain' | 'Cross-System';
    repository: string;
    maintainer: string;
    license: string;
  };
  architecture: {
    parent?: string; // parent ID
    components: string[]; // sub-component IDs or names
    dependencies: string[]; // IDs of required components
    interfaces: string[]; // IPC, C-FFI, gRPC, REST, WebSockets
  };
  runtime: {
    os: string;
    cpu: string;
    gpu?: string;
    ram: string;
    storage: string;
  };
  api: {
    input: string[];
    output: string[];
    endpoints: string[];
    events: string[];
  };
  security: {
    permissions: string[];
    trustLevel: 'Kernel Ring 0' | 'System High' | 'User Ring 3' | 'Sandboxed / WASM';
    signing: string;
    auditStatus: 'Certified' | 'Passed' | 'Pending' | 'In-Review';
  };
  testing: {
    unit: string;
    integration: string;
    e2e: string;
    security: string;
    coveragePercent: number;
  };
  operations: {
    installation: string;
    configuration: string;
    monitoring: string;
    backup: string;
    recovery: string;
  };
  lifecycle: {
    stage: SoftwareLifecycleStage;
    stabilityRating: 'Experimental' | 'Evolving' | 'Production-Ready' | 'Hardened';
    lastUpdated: string;
  };
  description: string;
  tags: string[];
}

// Master Registry Component with flat properties + optional SOM nested structure
export interface MasterRegistryComponent {
  id: string; // e.g., 'GOS-KRN-001' or 'SHV-CORE-001'
  shortId: string; // e.g., 'GOS-KRN'
  name: string;
  category: 'Core' | 'Hardware' | 'UI' | 'AI' | 'Blockchain' | 'Mining' | 'Runtime' | 'Language' | 'Security' | 'Pipeline';
  language: 'Rust' | 'TypeScript' | 'Python' | 'C/C++' | 'C#' | 'ATCLang' | 'WGSL';
  status: 'Active' | 'Stable' | 'Planned' | 'Testing' | 'Review';
  repository: string;
  maintainer: string;
  dependencies: string[];
  apis: string[];
  inputs: string;
  outputs: string;
  configuration: string;
  permissions: string[];
  hardwareRequirements: string;
  testStatus: string;
  securityStatus: string;
  version: string;
  license: string;
  description: string;
  docType?: WikiDocType;
  lifecycleStage?: SoftwareLifecycleStage;
  // Optional explicit Software Object Model fields
  identity?: SoftwareObjectModel['identity'];
  ownership?: SoftwareObjectModel['ownership'];
  architecture?: SoftwareObjectModel['architecture'];
  runtime?: SoftwareObjectModel['runtime'];
  api?: SoftwareObjectModel['api'];
  security?: SoftwareObjectModel['security'];
  testing?: SoftwareObjectModel['testing'];
  operations?: SoftwareObjectModel['operations'];
  lifecycle?: SoftwareObjectModel['lifecycle'];
}

// 32. Dependency Graph Definition
export interface DependencyGraphNode {
  id: string;
  label: string;
  group: 'os' | 'engine' | 'runtime' | 'subsystem' | 'service' | 'blockchain';
  layer: number; // 0 = OS, 1 = Core Engines, 2 = Subsystems, 3 = Runtime, 4 = Services, 5 = Blockchain
  status: 'online' | 'stable' | 'beta';
  componentId?: string;
  dependencies: string[]; // target node IDs
}

// 35. Repo Scanner Scan Result
export interface ScannedRepositoryResult {
  id: string;
  repoName: string;
  commitHash: string;
  timestamp: string;
  discoveredComponents: {
    id: string;
    name: string;
    type: string;
    language: string;
    dependenciesFound: string[];
    apisFound: string[];
    testCoverage: number;
    status: SoftwareLifecycleStage;
  }[];
  newRegistrationsCount: number;
  graphEdgesUpdated: number;
}

export interface WikiGlossaryTerm {
  term: string;
  category: string;
  definition: string;
  referenceId?: string;
}

export interface WikiSearchFilter {
  query: string;
  category?: string;
  docType?: WikiDocType;
  lifecycleStage?: SoftwareLifecycleStage;
  project?: string;
}
