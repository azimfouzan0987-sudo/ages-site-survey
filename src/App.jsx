import { useState, useEffect, useMemo, useRef } from "react";
import {
  subscribeToSurveys,
  addSurveyToDb,
  updateSurveyInDb,
  deleteSurveyFromDb,
  uploadMediaFile,
  deleteMediaFile,
} from "./firebase";
import {
  HOT_TAPPING_FIELDS,
  PIPE_FREEZING_FIELDS,
  COMMON_FIELDS,
  PLUG_TIME_TABLE,
} from "./surveyFields";

const inputStyle = {
  width: "100%",
  padding: "10px 12px",
  border: "1.5px solid #E5E7EB",
  borderRadius: 10,
  fontSize: 14,
  color: "#111827",
  background: "#fff",
  outline: "none",
  boxSizing: "border-box",
  fontFamily: "inherit",
};
const labelStyle = { fontSize: 12, fontWeight: 700, color: "#374151", display: "block", marginBottom: 6 };
const primaryBtn = {
  width: "100%",
  padding: "14px",
  background: "#0D1F3C",
  color: "#fff",
  border: "none",
  borderRadius: 12,
  fontSize: 15,
  fontWeight: 700,
  cursor: "pointer",
};
const secondaryBtn = {
  width: "100%",
  padding: "12px",
  background: "#fff",
  color: "#374151",
  border: "1.5px solid #E5E7EB",
  borderRadius: 12,
  fontSize: 14,
  fontWeight: 600,
  cursor: "pointer",
};
const sectionTitleStyle = {
  fontSize: 12,
  fontWeight: 800,
  color: "#0D1F3C",
  textTransform: "uppercase",
  letterSpacing: 1,
  marginBottom: 10,
  marginTop: 4,
  display: "flex",
  alignItems: "center",
  gap: 6,
};

function nextId(surveys) {
  const nums = surveys.map((s) => {
    const m = s.surveyId?.match(/SSR-(\d+)/);
    return m ? parseInt(m[1]) : 0;
  });
  return "SSR-" + String((nums.length ? Math.max(...nums) : 0) + 1).padStart(3, "0");
}

function Field({ field, value, onChange }) {
  const set = (v) => onChange(field.key, v);
  return (
    <div style={{ marginBottom: 14 }}>
      <label style={labelStyle}>
        {field.label}
        {field.auto && <span style={{ color: "#10B981", fontWeight: 600 }}> (auto-filled)</span>}
      </label>
      {field.type === "select" ? (
        <select value={value || ""} onChange={(e) => set(e.target.value)} style={inputStyle}>
          <option value="">— Select —</option>
          {field.options.map((o) => (
            <option key={o} value={o}>{o}</option>
          ))}
        </select>
      ) : field.type === "textarea" ? (
        <textarea value={value || ""} onChange={(e) => set(e.target.value)} rows={3} style={inputStyle} />
      ) : (
        <input
          value={value || ""}
          onChange={(e) => set(e.target.value)}
          placeholder={field.placeholder || ""}
          style={inputStyle}
        />
      )}
    </div>
  );
}

