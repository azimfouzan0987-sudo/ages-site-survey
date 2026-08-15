// Reference table from the Pipe Freezing checklist — Pipe Size -> Time to Form Plug
export const PLUG_TIME_TABLE = {
  '1"': "15 mins",
  '2"': "20 mins",
  '3"': "30 mins",
  '4"': "40 mins",
  '5"': "50 mins",
  '6"': "1 hr",
  '8"': "1.5 hrs",
  '10"': "2 hrs",
  '12"': "2.5 hrs",
  '14"': "3.5 hrs",
  '16"': "4 hrs",
  '18"': "6 hrs",
  '20"': "8 hrs",
  '24"': "10 hrs",
};

export const PIPE_SIZES = Object.keys(PLUG_TIME_TABLE);

export const PIPE_LOCATIONS = ["Underground", "Above Ceiling", "Inside Shaft", "Rooftop"];

// ─── HOT TAPPING FIELDS ───────────────────────────────────────────────
export const HOT_TAPPING_FIELDS = {
  mainline: [
    { key: "ht_pipeSize", label: "Pipe Size", type: "text", placeholder: 'e.g. 8"' },
    { key: "ht_pipeMaterial", label: "Pipe Material", type: "text", placeholder: "e.g. Carbon Steel" },
    { key: "ht_pipelineMedium", label: "Pipeline Medium", type: "text", placeholder: "e.g. Chilled Water" },
    { key: "ht_orientation", label: "Orientation (H/V)", type: "select", options: ["Horizontal", "Vertical"] },
    { key: "ht_pipeLocation", label: "Pipe Location", type: "select", options: PIPE_LOCATIONS },
  ],
  tapping: [
    { key: "ht_tappingSize", label: "Tapping Size", type: "text", placeholder: 'e.g. 4"' },
    { key: "ht_cutterHoleSize", label: "Cutter / Hole Size", type: "text" },
    { key: "ht_linePressure", label: "Line Pressure", type: "text", placeholder: "e.g. 6 bar" },
    { key: "ht_fittingType", label: "Fitting Type", type: "text" },
  ],
  special: [
    {
      key: "ht_specialTapping",
      label: "Special Tapping?",
      type: "select",
      options: ["N/A", "Thermowell", "Flow Meter", "BTU Meter", "DPT Sensor"],
    },
    {
      key: "ht_tappingFittingType",
      label: "Tapping Fitting Type",
      type: "select",
      options: ["Threaded", "Weld-o-let", "Tee", "Half Tee", "Pipe Piece", "Long Branch"],
    },
    {
      key: "ht_tappingValveType",
      label: "Tapping Valve Type",
      type: "select",
      options: ["Ball", "Gate", "Threaded", "Flanged"],
    },
    {
      key: "ht_valvePressureRating",
      label: "Tapping Valve Pressure Rating",
      type: "select",
      options: ["PN16", "PN25", "Other"],
    },
    { key: "ht_proposedValveBrand", label: "Proposed Tapping Valve Brand", type: "text" },
  ],
  site: [
    { key: "ht_scaffoldingRequired", label: "Scaffolding Required?", type: "select", options: ["Yes", "No"] },
    { key: "ht_powerAvailability", label: "Power Availability", type: "select", options: ["Yes", "No"] },
    { key: "ht_waterAvailability", label: "Water Availability for Leak Test", type: "select", options: ["Yes", "No"] },
    { key: "ht_smokeDetector", label: "Smoke Detector", type: "select", options: ["Yes", "No", "N/A"] },
  ],
  orientationNotes: [
    { key: "ht_orientationHorizontal", label: "Tapping Orientation (Horizontal Line)", type: "textarea" },
    { key: "ht_orientationVertical", label: "Tapping Orientation (Vertical Line)", type: "textarea" },
  ],
};

// ─── PIPE FREEZING FIELDS ─────────────────────────────────────────────
export const PIPE_FREEZING_FIELDS = {
  pipeline: [
    { key: "pf_pipeSize", label: "Pipe Size", type: "select", options: PIPE_SIZES },
    { key: "pf_pipeMaterial", label: "Pipe Material", type: "text", placeholder: "e.g. Carbon Steel" },
    {
      key: "pf_pipelineMedium",
      label: "Pipeline Medium",
      type: "select",
      options: ["Chilled Water", "Condenser Water", "Hot Water", "Other"],
    },
    { key: "pf_tempSupply", label: "Temp. (Supply)", type: "text", placeholder: "e.g. 7°C" },
    { key: "pf_tempReturn", label: "Temp. (Return)", type: "text", placeholder: "e.g. 12°C" },
    { key: "pf_orientation", label: "Orientation (H/V)", type: "select", options: ["Horizontal", "Vertical"] },
    { key: "pf_timeToFormPlug", label: "Time to Form Plug", type: "text", auto: true },
    { key: "pf_pipeLocation", label: "Pipe Location", type: "select", options: PIPE_LOCATIONS },
  ],
  plugs: [
    {
      key: "pf_freezePlugsSupply",
      label: "No. of Freeze Plugs (Supply Line)",
      type: "select",
      options: ["Single", "Double"],
    },
    {
      key: "pf_freezePlugsReturn",
      label: "No. of Freeze Plugs (Return Line)",
      type: "select",
      options: ["Single", "Double"],
    },
  ],
  operational: [
    { key: "pf_stopFlow", label: "How to Stop the Flow?", type: "textarea" },
    { key: "pf_clientRemedialActivity", label: "Client Remedial Activity?", type: "textarea" },
    { key: "pf_holdDuration", label: "Freeze Plug Hold Duration?", type: "text" },
    { key: "pf_instrumentsAtRisk", label: "Any Instruments at Risk on Melting?", type: "textarea" },
  ],
  site: [
    { key: "pf_scaffoldingRequired", label: "Scaffolding Required?", type: "select", options: ["Yes", "No"] },
    { key: "pf_confinedSpace", label: "Is the Job in a Confined Space?", type: "select", options: ["Yes", "No"] },
    { key: "pf_ventilationAvailable", label: "If Yes, Proper Ventilation Available?", type: "select", options: ["Yes", "No", "N/A"] },
    { key: "pf_smokeDetector", label: "Smoke Detector", type: "select", options: ["Yes", "No", "N/A"] },
    { key: "pf_distanceCylinderJacket", label: "Distance from Cylinder to Jacket (m)", type: "text" },
    { key: "pf_copperPipingRequired", label: "Copper Piping Required?", type: "select", options: ["Yes", "No"] },
  ],
};

// ─── COMMON FIELDS (both forms) ───────────────────────────────────────
export const COMMON_FIELDS = {
  header: [
    { key: "client", label: "Client", type: "text" },
    { key: "siteFacility", label: "Site / Facility", type: "text" },
    { key: "jobLocation", label: "Job Location", type: "text" },
  ],
  reps: [
    { key: "agesRep", label: "AGES Rep.", type: "text" },
    { key: "agesRepContact", label: "AGES Rep Contact No.", type: "text" },
    { key: "clientRep", label: "Client Rep.", type: "text" },
    { key: "clientRepContact", label: "Client Rep Contact No.", type: "text" },
  ],
  footer: [
    { key: "specialNotes", label: "Special Notes (if any)", type: "textarea" },
    { key: "expectedExecutionSchedule", label: "Expected Execution Schedule", type: "text" },
  ],
};