export default function App() {
  const [surveys, setSurveys] = useState([]);
  const [view, setView] = useState("dashboard");
  const [selectedId, setSelectedId] = useState(null);
  const [search, setSearch] = useState("");
  const [loaded, setLoaded] = useState(false);
  const [toast, setToast] = useState(null);

  useEffect(() => {
    const unsub = subscribeToSurveys((data) => {
      setSurveys(data);
      setLoaded(true);
    });
    return () => unsub();
  }, []);

  function showToast(msg) {
    setToast(msg);
    setTimeout(() => setToast(null), 2800);
  }

  async function addSurvey(data) {
    const surveyId = nextId(surveys);
    const newSurvey = { ...data, surveyId, createdAt: new Date().toISOString(), media: [] };
    try {
      const docRef = await addSurveyToDb(newSurvey);
      showToast(surveyId + " created");
      setView("dashboard");
      return docRef.id;
    } catch (err) {
      showToast("Error saving");
      console.error(err);
    }
  }

  async function updateSurvey(firestoreId, changes) {
    try {
      await updateSurveyInDb(firestoreId, changes);
      showToast("Updated");
    } catch (err) {
      showToast("Error updating");
      console.error(err);
    }
  }

  async function deleteSurvey(firestoreId) {
    try {
      await deleteSurveyFromDb(firestoreId);
      setView("dashboard");
      showToast("Deleted");
    } catch (err) {
      showToast("Error deleting");
    }
  }

  const filtered = useMemo(() => {
    const q = search.toLowerCase();
    return surveys.filter(
      (s) =>
        !q ||
        [s.client, s.siteFacility, s.jobLocation, s.surveyId, s.linkedEnquiryId].some((f) =>
          f?.toLowerCase().includes(q)
        )
    );
  }, [surveys, search]);

  const selected = surveys.find((s) => s.firestoreId === selectedId);

  if (!loaded) {
    return (
      <div style={{ display: "flex", alignItems: "center", justifyContent: "center", height: "100vh", background: "#0D1F3C", color: "#7EC8E3", fontFamily: "system-ui" }}>
        Loading Site Survey Tracker...
      </div>
    );
  }

  return (
    <div style={{ minHeight: "100vh", background: "#F4F7FB", fontFamily: "'Inter', system-ui, sans-serif", maxWidth: 480, margin: "0 auto", position: "relative" }}>
      {toast && (
        <div style={{ position: "fixed", top: 16, left: "50%", transform: "translateX(-50%)", background: "#10B981", color: "#fff", padding: "10px 20px", borderRadius: 10, zIndex: 9999, fontSize: 14, fontWeight: 600, boxShadow: "0 4px 20px rgba(0,0,0,0.2)" }}>
          {toast}
        </div>
      )}

      {view === "dashboard" && (
        <Dashboard
          surveys={filtered}
          allCount={surveys.length}
          search={search}
          setSearch={setSearch}
          onSelect={(id) => { setSelectedId(id); setView("detail"); }}
          onNew={() => setView("new")}
        />
      )}
      {view === "new" && <NewSurveyForm onSave={addSurvey} onCancel={() => setView("dashboard")} />}
      {view === "detail" && selected && (
        <DetailView
          survey={selected}
          onBack={() => setView("dashboard")}
          onUpdate={updateSurvey}
          onDelete={deleteSurvey}
          showToast={showToast}
        />
      )}
    </div>
  );
}

function Dashboard({ surveys, allCount, search, setSearch, onSelect, onNew }) {
  return (
    <div>
      <div style={{ background: "#0D1F3C", padding: "20px 16px 16px", color: "#fff" }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 16 }}>
          <div>
            <div style={{ fontSize: 11, color: "#7EC8E3", fontWeight: 700, letterSpacing: 2, textTransform: "uppercase" }}>Ahmed Ghanim · AGES</div>
            <div style={{ fontSize: 20, fontWeight: 800, letterSpacing: -0.5 }}>Site Survey Reports</div>
          </div>
          <button onClick={onNew} style={{ background: "#E87722", border: "none", borderRadius: 10, padding: "9px 14px", color: "#fff", cursor: "pointer", fontSize: 13, fontWeight: 700 }}>
            ＋ New
          </button>
        </div>

        <div style={{ background: "rgba(255,255,255,0.09)", borderRadius: 10, padding: "10px 12px", marginBottom: 14 }}>
          <div style={{ fontSize: 22, fontWeight: 800 }}>{allCount}</div>
          <div style={{ fontSize: 11, color: "#7EC8E3", fontWeight: 600 }}>Total Site Surveys</div>
        </div>

        <div style={{ background: "rgba(255,255,255,0.1)", borderRadius: 10, padding: "8px 12px", display: "flex", alignItems: "center", gap: 8 }}>
          🔍
          <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search client, site, ID..." style={{ background: "none", border: "none", outline: "none", color: "#fff", fontSize: 14, flex: 1, fontFamily: "inherit" }} />
        </div>
      </div>

      <div style={{ padding: "12px 16px", display: "flex", flexDirection: "column", gap: 10 }}>
        {surveys.length === 0 && (
          <div style={{ textAlign: "center", padding: 40, color: "#9CA3AF" }}>
            <div style={{ fontSize: 32, marginBottom: 8 }}>📋</div>
            <div style={{ fontWeight: 600, fontSize: 15 }}>No site surveys yet</div>
            <div style={{ fontSize: 13 }}>Tap + New to create one</div>
          </div>
        )}
        {surveys.map((s) => (
          <SurveyCard key={s.firestoreId} survey={s} onClick={() => onSelect(s.firestoreId)} />
        ))}
      </div>
    </div>
  );
}

function SurveyCard({ survey, onClick }) {
  const date = new Date(survey.createdAt).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
  const types = [];
  if (survey.includeHotTapping) types.push({ label: "Hot Tapping", color: "#E87722", bg: "#FFF3EA" });
  if (survey.includePipeFreezing) types.push({ label: "Pipe Freezing", color: "#0369A1", bg: "#E0F2FE" });
  const mediaCount = (survey.media || []).length;

  return (
    <div onClick={onClick} style={{ background: "#fff", borderRadius: 14, padding: "14px 16px", boxShadow: "0 1px 4px rgba(0,0,0,0.06)", cursor: "pointer", border: "1.5px solid transparent" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 6 }}>
        <span style={{ fontSize: 11, fontWeight: 700, color: "#0D1F3C", background: "#EFF6FF", padding: "2px 7px", borderRadius: 6 }}>{survey.surveyId}</span>
        <div style={{ display: "flex", gap: 5 }}>
          {types.map((t) => (
            <span key={t.label} style={{ fontSize: 10, fontWeight: 700, color: t.color, background: t.bg, padding: "3px 8px", borderRadius: 20 }}>{t.label}</span>
          ))}
        </div>
      </div>
      <div style={{ fontWeight: 700, fontSize: 15, color: "#111827", marginBottom: 3 }}>{survey.client || "—"}</div>
      <div style={{ fontSize: 12, color: "#6B7280", marginBottom: 6 }}>{survey.siteFacility || "No site specified"}</div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <span style={{ fontSize: 12, color: "#9CA3AF" }}>{date}</span>
        {mediaCount > 0 && <span style={{ fontSize: 12, fontWeight: 600, color: "#7C3AED" }}>📷 {mediaCount} file{mediaCount > 1 ? "s" : ""}</span>}
      </div>
      {survey.linkedEnquiryId && <div style={{ marginTop: 6, fontSize: 11, color: "#8B5CF6", fontWeight: 600 }}>🔗 Linked to {survey.linkedEnquiryId}</div>}
    </div>
  );
}

function NewSurveyForm({ onSave, onCancel }) {
  const [step, setStep] = useState("type");
  const [includeHT, setIncludeHT] = useState(false);
  const [includePF, setIncludePF] = useState(false);
  const [form, setForm] = useState({ date: new Date().toISOString().split("T")[0] });

  const set = (k, v) => {
    setForm((f) => {
      const updated = { ...f, [k]: v };
      if (k === "pf_pipeSize" && PLUG_TIME_TABLE[v]) {
        updated.pf_timeToFormPlug = PLUG_TIME_TABLE[v];
      }
      return updated;
    });
  };

  if (step === "type") {
    return (
      <div style={{ minHeight: "100vh", background: "#F4F7FB" }}>
        <div style={{ background: "#0D1F3C", padding: "16px", display: "flex", alignItems: "center", gap: 12 }}>
          <button onClick={onCancel} style={{ background: "none", border: "none", color: "#7EC8E3", cursor: "pointer", fontSize: 20 }}>✕</button>
          <div style={{ color: "#fff", fontWeight: 800, fontSize: 16 }}>New Site Survey</div>
        </div>
        <div style={{ padding: 16 }}>
          <div style={{ fontSize: 13, fontWeight: 700, color: "#374151", marginBottom: 12 }}>Select survey type(s):</div>
          <div style={{ display: "flex", flexDirection: "column", gap: 10, marginBottom: 20 }}>
            <label style={{ display: "flex", alignItems: "center", gap: 12, background: "#fff", padding: "14px 16px", borderRadius: 12, border: includeHT ? "2px solid #E87722" : "1.5px solid #E5E7EB", cursor: "pointer" }}>
              <input type="checkbox" checked={includeHT} onChange={(e) => setIncludeHT(e.target.checked)} style={{ width: 18, height: 18 }} />
              <div>
                <div style={{ fontWeight: 700, fontSize: 14, color: "#111827" }}>🔧 Hot Tapping</div>
                <div style={{ fontSize: 12, color: "#6B7280" }}>Mainline & tapping details, fittings, valve type</div>
              </div>
            </label>
            <label style={{ display: "flex", alignItems: "center", gap: 12, background: "#fff", padding: "14px 16px", borderRadius: 12, border: includePF ? "2px solid #0369A1" : "1.5px solid #E5E7EB", cursor: "pointer" }}>
              <input type="checkbox" checked={includePF} onChange={(e) => setIncludePF(e.target.checked)} style={{ width: 18, height: 18 }} />
              <div>
                <div style={{ fontWeight: 700, fontSize: 14, color: "#111827" }}>❄️ Pipe Freezing</div>
                <div style={{ fontSize: 12, color: "#6B7280" }}>Pipeline details, freeze plugs, hold duration</div>
              </div>
            </label>
          </div>
          <div style={{ fontSize: 12, color: "#9CA3AF", marginBottom: 16, textAlign: "center" }}>Select both if this site visit covers both scopes</div>
          <button
            disabled={!includeHT && !includePF}
            onClick={() => { setForm((f) => ({ ...f, includeHotTapping: includeHT, includePipeFreezing: includePF })); setStep("form"); }}
            style={{ ...primaryBtn, background: (!includeHT && !includePF) ? "#D1D5DB" : "#0D1F3C", cursor: (!includeHT && !includePF) ? "not-allowed" : "pointer" }}
          >
            Continue →
          </button>
        </div>
      </div>
    );
  }

  return (
    <div style={{ minHeight: "100vh", background: "#F4F7FB" }}>
      <div style={{ background: "#0D1F3C", padding: "16px", display: "flex", alignItems: "center", gap: 12 }}>
        <button onClick={() => setStep("type")} style={{ background: "none", border: "none", color: "#7EC8E3", cursor: "pointer", fontSize: 20 }}>✕</button>
        <div style={{ color: "#fff", fontWeight: 800, fontSize: 16 }}>New Site Survey — Details</div>
      </div>
      <div style={{ padding: 16 }}>
        <div style={sectionTitleStyle}>📋 General Information</div>
        {COMMON_FIELDS.header.map((f) => <Field key={f.key} field={f} value={form[f.key]} onChange={set} />)}
        <div>
          <label style={labelStyle}>Linked Enquiry ID (optional)</label>
          <input value={form.linkedEnquiryId || ""} onChange={(e) => set("linkedEnquiryId", e.target.value)} placeholder="e.g. ENQ-004" style={inputStyle} />
        </div>

        {form.includeHotTapping && (
          <>
            <div style={{ ...sectionTitleStyle, color: "#E87722", marginTop: 20 }}>🔧 Hot Tapping — Mainline Details</div>
            {HOT_TAPPING_FIELDS.mainline.map((f) => <Field key={f.key} field={f} value={form[f.key]} onChange={set} />)}
            <div style={{ ...sectionTitleStyle, color: "#E87722" }}>Tapping Details</div>
            {HOT_TAPPING_FIELDS.tapping.map((f) => <Field key={f.key} field={f} value={form[f.key]} onChange={set} />)}
            <div style={{ ...sectionTitleStyle, color: "#E87722" }}>Special Requirements</div>
            {HOT_TAPPING_FIELDS.special.map((f) => <Field key={f.key} field={f} value={form[f.key]} onChange={set} />)}
            <div style={{ ...sectionTitleStyle, color: "#E87722" }}>Site Conditions</div>
            {HOT_TAPPING_FIELDS.site.map((f) => <Field key={f.key} field={f} value={form[f.key]} onChange={set} />)}
            <div style={{ ...sectionTitleStyle, color: "#E87722" }}>Orientation Notes</div>
            {HOT_TAPPING_FIELDS.orientationNotes.map((f) => <Field key={f.key} field={f} value={form[f.key]} onChange={set} />)}
          </>
        )}

        {form.includePipeFreezing && (
          <>
            <div style={{ ...sectionTitleStyle, color: "#0369A1", marginTop: 20 }}>❄️ Pipe Freezing — Pipeline Details</div>
            {PIPE_FREEZING_FIELDS.pipeline.map((f) => <Field key={f.key} field={f} value={form[f.key]} onChange={set} />)}
            <div style={{ ...sectionTitleStyle, color: "#0369A1" }}>Freeze Plugs</div>
            {PIPE_FREEZING_FIELDS.plugs.map((f) => <Field key={f.key} field={f} value={form[f.key]} onChange={set} />)}
            <div style={{ ...sectionTitleStyle, color: "#0369A1" }}>Operational Details</div>
            {PIPE_FREEZING_FIELDS.operational.map((f) => <Field key={f.key} field={f} value={form[f.key]} onChange={set} />)}
            <div style={{ ...sectionTitleStyle, color: "#0369A1" }}>Site Conditions</div>
            {PIPE_FREEZING_FIELDS.site.map((f) => <Field key={f.key} field={f} value={form[f.key]} onChange={set} />)}
          </>
        )}

        <div style={{ ...sectionTitleStyle, marginTop: 20 }}>👥 Representatives</div>
        {COMMON_FIELDS.reps.map((f) => <Field key={f.key} field={f} value={form[f.key]} onChange={set} />)}

        <div style={sectionTitleStyle}>📝 Notes & Schedule</div>
        {COMMON_FIELDS.footer.map((f) => <Field key={f.key} field={f} value={form[f.key]} onChange={set} />)}

        <button
          onClick={() => {
            if (!form.client) return alert("Client name is required");
            onSave(form);
          }}
          style={{ ...primaryBtn, marginTop: 10 }}
        >
          Save Survey Report
        </button>
        <div style={{ height: 20 }} />
      </div>
    </div>
  );
}

function DetailView({ survey, onBack, onUpdate, onDelete, showToast }) {
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({ ...survey });
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const fileInputRef = useRef(null);
  const [lightbox, setLightbox] = useState(null);

  useEffect(() => setForm({ ...survey }), [survey]);
  const set = (k, v) => {
    setForm((f) => {
      const updated = { ...f, [k]: v };
      if (k === "pf_pipeSize" && PLUG_TIME_TABLE[v]) {
        updated.pf_timeToFormPlug = PLUG_TIME_TABLE[v];
      }
      return updated;
    });
  };

  async function handleFileSelect(e) {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;
    setUploading(true);
    const newMedia = [...(survey.media || [])];
    for (const file of files) {
      try {
        setUploadProgress(0);
        const result = await uploadMediaFile(survey.surveyId, file, setUploadProgress);
        newMedia.push(result);
      } catch (err) {
        console.error(err);
        showToast("Upload failed for " + file.name);
      }
    }
    await onUpdate(survey.firestoreId, { media: newMedia });
    setUploading(false);
    setUploadProgress(0);
    if (fileInputRef.current) fileInputRef.current.value = "";
  }

  async function handleDeleteMedia(item) {
    if (!confirm("Delete this file?")) return;
    const updated = (survey.media || []).filter((m) => m.path !== item.path);
    await deleteMediaFile(item.path);
    await onUpdate(survey.firestoreId, { media: updated });
  }

  if (editing) {
    return (
      <div style={{ minHeight: "100vh", background: "#F4F7FB" }}>
        <div style={{ background: "#0D1F3C", padding: "16px", display: "flex", alignItems: "center", gap: 12 }}>
          <button onClick={() => setEditing(false)} style={{ background: "none", border: "none", color: "#7EC8E3", cursor: "pointer", fontSize: 20 }}>✕</button>
          <div style={{ color: "#fff", fontWeight: 800, fontSize: 16 }}>Edit {survey.surveyId}</div>
        </div>
        <div style={{ padding: 16 }}>
          <div style={sectionTitleStyle}>📋 General Information</div>
          {COMMON_FIELDS.header.map((f) => <Field key={f.key} field={f} value={form[f.key]} onChange={set} />)}
          <div>
            <label style={labelStyle}>Linked Enquiry ID (optional)</label>
            <input value={form.linkedEnquiryId || ""} onChange={(e) => set("linkedEnquiryId", e.target.value)} placeholder="e.g. ENQ-004" style={inputStyle} />
          </div>

          {survey.includeHotTapping && (
            <>
              <div style={{ ...sectionTitleStyle, color: "#E87722", marginTop: 20 }}>🔧 Hot Tapping — Mainline Details</div>
              {HOT_TAPPING_FIELDS.mainline.map((f) => <Field key={f.key} field={f} value={form[f.key]} onChange={set} />)}
              <div style={{ ...sectionTitleStyle, color: "#E87722" }}>Tapping Details</div>
              {HOT_TAPPING_FIELDS.tapping.map((f) => <Field key={f.key} field={f} value={form[f.key]} onChange={set} />)}
              <div style={{ ...sectionTitleStyle, color: "#E87722" }}>Special Requirements</div>
              {HOT_TAPPING_FIELDS.special.map((f) => <Field key={f.key} field={f} value={form[f.key]} onChange={set} />)}
              <div style={{ ...sectionTitleStyle, color: "#E87722" }}>Site Conditions</div>
              {HOT_TAPPING_FIELDS.site.map((f) => <Field key={f.key} field={f} value={form[f.key]} onChange={set} />)}
              <div style={{ ...sectionTitleStyle, color: "#E87722" }}>Orientation Notes</div>
              {HOT_TAPPING_FIELDS.orientationNotes.map((f) => <Field key={f.key} field={f} value={form[f.key]} onChange={set} />)}
            </>
          )}

          {survey.includePipeFreezing && (
            <>
              <div style={{ ...sectionTitleStyle, color: "#0369A1", marginTop: 20 }}>❄️ Pipe Freezing — Pipeline Details</div>
              {PIPE_FREEZING_FIELDS.pipeline.map((f) => <Field key={f.key} field={f} value={form[f.key]} onChange={set} />)}
              <div style={{ ...sectionTitleStyle, color: "#0369A1" }}>Freeze Plugs</div>
              {PIPE_FREEZING_FIELDS.plugs.map((f) => <Field key={f.key} field={f} value={form[f.key]} onChange={set} />)}
              <div style={{ ...sectionTitleStyle, color: "#0369A1" }}>Operational Details</div>
              {PIPE_FREEZING_FIELDS.operational.map((f) => <Field key={f.key} field={f} value={form[f.key]} onChange={set} />)}
              <div style={{ ...sectionTitleStyle, color: "#0369A1" }}>Site Conditions</div>
              {PIPE_FREEZING_FIELDS.site.map((f) => <Field key={f.key} field={f} value={form[f.key]} onChange={set} />)}
            </>
          )}

          <div style={{ ...sectionTitleStyle, marginTop: 20 }}>👥 Representatives</div>
          {COMMON_FIELDS.reps.map((f) => <Field key={f.key} field={f} value={form[f.key]} onChange={set} />)}

          <div style={sectionTitleStyle}>📝 Notes & Schedule</div>
          {COMMON_FIELDS.footer.map((f) => <Field key={f.key} field={f} value={form[f.key]} onChange={set} />)}

          <button onClick={() => { onUpdate(survey.firestoreId, form); setEditing(false); }} style={{ ...primaryBtn, marginTop: 10 }}>Save Changes</button>
          <div style={{ height: 10 }} />
          <button onClick={() => { if (confirm("Delete this survey report?")) onDelete(survey.firestoreId); }} style={{ ...secondaryBtn, color: "#EF4444", borderColor: "#FCA5A5" }}>Delete Survey</button>
          <div style={{ height: 20 }} />
        </div>
      </div>
    );
  }

  const date = new Date(survey.createdAt).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });

  return (
    <div style={{ minHeight: "100vh", background: "#F4F7FB" }}>
      <div style={{ background: "#0D1F3C", padding: "16px" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 10 }}>
          <button onClick={onBack} style={{ background: "none", border: "none", color: "#7EC8E3", cursor: "pointer", fontSize: 20 }}>✕</button>
          <div style={{ color: "#fff", fontWeight: 800, fontSize: 16, flex: 1 }}>{survey.surveyId}</div>
          <button onClick={() => setEditing(true)} style={{ background: "rgba(255,255,255,0.12)", border: "none", borderRadius: 8, padding: "6px 10px", color: "#fff", cursor: "pointer", fontSize: 12 }}>✏️ Edit</button>
        </div>
        <div style={{ display: "flex", gap: 8 }}>
          {survey.includeHotTapping && <span style={{ fontSize: 11, fontWeight: 700, color: "#E87722", background: "#FFF3EA", padding: "4px 10px", borderRadius: 20 }}>🔧 Hot Tapping</span>}
          {survey.includePipeFreezing && <span style={{ fontSize: 11, fontWeight: 700, color: "#0369A1", background: "#E0F2FE", padding: "4px 10px", borderRadius: 20 }}>❄️ Pipe Freezing</span>}
        </div>
      </div>

      <div style={{ padding: 16, display: "flex", flexDirection: "column", gap: 12 }}>
        <div style={{ background: "#fff", borderRadius: 14, padding: 16, boxShadow: "0 1px 4px rgba(0,0,0,0.06)" }}>
          <div style={sectionTitleStyle}>General Information</div>
          <InfoRow label="Client" value={survey.client} />
          <InfoRow label="Site / Facility" value={survey.siteFacility} />
          <InfoRow label="Job Location" value={survey.jobLocation} />
          <InfoRow label="Date" value={date} />
          {survey.linkedEnquiryId && <InfoRow label="Linked Enquiry" value={"🔗 " + survey.linkedEnquiryId} highlight />}
        </div>

        {survey.includeHotTapping && (
          <div style={{ background: "#fff", borderRadius: 14, padding: 16, boxShadow: "0 1px 4px rgba(0,0,0,0.06)" }}>
            <div style={{ ...sectionTitleStyle, color: "#E87722" }}>🔧 Hot Tapping Details</div>
            {[...HOT_TAPPING_FIELDS.mainline, ...HOT_TAPPING_FIELDS.tapping, ...HOT_TAPPING_FIELDS.special, ...HOT_TAPPING_FIELDS.site, ...HOT_TAPPING_FIELDS.orientationNotes]
              .filter((f) => survey[f.key])
              .map((f) => <InfoRow key={f.key} label={f.label} value={survey[f.key]} />)}
          </div>
        )}

        {survey.includePipeFreezing && (
          <div style={{ background: "#fff", borderRadius: 14, padding: 16, boxShadow: "0 1px 4px rgba(0,0,0,0.06)" }}>
            <div style={{ ...sectionTitleStyle, color: "#0369A1" }}>❄️ Pipe Freezing Details</div>
            {[...PIPE_FREEZING_FIELDS.pipeline, ...PIPE_FREEZING_FIELDS.plugs, ...PIPE_FREEZING_FIELDS.operational, ...PIPE_FREEZING_FIELDS.site]
              .filter((f) => survey[f.key])
              .map((f) => <InfoRow key={f.key} label={f.label} value={survey[f.key]} highlight={f.key === "pf_timeToFormPlug"} />)}
          </div>
        )}

        {(survey.agesRep || survey.clientRep) && (
          <div style={{ background: "#fff", borderRadius: 14, padding: 16, boxShadow: "0 1px 4px rgba(0,0,0,0.06)" }}>
            <div style={sectionTitleStyle}>Representatives</div>
            {COMMON_FIELDS.reps.filter((f) => survey[f.key]).map((f) => <InfoRow key={f.key} label={f.label} value={survey[f.key]} />)}
          </div>
        )}

        {(survey.specialNotes || survey.expectedExecutionSchedule) && (
          <div style={{ background: "#fff", borderRadius: 14, padding: 16, boxShadow: "0 1px 4px rgba(0,0,0,0.06)" }}>
            <div style={sectionTitleStyle}>Notes & Schedule</div>
            {survey.specialNotes && <InfoRow label="Special Notes" value={survey.specialNotes} />}
            {survey.expectedExecutionSchedule && <InfoRow label="Expected Execution" value={survey.expectedExecutionSchedule} />}
          </div>
        )}

        <div style={{ background: "#fff", borderRadius: 14, padding: 16, boxShadow: "0 1px 4px rgba(0,0,0,0.06)" }}>
          <div style={sectionTitleStyle}>📷 Photos & Videos ({(survey.media || []).length})</div>

          <input
            ref={fileInputRef}
            type="file"
            accept="image/*,video/*"
            multiple
            capture="environment"
            onChange={handleFileSelect}
            style={{ display: "none" }}
          />
          <button
            onClick={() => fileInputRef.current?.click()}
            disabled={uploading}
            style={{ width: "100%", padding: "12px", background: uploading ? "#D1D5DB" : "#7C3AED", color: "#fff", border: "none", borderRadius: 10, fontSize: 13, fontWeight: 700, cursor: uploading ? "not-allowed" : "pointer", marginBottom: 12 }}
          >
            {uploading ? `Uploading... ${Math.round(uploadProgress)}%` : "📤 Upload Photos / Videos"}
          </button>

          {(survey.media || []).length === 0 && (
            <div style={{ textAlign: "center", padding: 20, color: "#9CA3AF", fontSize: 13 }}>No media uploaded yet</div>
          )}

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
            {(survey.media || []).map((m, i) => (
              <div key={i} style={{ position: "relative", borderRadius: 10, overflow: "hidden", background: "#F3F4F6", aspectRatio: "1" }}>
                {m.type === "video" ? (
                  <video src={m.url} style={{ width: "100%", height: "100%", objectFit: "cover", cursor: "pointer" }} onClick={() => setLightbox(m)} />
                ) : (
                  <img src={m.url} alt={m.name} style={{ width: "100%", height: "100%", objectFit: "cover", cursor: "pointer" }} onClick={() => setLightbox(m)} />
                )}
                {m.type === "video" && (
                  <div style={{ position: "absolute", top: "50%", left: "50%", transform: "translate(-50%,-50%)", background: "rgba(0,0,0,0.5)", borderRadius: "50%", width: 32, height: 32, display: "flex", alignItems: "center", justifyContent: "center", pointerEvents: "none" }}>
                    <span style={{ color: "#fff", fontSize: 14 }}>▶</span>
                  </div>
                )}
                <button
                  onClick={(e) => { e.stopPropagation(); handleDeleteMedia(m); }}
                  style={{ position: "absolute", top: 4, right: 4, background: "rgba(0,0,0,0.6)", color: "#fff", border: "none", borderRadius: "50%", width: 22, height: 22, fontSize: 12, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center" }}
                >
                  ✕
                </button>
              </div>
            ))}
          </div>
        </div>

        <button onClick={() => { if (confirm("Delete this survey report?")) onDelete(survey.firestoreId); }} style={{ ...secondaryBtn, color: "#EF4444", borderColor: "#FCA5A5" }}>Delete Survey Report</button>
        <div style={{ height: 10 }} />
      </div>

      {lightbox && (
        <div onClick={() => setLightbox(null)} style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.9)", zIndex: 10000, display: "flex", alignItems: "center", justifyContent: "center", padding: 20 }}>
          {lightbox.type === "video" ? (
            <video src={lightbox.url} controls autoPlay style={{ maxWidth: "100%", maxHeight: "100%", borderRadius: 10 }} onClick={(e) => e.stopPropagation()} />
          ) : (
            <img src={lightbox.url} alt="" style={{ maxWidth: "100%", maxHeight: "100%", borderRadius: 10 }} onClick={(e) => e.stopPropagation()} />
          )}
          <button onClick={() => setLightbox(null)} style={{ position: "absolute", top: 20, right: 20, background: "rgba(255,255,255,0.15)", border: "none", borderRadius: "50%", width: 40, height: 40, color: "#fff", fontSize: 18, cursor: "pointer" }}>✕</button>
        </div>
      )}
    </div>
  );
}

function InfoRow({ label, value, highlight }) {
  return (
    <div style={{ display: "flex", gap: 12, padding: "6px 0", borderBottom: "1px solid #F3F4F6" }}>
      <div style={{ fontSize: 12, color: "#9CA3AF", fontWeight: 600, minWidth: 130, flexShrink: 0 }}>{label}</div>
      <div style={{ fontSize: 13, color: highlight ? "#10B981" : "#111827", fontWeight: highlight ? 700 : 500, flex: 1, wordBreak: "break-word" }}>{value || "—"}</div>
    </div>
  );
}
