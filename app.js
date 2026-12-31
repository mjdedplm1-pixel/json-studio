(() => {
  "use strict";

  // Application State
  const state = {
    rawJson: null,
    fileName: "data.json",
    datasets: [],
    activeDatasetIndex: 0,
    flatRows: [],
    fields: [],
    filteredIndices: [],
    selectedRowIndices: new Set(),
    fieldSearch: "",
    rowSearch: "",
    filterColumn: "__all__",
    slValues: [],
    sortKey: "",
    sortDir: "asc",
    viewMode: "table",
    formPos: 0,
  };

  // DOM Elements
  const el = {
    themeToggleBtn: document.getElementById("themeToggleBtn"),
    sunIcon: document.getElementById("sunIcon"),
    moonIcon: document.getElementById("moonIcon"),
    uploadSection: document.getElementById("uploadSection"),
    tabUpload: document.getElementById("tabUpload"),
    tabPaste: document.getElementById("tabPaste"),
    panelUpload: document.getElementById("panelUpload"),
    panelPaste: document.getElementById("panelPaste"),
    pasteJsonInput: document.getElementById("pasteJsonInput"),
    parsePasteBtn: document.getElementById("parsePasteBtn"),
    dropZone: document.getElementById("dropZone"),
    fileInput: document.getElementById("fileInput"),
    fileError: document.getElementById("fileError"),
    workspace: document.getElementById("workspace"),
    loadSampleBtn: document.getElementById("loadSampleBtn"),
    resetBtn: document.getElementById("resetBtn"),
    fileNameBadge: document.getElementById("fileNameBadge"),
    fileStats: document.getElementById("fileStats"),
    datasetPickerWrap: document.getElementById("datasetPickerWrap"),
    datasetSelect: document.getElementById("datasetSelect"),
    kpiTotalRows: document.getElementById("kpiTotalRows"),
    kpiActiveCols: document.getElementById("kpiActiveCols"),
    kpiFilteredRows: document.getElementById("kpiFilteredRows"),
    kpiExportRows: document.getElementById("kpiExportRows"),
    fieldSearchInput: document.getElementById("fieldSearchInput"),
    toggleAddColBtn: document.getElementById("toggleAddColBtn"),
    addColumnPanel: document.getElementById("addColumnPanel"),
    newColNameInput: document.getElementById("newColNameInput"),
    newColValueInput: document.getElementById("newColValueInput"),
    fieldChipsWrap: document.getElementById("fieldChipsWrap"),
    cancelAddColBtn: document.getElementById("cancelAddColBtn"),
    confirmAddColBtn: document.getElementById("confirmAddColBtn"),
    fieldsList: document.getElementById("fieldsList"),
    selectAllFieldsBtn: document.getElementById("selectAllFieldsBtn"),
    deselectAllFieldsBtn: document.getElementById("deselectAllFieldsBtn"),
    exportTitleInput: document.getElementById("exportTitleInput"),
    exportFilenameInput: document.getElementById("exportFilenameInput"),
    pdfOrientationSelect: document.getElementById("pdfOrientationSelect"),
    pdfRowsPerPageInput: document.getElementById("pdfRowsPerPageInput"),
    flattenArraysCheckbox: document.getElementById("flattenArraysCheckbox"),
    includeSlCheckbox: document.getElementById("includeSlCheckbox"),
    slConfigFields: document.getElementById("slConfigFields"),
    slHeaderInput: document.getElementById("slHeaderInput"),
    slStartInput: document.getElementById("slStartInput"),
    applySlBtn: document.getElementById("applySlBtn"),
    exportSummary: document.getElementById("exportSummary"),
    exportCsvBtn: document.getElementById("exportCsvBtn"),
    exportPdfBtn: document.getElementById("exportPdfBtn"),
    exportWordBtn: document.getElementById("exportWordBtn"),
    exportJsonBtn: document.getElementById("exportJsonBtn"),
    exportStatus: document.getElementById("exportStatus"),
    previewMeta: document.getElementById("previewMeta"),
    rowSearchInput: document.getElementById("rowSearchInput"),
    filterColumnSelect: document.getElementById("filterColumnSelect"),
    sortColumnSelect: document.getElementById("sortColumnSelect"),
    sortDirBtn: document.getElementById("sortDirBtn"),
    tableModeBtn: document.getElementById("tableModeBtn"),
    formModeBtn: document.getElementById("formModeBtn"),
    addRecordBtn: document.getElementById("addRecordBtn"),
    selectAllRowsCheckbox: document.getElementById("selectAllRowsCheckbox"),
    selectedRowsCount: document.getElementById("selectedRowsCount"),
    tableViewContainer: document.getElementById("tableViewContainer"),
    formViewContainer: document.getElementById("formViewContainer"),
    formPrevBtn: document.getElementById("formPrevBtn"),
    formNextBtn: document.getElementById("formNextBtn"),
    formRecordSelect: document.getElementById("formRecordSelect"),
    formIncludeCheckbox: document.getElementById("formIncludeCheckbox"),
    formDeleteRecordBtn: document.getElementById("formDeleteRecordBtn"),
    formFieldsGrid: document.getElementById("formFieldsGrid"),
    previewThead: document.getElementById("previewThead"),
    previewTbody: document.getElementById("previewTbody"),
    emptyState: document.getElementById("emptyState"),
    pdfPreviewModal: document.getElementById("pdfPreviewModal"),
    pdfPreviewFilename: document.getElementById("pdfPreviewFilename"),
    confirmDownloadPdfBtn: document.getElementById("confirmDownloadPdfBtn"),
    closePdfModalBtn: document.getElementById("closePdfModalBtn"),
    pdfPreviewFrame: document.getElementById("pdfPreviewFrame"),
    toast: document.getElementById("toast"),
  };

  let toastTimer = null;
  let pendingPdf = null;

  // Sample JSON for quick testing
  const SAMPLE_JSON = {
    company: "Acme Analytics",
    generatedAt: "2026-12-19",
    employees: [
      {
        id: 101,
        name: "Aarav Sharma",
        department: "Engineering",
        role: "Senior Developer",
        salary: 95000,
        active: true,
        skills: ["JavaScript", "Python", "SQL"],
        location: { city: "Bengaluru", country: "India" },
      },
      {
        id: 102,
        name: "Maya Patel",
        department: "Design",
        role: "Product Designer",
        salary: 82000,
        active: true,
        skills: ["Figma", "UX Research"],
        location: { city: "Mumbai", country: "India" },
      },
      {
        id: 103,
        name: "Liam O'Connor",
        department: "Security",
        role: "Security Analyst",
        salary: 91000,
        active: false,
        skills: ["SIEM", "Pentesting", "Auditing"],
        location: { city: "Dublin", country: "Ireland" },
      },
      {
        id: 104,
        name: "Sophia Chen",
        department: "Engineering",
        role: "DevOps Engineer",
        salary: 98000,
        active: true,
        skills: ["Docker", "Kubernetes", "Terraform"],
        location: { city: "Singapore", country: "Singapore" },
      },
      {
        id: 105,
        name: "Noah Williams",
        department: "Product",
        role: "Product Manager",
        salary: 105000,
        active: true,
        skills: ["Roadmapping", "Analytics"],
        location: { city: "London", country: "UK" },
      },
    ],
  };

  // ---------- Theme ----------

  function initTheme() {
    const saved = localStorage.getItem("json-studio-theme");
    const prefersDark = window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches;
    applyTheme(saved || (prefersDark ? "dark" : "light"));
  }

  function applyTheme(theme) {
    document.documentElement.setAttribute("data-theme", theme);
    localStorage.setItem("json-studio-theme", theme);
    const isDark = theme === "dark";
    el.sunIcon.classList.toggle("hidden", !isDark);
    el.moonIcon.classList.toggle("hidden", isDark);
  }

  el.themeToggleBtn.addEventListener("click", () => {
    const current = document.documentElement.getAttribute("data-theme") || "light";
    applyTheme(current === "dark" ? "light" : "dark");
  });

  // ---------- Upload / Paste Tabs ----------

  function switchTab(mode) {
    const isUpload = mode === "upload";
    el.tabUpload.classList.toggle("active", isUpload);
    el.tabPaste.classList.toggle("active", !isUpload);
    el.tabUpload.setAttribute("aria-selected", String(isUpload));
    el.tabPaste.setAttribute("aria-selected", String(!isUpload));
    el.panelUpload.classList.toggle("hidden", !isUpload);
    el.panelPaste.classList.toggle("hidden", isUpload);
    hideError();
  }

  el.tabUpload.addEventListener("click", () => switchTab("upload"));
  el.tabPaste.addEventListener("click", () => switchTab("paste"));

  el.parsePasteBtn.addEventListener("click", () => {
    hideError();
    const raw = el.pasteJsonInput.value.trim();
    if (!raw) {
      showError("Please paste valid JSON before parsing.");
      return;
    }
    try {
      const parsed = JSON.parse(raw);
      loadJsonData(parsed, "pasted-data.json");
    } catch (err) {
      showError(`Invalid JSON: ${err.message}`);
    }
  });

  // ---------- Event Listeners ----------

  el.dropZone.addEventListener("click", () => el.fileInput.click());
  el.dropZone.addEventListener("keydown", (e) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      el.fileInput.click();
    }
  });

  el.dropZone.addEventListener("dragover", (e) => {
    e.preventDefault();
    el.dropZone.classList.add("drag-over");
  });

  el.dropZone.addEventListener("dragleave", () => {
    el.dropZone.classList.remove("drag-over");
  });

  el.dropZone.addEventListener("drop", (e) => {
    e.preventDefault();
    el.dropZone.classList.remove("drag-over");
    const file = e.dataTransfer?.files?.[0];
    if (file) handleFile(file);
  });

  el.fileInput.addEventListener("change", (e) => {
    const file = e.target.files?.[0];
    if (file) handleFile(file);
    el.fileInput.value = "";
  });

  el.loadSampleBtn.addEventListener("click", () => {
    loadJsonData(SAMPLE_JSON, "sample-employees.json");
    showToast("Sample dataset loaded");
  });

  el.resetBtn.addEventListener("click", resetApp);

  el.datasetSelect.addEventListener("change", (e) => {
    state.activeDatasetIndex = Number(e.target.value) || 0;
    activateDataset();
  });

  el.fieldSearchInput.addEventListener("input", (e) => {
    state.fieldSearch = e.target.value.trim().toLowerCase();
    renderFieldsList();
  });

  el.selectAllFieldsBtn.addEventListener("click", () => {
    state.fields.forEach((f) => (f.selected = true));
    renderFieldsList();
    renderPreview();
  });

  el.deselectAllFieldsBtn.addEventListener("click", () => {
    state.fields.forEach((f) => (f.selected = false));
    renderFieldsList();
    renderPreview();
  });

  el.flattenArraysCheckbox.addEventListener("change", () => {
    activateDataset();
  });

  el.rowSearchInput.addEventListener("input", (e) => {
    state.rowSearch = e.target.value.trim().toLowerCase();
    applyRowFilter();
    renderPreview();
  });

  el.filterColumnSelect.addEventListener("change", (e) => {
    state.filterColumn = e.target.value;
    applyRowFilter();
    renderPreview();
  });

  el.selectAllRowsCheckbox.addEventListener("change", (e) => {
    const checked = e.target.checked;
    state.filteredIndices.forEach((idx) => {
      if (checked) state.selectedRowIndices.add(idx);
      else state.selectedRowIndices.delete(idx);
    });
    renderPreview();
  });

  el.exportCsvBtn.addEventListener("click", exportCsv);
  el.exportPdfBtn.addEventListener("click", exportPdf);
  el.exportWordBtn.addEventListener("click", exportWord);
  el.exportJsonBtn.addEventListener("click", exportJson);

  el.exportTitleInput.addEventListener("input", saveWorkspace);
  el.exportFilenameInput.addEventListener("input", saveWorkspace);
  el.pdfOrientationSelect.addEventListener("change", saveWorkspace);
  el.pdfRowsPerPageInput.addEventListener("change", () => {
    const val = Math.max(25, Number(el.pdfRowsPerPageInput.value) || 25);
    el.pdfRowsPerPageInput.value = String(val);
    saveWorkspace();
  });

  function setViewMode(mode, targetPos = null) {
    state.viewMode = mode;
    if (targetPos !== null) state.formPos = targetPos;
    const isForm = mode === "form";
    el.tableModeBtn.classList.toggle("active", !isForm);
    el.formModeBtn.classList.toggle("active", isForm);
    el.tableViewContainer.classList.toggle("hidden", isForm);
    el.formViewContainer.classList.toggle("hidden", !isForm);
    if (isForm) {
      renderFormEditor();
    }
  }

  el.tableModeBtn.addEventListener("click", () => setViewMode("table"));
  el.formModeBtn.addEventListener("click", () => setViewMode("form"));

  el.formPrevBtn.addEventListener("click", () => {
    if (state.formPos > 0) {
      state.formPos--;
      renderFormEditor();
    }
  });

  el.formNextBtn.addEventListener("click", () => {
    if (state.formPos < state.filteredIndices.length - 1) {
      state.formPos++;
      renderFormEditor();
    }
  });

  el.formRecordSelect.addEventListener("change", (e) => {
    state.formPos = Number(e.target.value) || 0;
    renderFormEditor();
  });

  el.formIncludeCheckbox.addEventListener("change", (e) => {
    const rowIdx = state.filteredIndices[state.formPos];
    if (rowIdx === undefined) return;
    if (e.target.checked) state.selectedRowIndices.add(rowIdx);
    else state.selectedRowIndices.delete(rowIdx);
    updateSelectionCounters();
  });

  el.formDeleteRecordBtn.addEventListener("click", () => {
    const rowIdx = state.filteredIndices[state.formPos];
    if (rowIdx === undefined) return;
    state.flatRows.splice(rowIdx, 1);
    state.slValues.splice(rowIdx, 1);
    const updatedSelected = new Set();
    state.selectedRowIndices.forEach((idx) => {
      if (idx < rowIdx) updatedSelected.add(idx);
      else if (idx > rowIdx) updatedSelected.add(idx - 1);
    });
    state.selectedRowIndices = updatedSelected;
    applyRowFilter();
    if (state.formPos >= state.filteredIndices.length) {
      state.formPos = Math.max(0, state.filteredIndices.length - 1);
    }
    renderPreview();
    showToast("Record deleted");
  });

  el.addRecordBtn.addEventListener("click", () => {
    const newRow = {};
    state.fields.forEach((f) => {
      newRow[f.key] = "";
    });
    const newIdx = state.flatRows.length;
    state.flatRows.push(newRow);
    const start = Number(el.slStartInput.value);
    const base = Number.isFinite(start) ? start : 1;
    state.slValues.push(String(base + newIdx));
    state.selectedRowIndices.add(newIdx);
    applyRowFilter();
    const posInFiltered = state.filteredIndices.indexOf(newIdx);
    state.formPos = posInFiltered >= 0 ? posInFiltered : Math.max(0, state.filteredIndices.length - 1);
    setViewMode("form", state.formPos);
    renderPreview();
    showToast("Added new person/record");
  });

  // ---------- File & JSON Parsing ----------

  function handleFile(file) {
    hideError();
    if (!file.name.toLowerCase().endsWith(".json") && file.type !== "application/json") {
      showError("Please upload a valid .json file.");
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result));
        loadJsonData(parsed, file.name);
      } catch (err) {
        showError(`Invalid JSON file: ${err.message}`);
      }
    };
    reader.onerror = () => showError("Failed to read the selected file.");
    reader.readAsText(file);
  }

  function loadJsonData(parsed, fileName) {
    hideError();
    hideStatus();
    state.rawJson = parsed;
    state.fileName = fileName;

    const datasets = discoverDatasets(parsed);
    if (datasets.length === 0) {
      showError("No exportable objects or arrays were found in this JSON file.");
      return;
    }

    state.datasets = datasets;
    state.activeDatasetIndex = 0;

    const baseName = fileName.replace(/\.json$/i, "") || "custom-export";
    el.exportFilenameInput.value = `${baseName}-export`;
    el.exportTitleInput.value = `${baseName} Report`;
    el.fileNameBadge.textContent = fileName;

    el.datasetSelect.innerHTML = "";
    datasets.forEach((ds, i) => {
      const opt = document.createElement("option");
      opt.value = String(i);
      opt.textContent = `${ds.path} (${ds.rows.length} rows)`;
      el.datasetSelect.appendChild(opt);
    });
    el.datasetPickerWrap.classList.toggle("hidden", datasets.length <= 1);

    el.uploadSection.classList.add("hidden");
    el.workspace.classList.remove("hidden");
    el.resetBtn.classList.remove("hidden");

    activateDataset();
  }

  function discoverDatasets(data) {
    const found = [];

    if (Array.isArray(data)) {
      found.push({ path: "root (array)", rows: normalizeArray(data) });
      return found;
    }

    if (data && typeof data === "object") {
      const walk = (obj, prefix) => {
        for (const [k, v] of Object.entries(obj)) {
          const nextPath = prefix ? `${prefix}.${k}` : k;
          if (Array.isArray(v) && v.length > 0) {
            found.push({ path: nextPath, rows: normalizeArray(v) });
          } else if (v && typeof v === "object" && !Array.isArray(v)) {
            walk(v, nextPath);
          }
        }
      };
      walk(data, "");

      if (found.length === 0) {
        found.push({ path: "root (object)", rows: [data] });
      }
    } else {
      found.push({ path: "root (value)", rows: [{ value: data }] });
    }

    return found;
  }

  function normalizeArray(arr) {
    return arr.map((item) => {
      if (item && typeof item === "object" && !Array.isArray(item)) {
        return item;
      }
      return { value: item };
    });
  }

  function flattenObject(obj, prefix = "", out = {}) {
    const joinArrays = el.flattenArraysCheckbox.checked;
    if (obj === null || obj === undefined) {
      if (prefix) out[prefix] = "";
      return out;
    }

    if (typeof obj !== "object") {
      if (prefix) out[prefix] = obj;
      return out;
    }

    if (Array.isArray(obj)) {
      if (joinArrays) {
        out[prefix] = obj
          .map((item) => (item && typeof item === "object" ? JSON.stringify(item) : String(item ?? "")))
          .join(", ");
      } else {
        out[prefix] = JSON.stringify(obj);
      }
      return out;
    }

    const entries = Object.entries(obj);
    if (entries.length === 0 && prefix) {
      out[prefix] = "";
      return out;
    }

    for (const [key, val] of entries) {
      const nextKey = prefix ? `${prefix}.${key}` : key;
      if (val && typeof val === "object" && !Array.isArray(val)) {
        flattenObject(val, nextKey, out);
      } else if (Array.isArray(val)) {
        flattenObject(val, nextKey, out);
      } else {
        out[nextKey] = val ?? "";
      }
    }
    return out;
  }

  function activateDataset() {
    const ds = state.datasets[state.activeDatasetIndex];
    if (!ds) return;

    state.flatRows = ds.rows.map((row) => flattenObject(row));

    const keySet = new Set();
    state.flatRows.forEach((row) => {
      Object.keys(row).forEach((k) => keySet.add(k));
    });

    state.fields = Array.from(keySet).map((key) => ({
      key,
      label: key,
      selected: true,
    }));

    state.selectedRowIndices = new Set(state.flatRows.map((_, i) => i));
    state.rowSearch = "";
    state.filterColumn = "__all__";
    state.sortKey = "";
    state.sortDir = "asc";
    el.rowSearchInput.value = "";
    el.sortDirBtn.textContent = "Asc ↑";

    resetSlNumbers(false);

    el.fileStats.textContent = `${state.flatRows.length} rows • ${state.fields.length} fields`;

    populateFilterColumnSelect();
    applyRowFilter();
    renderFieldsList();
    renderPreview();
  }

  function resetSlNumbers(shouldRender = true) {
    const start = Number(el.slStartInput.value);
    const base = Number.isFinite(start) ? start : 1;
    state.slValues = state.flatRows.map((_, i) => String(base + i));
    if (shouldRender) {
      applyRowFilter();
      renderPreview();
      showToast(`Serial numbers reset starting from ${base}`);
    }
  }

  function populateFilterColumnSelect() {
    el.filterColumnSelect.innerHTML = '<option value="__all__">All Columns</option>';
    const currentSort = state.sortKey;
    el.sortColumnSelect.innerHTML = `
      <option value="">Sort: Default</option>
      <option value="__sl__">Sort: ${el.slHeaderInput.value.trim() || "SL No"}</option>
    `;
    state.fields.forEach((f) => {
      const opt = document.createElement("option");
      opt.value = f.key;
      opt.textContent = f.label;
      el.filterColumnSelect.appendChild(opt);

      const sortOpt = document.createElement("option");
      sortOpt.value = f.key;
      sortOpt.textContent = `Sort: ${f.label}`;
      el.sortColumnSelect.appendChild(sortOpt);
    });
    el.sortColumnSelect.value = currentSort;
  }

  function applyRowFilter() {
    const q = state.rowSearch;
    const col = state.filterColumn;

    state.filteredIndices = [];
    state.flatRows.forEach((row, idx) => {
      if (!q) {
        state.filteredIndices.push(idx);
        return;
      }

      if (col === "__all__") {
        const slMatch = String(state.slValues[idx] ?? "").toLowerCase().includes(q);
        const match = slMatch || Object.values(row).some((val) =>
          String(val ?? "").toLowerCase().includes(q)
        );
        if (match) state.filteredIndices.push(idx);
      } else {
        const val = String(row[col] ?? "").toLowerCase();
        if (val.includes(q)) state.filteredIndices.push(idx);
      }
    });

    if (state.sortKey) {
      const dir = state.sortDir === "desc" ? -1 : 1;
      state.filteredIndices.sort((idxA, idxB) => {
        const valA =
          state.sortKey === "__sl__"
            ? String(state.slValues[idxA] ?? "")
            : String(state.flatRows[idxA][state.sortKey] ?? "");
        const valB =
          state.sortKey === "__sl__"
            ? String(state.slValues[idxB] ?? "")
            : String(state.flatRows[idxB][state.sortKey] ?? "");
        return valA.localeCompare(valB, undefined, { numeric: true, sensitivity: "base" }) * dir;
      });
    }
  }

  function toggleSort(key) {
    if (state.sortKey === key) {
      state.sortDir = state.sortDir === "asc" ? "desc" : "asc";
    } else {
      state.sortKey = key;
      state.sortDir = "asc";
    }
    el.sortColumnSelect.value = state.sortKey;
    el.sortDirBtn.textContent = state.sortDir === "asc" ? "Asc ↑" : "Desc ↓";
    applyRowFilter();
    renderPreview();
  }

  el.includeSlCheckbox.addEventListener("change", () => {
    el.slConfigFields.classList.toggle("hidden", !el.includeSlCheckbox.checked);
    renderPreview();
  });

  el.slHeaderInput.addEventListener("input", () => {
    populateFilterColumnSelect();
    renderPreview();
  });

  el.applySlBtn.addEventListener("click", () => resetSlNumbers(true));

  el.sortColumnSelect.addEventListener("change", (e) => {
    state.sortKey = e.target.value;
    applyRowFilter();
    renderPreview();
  });

  el.sortDirBtn.addEventListener("click", () => {
    state.sortDir = state.sortDir === "asc" ? "desc" : "asc";
    el.sortDirBtn.textContent = state.sortDir === "asc" ? "Asc ↑" : "Desc ↓";
    if (!state.sortKey) {
      state.sortKey = "__sl__";
      el.sortColumnSelect.value = "__sl__";
    }
    applyRowFilter();
    renderPreview();
  });

  // ---------- Rendering ----------

  function openAddColumnPanel() {
    el.newColNameInput.value = "";
    el.newColValueInput.value = "";
    el.fieldChipsWrap.innerHTML = "";
    state.fields.forEach((f) => {
      const chip = document.createElement("button");
      chip.type = "button";
      chip.className = "field-chip";
      chip.textContent = `{${f.key}}`;
      chip.title = `Insert {${f.key}}`;
      chip.addEventListener("click", () => {
        el.newColValueInput.value += `{${f.key}}`;
        el.newColValueInput.focus();
      });
      el.fieldChipsWrap.appendChild(chip);
    });
    el.addColumnPanel.classList.remove("hidden");
    el.newColNameInput.focus();
  }

  function createCustomColumn() {
    const colName = el.newColNameInput.value.trim();
    if (!colName) {
      showToast("Please enter a column name");
      el.newColNameInput.focus();
      return;
    }

    const template = el.newColValueInput.value;
    const baseKey = colName
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "_")
      .replace(/^_+|_+$/g, "") || "custom";
    let key = baseKey;
    let counter = 1;
    while (state.fields.some((f) => f.key === key)) {
      key = `${baseKey}_${counter++}`;
    }

    state.flatRows.forEach((row) => {
      if (!template) {
        row[key] = "";
      } else {
        row[key] = template.replace(/\{([^}]+)\}/g, (_, fieldKey) =>
          row[fieldKey] !== undefined && row[fieldKey] !== null ? String(row[fieldKey]) : ""
        );
      }
    });

    state.fields.push({
      key,
      label: colName,
      selected: true,
      isCustom: true,
    });

    el.addColumnPanel.classList.add("hidden");
    el.fileStats.textContent = `${state.flatRows.length} rows • ${state.fields.length} fields`;
    populateFilterColumnSelect();
    renderFieldsList();
    renderPreview();
    showToast(`Added column "${colName}"`);
  }

  el.toggleAddColBtn.addEventListener("click", () => {
    if (el.addColumnPanel.classList.contains("hidden")) {
      openAddColumnPanel();
    } else {
      el.addColumnPanel.classList.add("hidden");
    }
  });

  el.cancelAddColBtn.addEventListener("click", () => {
    el.addColumnPanel.classList.add("hidden");
  });

  el.confirmAddColBtn.addEventListener("click", createCustomColumn);
  el.newColNameInput.addEventListener("keydown", (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      createCustomColumn();
    }
  });

  function renderFieldsList() {
    el.fieldsList.innerHTML = "";

    state.fields.forEach((field, index) => {
      if (state.fieldSearch && !field.key.toLowerCase().includes(state.fieldSearch)) {
        return;
      }

      const item = document.createElement("div");
      item.className = "field-item";

      const top = document.createElement("div");
      top.className = "field-item-top";

      const label = document.createElement("label");
      label.className = "field-checkbox-label";

      const cb = document.createElement("input");
      cb.type = "checkbox";
      cb.checked = field.selected;
      cb.addEventListener("change", () => {
        field.selected = cb.checked;
        renderPreview();
      });

      const keySpan = document.createElement("span");
      keySpan.textContent = field.key;
      label.append(cb, keySpan);

      if (field.isCustom) {
        const badge = document.createElement("span");
        badge.className = "custom-tag";
        badge.textContent = "Custom";
        label.appendChild(badge);
      }

      const orderBtns = document.createElement("div");
      orderBtns.className = "field-order-btns";

      const upBtn = document.createElement("button");
      upBtn.type = "button";
      upBtn.className = "icon-btn";
      upBtn.title = "Move column up";
      upBtn.textContent = "↑";
      upBtn.disabled = index === 0;
      upBtn.addEventListener("click", () => moveField(index, -1));

      const downBtn = document.createElement("button");
      downBtn.type = "button";
      downBtn.className = "icon-btn";
      downBtn.title = "Move column down";
      downBtn.textContent = "↓";
      downBtn.disabled = index === state.fields.length - 1;
      downBtn.addEventListener("click", () => moveField(index, 1));

      orderBtns.append(upBtn, downBtn);

      if (field.isCustom) {
        const delBtn = document.createElement("button");
        delBtn.type = "button";
        delBtn.className = "icon-btn icon-btn-danger";
        delBtn.title = "Delete custom column";
        delBtn.textContent = "×";
        delBtn.addEventListener("click", () => {
          state.fields.splice(index, 1);
          state.flatRows.forEach((row) => delete row[field.key]);
          el.fileStats.textContent = `${state.flatRows.length} rows • ${state.fields.length} fields`;
          populateFilterColumnSelect();
          renderFieldsList();
          renderPreview();
          showToast(`Removed column "${field.label}"`);
        });
        orderBtns.appendChild(delBtn);
      }

      top.append(label, orderBtns);

      const renameInput = document.createElement("input");
      renameInput.type = "text";
      renameInput.className = "field-rename-input";
      renameInput.value = field.label;
      renameInput.placeholder = "Custom column header";
      renameInput.title = "Rename column header for export";
      renameInput.addEventListener("input", (e) => {
        field.label = e.target.value || field.key;
        renderPreviewHeaderOnly();
        saveWorkspace();
      });

      item.append(top, renameInput);
      el.fieldsList.appendChild(item);
    });
  }

  function moveField(index, delta) {
    const target = index + delta;
    if (target < 0 || target >= state.fields.length) return;
    const temp = state.fields[index];
    state.fields[index] = state.fields[target];
    state.fields[target] = temp;
    renderFieldsList();
    renderPreview();
  }

  function getActiveFields() {
    return state.fields.filter((f) => f.selected);
  }

  function getExportRows() {
    return state.filteredIndices
      .filter((idx) => state.selectedRowIndices.has(idx))
      .map((idx) => state.flatRows[idx]);
  }

  function renderPreviewHeaderOnly() {
    const activeFields = getActiveFields();
    if (activeFields.length === 0) return;

    const tr = el.previewThead.querySelector("tr");
    if (!tr) return;
    const ths = tr.querySelectorAll("th[data-field-key]");
    ths.forEach((th, i) => {
      if (activeFields[i]) th.textContent = activeFields[i].label;
    });
  }

  function updateKPIs(activeFieldsCount, filteredCount, selectedCount) {
    el.kpiTotalRows.textContent = String(state.flatRows.length);
    el.kpiActiveCols.textContent = String(activeFieldsCount);
    el.kpiFilteredRows.textContent = String(filteredCount);
    el.kpiExportRows.textContent = String(selectedCount);
  }

  function renderPreview() {
    const activeFields = getActiveFields();
    const filtered = state.filteredIndices;

    el.previewMeta.textContent = `Showing ${filtered.length} of ${state.flatRows.length} rows`;

    const selectedInFilter = filtered.filter((idx) => state.selectedRowIndices.has(idx)).length;
    el.selectedRowsCount.textContent = `${selectedInFilter} rows selected`;
    el.selectAllRowsCheckbox.checked = filtered.length > 0 && selectedInFilter === filtered.length;
    el.selectAllRowsCheckbox.indeterminate =
      selectedInFilter > 0 && selectedInFilter < filtered.length;

    el.exportSummary.textContent = `${selectedInFilter} rows × ${activeFields.length} columns selected`;
    updateKPIs(activeFields.length, filtered.length, selectedInFilter);

    el.previewThead.innerHTML = "";
    el.previewTbody.innerHTML = "";

    if (activeFields.length === 0 || filtered.length === 0) {
      el.emptyState.classList.remove("hidden");
      return;
    }
    el.emptyState.classList.add("hidden");

    const headTr = document.createElement("tr");
    const checkTh = document.createElement("th");
    checkTh.className = "col-check";
    checkTh.textContent = "✓";
    headTr.appendChild(checkTh);

    const idxTh = document.createElement("th");
    idxTh.className = "col-idx sortable-th";
    const slHeaderText = el.includeSlCheckbox.checked
      ? el.slHeaderInput.value.trim() || "SL No"
      : "#";
    idxTh.innerHTML = `${slHeaderText}${
      state.sortKey === "__sl__"
        ? `<span class="sort-indicator">${state.sortDir === "asc" ? "↑" : "↓"}</span>`
        : ""
    }`;
    idxTh.title = "Click to sort by SL No";
    idxTh.addEventListener("click", () => toggleSort("__sl__"));
    headTr.appendChild(idxTh);

    activeFields.forEach((f) => {
      const th = document.createElement("th");
      th.className = "sortable-th";
      th.dataset.fieldKey = f.key;
      th.textContent = f.label;
      if (state.sortKey === f.key) {
        const arrow = document.createElement("span");
        arrow.className = "sort-indicator";
        arrow.textContent = state.sortDir === "asc" ? "↑" : "↓";
        th.appendChild(arrow);
      }
      th.title = `Click to sort by ${f.label}`;
      th.addEventListener("click", () => toggleSort(f.key));
      headTr.appendChild(th);
    });

    const actTh = document.createElement("th");
    actTh.textContent = "Edit";
    headTr.appendChild(actTh);
    el.previewThead.appendChild(headTr);

    const previewLimit = 500;
    const slice = filtered.slice(0, previewLimit);

    const frag = document.createDocumentFragment();
    slice.forEach((rowIdx, displayIdx) => {
      const row = state.flatRows[rowIdx];
      const tr = document.createElement("tr");

      const checkTd = document.createElement("td");
      checkTd.className = "col-check";
      const cb = document.createElement("input");
      cb.type = "checkbox";
      cb.checked = state.selectedRowIndices.has(rowIdx);
      cb.addEventListener("change", () => {
        if (cb.checked) state.selectedRowIndices.add(rowIdx);
        else state.selectedRowIndices.delete(rowIdx);
        updateSelectionCounters();
      });
      checkTd.appendChild(cb);
      tr.appendChild(checkTd);

      const idxTd = document.createElement("td");
      idxTd.className = "col-idx editable-cell";
      idxTd.textContent = el.includeSlCheckbox.checked
        ? String(state.slValues[rowIdx] ?? displayIdx + 1)
        : String(displayIdx + 1);
      if (el.includeSlCheckbox.checked) {
        idxTd.title = "Double-click to customize SL No";
        idxTd.addEventListener("dblclick", () => {
          if (idxTd.querySelector("input")) return;
          const input = document.createElement("input");
          input.type = "text";
          input.className = "cell-inline-input";
          input.value = String(state.slValues[rowIdx] ?? "");
          idxTd.innerHTML = "";
          idxTd.appendChild(input);
          input.focus();
          input.select();

          const commit = () => {
            state.slValues[rowIdx] = input.value;
            idxTd.textContent = input.value;
            if (state.sortKey === "__sl__") {
              applyRowFilter();
              renderPreview();
            } else {
              saveWorkspace();
            }
          };

          input.addEventListener("blur", commit);
          input.addEventListener("keydown", (e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              input.blur();
            } else if (e.key === "Escape") {
              idxTd.textContent = String(state.slValues[rowIdx] ?? "");
            }
          });
        });
      }
      tr.appendChild(idxTd);

      activeFields.forEach((f) => {
        const td = document.createElement("td");
        td.className = "editable-cell";
        td.title = "Double-click to edit cell";
        const val = row[f.key];

        const renderCellContent = (currentVal) => {
          td.innerHTML = "";
          if (typeof currentVal === "boolean") {
            const badge = document.createElement("span");
            badge.className = `bool-badge ${currentVal ? "bool-true" : "bool-false"}`;
            badge.textContent = String(currentVal);
            td.appendChild(badge);
          } else if (typeof currentVal === "number") {
            td.classList.add("cell-mono");
            td.textContent = String(currentVal);
          } else {
            td.classList.remove("cell-mono");
            const text = String(currentVal ?? "");
            td.textContent = text;
            td.title = text ? `${text} (double-click to edit)` : "Double-click to edit";
          }
        };

        renderCellContent(val);

        td.addEventListener("dblclick", () => {
          if (td.querySelector("input")) return;
          const input = document.createElement("input");
          input.type = "text";
          input.className = "cell-inline-input";
          input.value = String(row[f.key] ?? "");
          td.innerHTML = "";
          td.appendChild(input);
          input.focus();
          input.select();

          const commit = () => {
            row[f.key] = input.value;
            renderCellContent(row[f.key]);
            saveWorkspace();
          };

          input.addEventListener("blur", commit);
          input.addEventListener("keydown", (e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              input.blur();
            } else if (e.key === "Escape") {
              renderCellContent(row[f.key]);
            }
          });
        });

        tr.appendChild(td);
      });

      const actTd = document.createElement("td");
      const editBtn = document.createElement("button");
      editBtn.type = "button";
      editBtn.className = "btn-row-edit";
      editBtn.textContent = "Form";
      editBtn.title = "Edit this person in Form View";
      editBtn.addEventListener("click", () => setViewMode("form", displayIdx));
      actTd.appendChild(editBtn);
      tr.appendChild(actTd);

      frag.appendChild(tr);
    });

    el.previewTbody.appendChild(frag);
    if (filtered.length > previewLimit) {
      el.previewMeta.textContent += ` (previewing first ${previewLimit})`;
    }
    if (state.viewMode === "form") {
      renderFormEditor();
    }
    saveWorkspace();
  }

  function renderFormEditor() {
    const filtered = state.filteredIndices;
    const activeFields = getActiveFields();
    el.formFieldsGrid.innerHTML = "";
    el.formRecordSelect.innerHTML = "";

    if (filtered.length === 0 || activeFields.length === 0) {
      el.formFieldsGrid.innerHTML =
        '<div class="empty-state"><p>No records or fields available to edit.</p></div>';
      el.formPrevBtn.disabled = true;
      el.formNextBtn.disabled = true;
      el.formDeleteRecordBtn.disabled = true;
      return;
    }

    if (state.formPos < 0) state.formPos = 0;
    if (state.formPos >= filtered.length) state.formPos = filtered.length - 1;

    const firstKey = activeFields[0]?.key;
    filtered.forEach((rIdx, pos) => {
      const opt = document.createElement("option");
      opt.value = String(pos);
      const sl = el.includeSlCheckbox.checked ? state.slValues[rIdx] || pos + 1 : pos + 1;
      const previewVal = firstKey ? String(state.flatRows[rIdx][firstKey] ?? "").trim() : "";
      opt.textContent = `#${sl}${previewVal ? " — " + previewVal.slice(0, 28) : ""} (${pos + 1}/${filtered.length})`;
      el.formRecordSelect.appendChild(opt);
    });
    el.formRecordSelect.value = String(state.formPos);

    el.formPrevBtn.disabled = state.formPos === 0;
    el.formNextBtn.disabled = state.formPos === filtered.length - 1;
    el.formDeleteRecordBtn.disabled = false;

    const rowIdx = filtered[state.formPos];
    const row = state.flatRows[rowIdx];
    el.formIncludeCheckbox.checked = state.selectedRowIndices.has(rowIdx);

    if (el.includeSlCheckbox.checked) {
      const slCard = document.createElement("div");
      slCard.className = "form-field-card";
      const slLabel = document.createElement("label");
      slLabel.textContent = el.slHeaderInput.value.trim() || "SL No";
      const slInput = document.createElement("input");
      slInput.type = "text";
      slInput.className = "input-text";
      slInput.value = String(state.slValues[rowIdx] ?? "");
      slInput.addEventListener("input", (e) => {
        state.slValues[rowIdx] = e.target.value;
        saveWorkspace();
      });
      slCard.append(slLabel, slInput);
      el.formFieldsGrid.appendChild(slCard);
    }

    activeFields.forEach((f) => {
      const card = document.createElement("div");
      card.className = "form-field-card";
      const label = document.createElement("label");
      label.textContent = f.label;
      const input = document.createElement("input");
      input.type = "text";
      input.className = "input-text";
      input.value = String(row[f.key] ?? "");
      input.placeholder = `Enter ${f.label}...`;
      input.addEventListener("input", (e) => {
        row[f.key] = e.target.value;
        saveWorkspace();
      });
      card.append(label, input);
      el.formFieldsGrid.appendChild(card);
    });
  }

  function updateSelectionCounters() {
    const activeFields = getActiveFields();
    const filtered = state.filteredIndices;
    const selectedInFilter = filtered.filter((idx) => state.selectedRowIndices.has(idx)).length;
    el.selectedRowsCount.textContent = `${selectedInFilter} rows selected`;
    el.selectAllRowsCheckbox.checked = filtered.length > 0 && selectedInFilter === filtered.length;
    el.selectAllRowsCheckbox.indeterminate =
      selectedInFilter > 0 && selectedInFilter < filtered.length;
    el.exportSummary.textContent = `${selectedInFilter} rows × ${activeFields.length} columns selected`;
    updateKPIs(activeFields.length, filtered.length, selectedInFilter);
    saveWorkspace();
  }

  // ---------- Export Helpers ----------

  function getExportPayload() {
    const fields = getActiveFields();
    const selectedIndices = state.filteredIndices.filter((idx) =>
      state.selectedRowIndices.has(idx)
    );
    if (fields.length === 0) {
      showStatus("Select at least one field before exporting.", true);
      return null;
    }
    if (selectedIndices.length === 0) {
      showStatus("Select at least one row before exporting.", true);
      return null;
    }

    const filename = (el.exportFilenameInput.value.trim() || "custom-export").replace(
      /[\\/:*?"<>|]/g,
      "_"
    );
    const title = el.exportTitleInput.value.trim() || "Exported JSON Data";

    const includeSl = el.includeSlCheckbox.checked;
    const slHeader = el.slHeaderInput.value.trim() || "SL No";

    const headers = includeSl
      ? [slHeader, ...fields.map((f) => f.label)]
      : fields.map((f) => f.label);

    const body = selectedIndices.map((idx) => {
      const row = state.flatRows[idx];
      const cells = fields.map((f) => String(row[f.key] ?? ""));
      return includeSl ? [String(state.slValues[idx] ?? ""), ...cells] : cells;
    });

    return { filename, title, headers, body };
  }

  function triggerDownload(blob, filename) {
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  function exportCsv() {
    const payload = getExportPayload();
    if (!payload) return;

    const escapeCell = (val) => {
      const str = String(val ?? "");
      if (/[",\r\n]/.test(str)) {
        return `"${str.replace(/"/g, '""')}"`;
      }
      return str;
    };

    const lines = [
      payload.headers.map(escapeCell).join(","),
      ...payload.body.map((row) => row.map(escapeCell).join(",")),
    ];

    const csvContent = "\uFEFF" + lines.join("\r\n");
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    triggerDownload(blob, `${payload.filename}.csv`);
    const msg = `Exported ${payload.body.length} rows to ${payload.filename}.csv`;
    showStatus(msg);
    showToast(msg);
  }

  function hasNonLatin1(payload) {
    const nonLatin1 = /[^\u0000-\u00FF]/;
    if (nonLatin1.test(payload.title)) return true;
    if (payload.headers.some((h) => nonLatin1.test(h))) return true;
    return payload.body.some((row) => row.some((cell) => nonLatin1.test(cell)));
  }

  async function exportPdf() {
    const payload = getExportPayload();
    if (!payload) return;

    if (!window.jspdf || !window.jspdf.jsPDF) {
      showStatus("PDF library failed to load. Please check your internet connection.", true);
      return;
    }

    const orientationPref = el.pdfOrientationSelect.value;
    const orientation =
      orientationPref === "auto"
        ? payload.headers.length > 5
          ? "landscape"
          : "portrait"
        : orientationPref;

    if (hasNonLatin1(payload)) {
      if (typeof window.html2canvas === "function") {
        await exportPdfUnicode(payload, orientation);
        return;
      }
      openPrintFallback(payload);
      return;
    }

    const { jsPDF } = window.jspdf;
    const doc = new jsPDF({ orientation, unit: "pt", format: "a4" });

    doc.setFontSize(16);
    doc.text(payload.title, 40, 42);
    doc.setFontSize(9);
    doc.setTextColor(100);
    doc.text(
      `Generated: ${new Date().toLocaleString()}  •  Rows: ${payload.body.length}  •  Columns: ${payload.headers.length}`,
      40,
      58
    );

    if (typeof doc.autoTable === "function") {
      doc.autoTable({
        head: [payload.headers],
        body: payload.body,
        startY: 64,
        theme: "grid",
        styles: {
          fontSize: 7.8,
          cellPadding: 3,
          overflow: "linebreak",
          textColor: [15, 23, 42],
          lineColor: [203, 213, 225],
          lineWidth: 0.4,
        },
        headStyles: {
          fillColor: [241, 245, 249],
          textColor: [15, 23, 42],
          fontStyle: "bold",
          lineColor: [203, 213, 225],
          lineWidth: 0.4,
        },
        margin: { top: 34, left: 32, right: 32, bottom: 28 },
      });
    }

    const pdfBlob = doc.output("blob");
    openPdfPreview(pdfBlob, payload.filename, payload.body.length);
  }

  function openPdfPreview(blob, filename, rowCount) {
    closePdfPreview();
    const url = URL.createObjectURL(blob);
    pendingPdf = { blob, url, filename, rowCount };
    el.pdfPreviewFilename.textContent = `${filename}.pdf`;
    el.pdfPreviewFrame.src = url;
    el.pdfPreviewModal.classList.remove("hidden");
    showStatus(`Previewing ${filename}.pdf (${rowCount} rows)`);
  }

  function closePdfPreview() {
    el.pdfPreviewModal.classList.add("hidden");
    el.pdfPreviewFrame.src = "";
    if (pendingPdf && pendingPdf.url) {
      URL.revokeObjectURL(pendingPdf.url);
    }
    pendingPdf = null;
  }

  el.closePdfModalBtn.addEventListener("click", closePdfPreview);
  el.pdfPreviewModal.addEventListener("click", (e) => {
    if (e.target === el.pdfPreviewModal) closePdfPreview();
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !el.pdfPreviewModal.classList.contains("hidden")) {
      closePdfPreview();
    }
  });

  el.confirmDownloadPdfBtn.addEventListener("click", () => {
    if (!pendingPdf) return;
    const { blob, filename, rowCount } = pendingPdf;
    triggerDownload(blob, `${filename}.pdf`);
    closePdfPreview();
    const msg = `Exported ${rowCount} rows to ${filename}.pdf`;
    showStatus(msg);
    showToast(msg);
  });

  async function exportPdfUnicode(payload, orientation) {
    showStatus("Rendering Unicode/Malayalam PDF...");
    if (document.fonts && document.fonts.ready) {
      await document.fonts.ready;
    }

    const { jsPDF } = window.jspdf;
    const doc = new jsPDF({ orientation, unit: "pt", format: "a4" });
    const pageW = doc.internal.pageSize.getWidth();
    const pageH = doc.internal.pageSize.getHeight();
    const margin = 28;
    const contentW = pageW - margin * 2;

    const containerWidthPx = orientation === "landscape" ? 1140 : 820;
    const maxH = pageH - margin * 2;
    const targetHeightPx = Math.floor(containerWidthPx * (maxH / contentW));

    const esc = (s) =>
      String(s ?? "")
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;");

    const sandbox = document.createElement("div");
    sandbox.style.cssText = `
      position: fixed;
      left: -99999px;
      top: 0;
      width: ${containerWidthPx}px;
      background: #ffffff;
      color: #0f172a;
      font-family: "Noto Sans Malayalam", "Nirmala UI", "Kartika", "Inter", sans-serif;
      padding: 10px 12px;
      box-sizing: border-box;
    `;
    document.body.appendChild(sandbox);

    try {
      const pages = [];
      let cursor = 0;

      while (cursor < payload.body.length) {
        const pageIndex = pages.length;
        const headerHtml =
          pageIndex === 0
            ? `<div style="margin-bottom:6px;">
                 <div style="font-size:16px;font-weight:700;color:#0f172a;margin-bottom:2px;">${esc(payload.title)}</div>
                 <div style="font-size:9.5px;color:#64748b;">Generated: ${esc(new Date().toLocaleString())} &bull; Rows: ${payload.body.length} &bull; Columns: ${payload.headers.length}</div>
               </div>`
            : `<div style="font-size:9.5px;color:#64748b;margin-bottom:5px;">${esc(payload.title)} &mdash; Page ${pageIndex + 1}</div>`;

        sandbox.innerHTML = `
          ${headerHtml}
          <table style="width:100%;border-collapse:collapse;font-size:10px;line-height:1.25;">
            <thead>
              <tr style="background:#f1f5f9;color:#0f172a;">
                ${payload.headers
                  .map(
                    (h) =>
                      `<th style="padding:4px 7px;text-align:left;font-weight:600;border:1px solid #cbd5e1;">${esc(h)}</th>`
                  )
                  .join("")}
              </tr>
            </thead>
            <tbody></tbody>
          </table>
        `;

        const tbody = sandbox.querySelector("tbody");
        const pageRows = [];

        while (cursor < payload.body.length) {
          const row = payload.body[cursor];
          const tr = document.createElement("tr");
          tr.style.background = "#ffffff";
          tr.innerHTML = row
            .map(
              (cell) =>
                `<td style="padding:3.5px 7px;border:1px solid #cbd5e1;color:#0f172a;word-break:break-word;">${esc(cell)}</td>`
            )
            .join("");
          tbody.appendChild(tr);

          if (sandbox.scrollHeight > targetHeightPx && pageRows.length > 0) {
            tbody.removeChild(tr);
            break;
          }

          pageRows.push(row);
          cursor++;
        }

        const canvas = await window.html2canvas(sandbox, {
          scale: 2,
          backgroundColor: "#ffffff",
          useCORS: true,
        });

        pages.push(canvas);
      }

      for (let i = 0; i < pages.length; i++) {
        const canvas = pages[i];
        const imgData = canvas.toDataURL("image/png");
        let drawW = contentW;
        let drawH = (canvas.height * drawW) / canvas.width;
        if (drawH > maxH) {
          drawH = maxH;
          drawW = (canvas.width * drawH) / canvas.height;
        }
        if (i > 0) doc.addPage();
        doc.addImage(imgData, "PNG", margin, margin, drawW, drawH);
      }

      const pdfBlob = doc.output("blob");
      openPdfPreview(pdfBlob, payload.filename, payload.body.length);
    } finally {
      sandbox.remove();
    }
  }

  function openPrintFallback(payload) {
    const esc = (s) =>
      String(s ?? "")
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;");
    const win = window.open("", "_blank");
    if (!win) {
      showStatus("Allow popups to print Unicode PDF while offline.", true);
      return;
    }
    win.document.write(`<!DOCTYPE html><html><head><meta charset="utf-8"><title>${esc(payload.title)}</title>
      <style>
        body{font-family:"Noto Sans Malayalam","Nirmala UI",sans-serif;padding:24px;color:#0f172a;}
        table{width:100%;border-collapse:collapse;font-size:12px;}
        th{background:#f1f5f9;color:#0f172a;padding:8px;text-align:left;border:1px solid #cbd5e1;}
        td{padding:7px 8px;border:1px solid #cbd5e1;}
      </style></head><body>
      <h2>${esc(payload.title)}</h2>
      <table><thead><tr>${payload.headers.map((h) => `<th>${esc(h)}</th>`).join("")}</tr></thead>
      <tbody>${payload.body.map((r) => `<tr>${r.map((c) => `<td>${esc(c)}</td>`).join("")}</tr>`).join("")}</tbody></table>
      <script>window.onload=()=>{window.print();};</script></body></html>`);
    win.document.close();
  }

  async function exportWord() {
    const payload = getExportPayload();
    if (!payload) return;

    if (typeof window.JSZip === "function") {
      try {
        const blob = await buildDocxBlob(payload);
        triggerDownload(blob, `${payload.filename}.docx`);
        const msg = `Exported ${payload.body.length} rows to ${payload.filename}.docx`;
        showStatus(msg);
        showToast(msg);
        return;
      } catch (err) {
        console.error("DOCX build failed, falling back to .doc:", err);
      }
    }

    const esc = (s) =>
      String(s)
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;");

    const html = `
      <html xmlns:o="urn:schemas-microsoft-com:office:office"
            xmlns:w="urn:schemas-microsoft-com:office:word"
            xmlns="http://www.w3.org/TR/REC-html40">
      <head><meta charset="utf-8"><title>${esc(payload.title)}</title></head>
      <body style="font-family:Segoe UI,Arial,sans-serif;">
        <h2>${esc(payload.title)}</h2>
        <p style="color:#555;font-size:12px;">Generated: ${esc(new Date().toLocaleString())} | Rows: ${payload.body.length}</p>
        <table border="1" cellspacing="0" cellpadding="6" style="border-collapse:collapse;width:100%;font-size:12px;">
          <thead>
            <tr style="background:#2563eb;color:#ffffff;">
              ${payload.headers.map((h) => `<th>${esc(h)}</th>`).join("")}
            </tr>
          </thead>
          <tbody>
            ${payload.body
              .map(
                (row) =>
                  `<tr>${row.map((cell) => `<td>${esc(cell)}</td>`).join("")}</tr>`
              )
              .join("")}
          </tbody>
        </table>
      </body></html>`;

    const blob = new Blob(["\uFEFF", html], { type: "application/msword" });
    triggerDownload(blob, `${payload.filename}.doc`);
    const msg = `Exported ${payload.body.length} rows to ${payload.filename}.doc`;
    showStatus(msg);
    showToast(msg);
  }

  async function buildDocxBlob(payload) {
    const zip = new window.JSZip();

    const escXml = (s) =>
      String(s ?? "")
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&apos;");

    const contentTypes = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
  <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
  <Default Extension="xml" ContentType="application/xml"/>
  <Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/>
</Types>`;

    const rootRels = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/>
</Relationships>`;

    const makeCell = (text, isHeader = false) => {
      const shd = isHeader ? `<w:shd w:val="clear" w:color="auto" w:fill="2563EB"/>` : "";
      const rPr = isHeader
        ? `<w:rPr><w:b/><w:color w:val="FFFFFF"/><w:sz w:val="20"/></w:rPr>`
        : `<w:rPr><w:sz w:val="19"/></w:rPr>`;
      return `<w:tc>
        <w:tcPr>${shd}<w:tcMar><w:top w:w="90" w:type="dxa"/><w:bottom w:w="90" w:type="dxa"/><w:left w:w="120" w:type="dxa"/><w:right w:w="120" w:type="dxa"/></w:tcMar></w:tcPr>
        <w:p><w:r>${rPr}<w:t xml:space="preserve">${escXml(text)}</w:t></w:r></w:p>
      </w:tc>`;
    };

    const headerRowXml = `<w:tr><w:trPr><w:tblHeader/></w:trPr>${payload.headers
      .map((h) => makeCell(h, true))
      .join("")}</w:tr>`;

    const bodyRowsXml = payload.body
      .map((row) => `<w:tr>${row.map((cell) => makeCell(cell, false)).join("")}</w:tr>`)
      .join("");

    const documentXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">
  <w:body>
    <w:p>
      <w:r><w:rPr><w:b/><w:sz w:val="32"/><w:color w:val="0F172A"/></w:rPr><w:t>${escXml(payload.title)}</w:t></w:r>
    </w:p>
    <w:p>
      <w:r><w:rPr><w:sz w:val="18"/><w:color w:val="64748B"/></w:rPr><w:t>Generated: ${escXml(new Date().toLocaleString())} | Rows: ${payload.body.length} | Columns: ${payload.headers.length}</w:t></w:r>
    </w:p>
    <w:tbl>
      <w:tblPr>
        <w:tblW w:w="5000" w:type="pct"/>
        <w:tblBorders>
          <w:top w:val="single" w:sz="4" w:space="0" w:color="CBD5E1"/>
          <w:left w:val="single" w:sz="4" w:space="0" w:color="CBD5E1"/>
          <w:bottom w:val="single" w:sz="4" w:space="0" w:color="CBD5E1"/>
          <w:right w:val="single" w:sz="4" w:space="0" w:color="CBD5E1"/>
          <w:insideH w:val="single" w:sz="4" w:space="0" w:color="E2E8F0"/>
          <w:insideV w:val="single" w:sz="4" w:space="0" w:color="E2E8F0"/>
        </w:tblBorders>
      </w:tblPr>
      ${headerRowXml}
      ${bodyRowsXml}
    </w:tbl>
    <w:sectPr>
      <w:pgSz w:w="15840" w:h="12240" w:orient="landscape"/>
      <w:pgMar w:top="720" w:right="720" w:bottom="720" w:left="720"/>
    </w:sectPr>
  </w:body>
</w:document>`;

    zip.file("[Content_Types].xml", contentTypes);
    zip.file("_rels/.rels", rootRels);
    zip.file("word/document.xml", documentXml);

    return zip.generateAsync({
      type: "blob",
      mimeType: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    });
  }

  const STORAGE_KEY = "json-studio-workspace-v1";
  let saveTimer = null;

  function saveWorkspace() {
    if (!state.rawJson && state.flatRows.length === 0) return;
    clearTimeout(saveTimer);
    saveTimer = setTimeout(() => {
      try {
        const snapshot = {
          fileName: state.fileName,
          datasets: state.datasets,
          activeDatasetIndex: state.activeDatasetIndex,
          flatRows: state.flatRows,
          fields: state.fields,
          slValues: state.slValues,
          selectedRowIndices: Array.from(state.selectedRowIndices),
          rowSearch: state.rowSearch,
          filterColumn: state.filterColumn,
          sortKey: state.sortKey,
          sortDir: state.sortDir,
          settings: {
            title: el.exportTitleInput.value,
            filename: el.exportFilenameInput.value,
            pdfOrientation: el.pdfOrientationSelect.value,
            pdfRowsPerPage: el.pdfRowsPerPageInput.value,
            flattenArrays: el.flattenArraysCheckbox.checked,
            includeSl: el.includeSlCheckbox.checked,
            slHeader: el.slHeaderInput.value,
            slStart: el.slStartInput.value,
          },
        };
        localStorage.setItem(STORAGE_KEY, JSON.stringify(snapshot));
      } catch (err) {
        console.warn("Could not save workspace to localStorage:", err);
      }
    }, 200);
  }

  function restoreWorkspace() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return;
      const snap = JSON.parse(raw);
      if (!snap || !Array.isArray(snap.flatRows) || !Array.isArray(snap.fields)) return;

      state.rawJson = snap.datasets?.[snap.activeDatasetIndex]?.rows || snap.flatRows;
      state.fileName = snap.fileName || "restored-data.json";
      state.datasets = Array.isArray(snap.datasets) ? snap.datasets : [{ path: "root", rows: snap.flatRows }];
      state.activeDatasetIndex = snap.activeDatasetIndex || 0;
      state.flatRows = snap.flatRows;
      state.fields = snap.fields;
      state.slValues = Array.isArray(snap.slValues) ? snap.slValues : [];
      state.selectedRowIndices = new Set(Array.isArray(snap.selectedRowIndices) ? snap.selectedRowIndices : []);
      state.rowSearch = snap.rowSearch || "";
      state.filterColumn = snap.filterColumn || "__all__";
      state.sortKey = snap.sortKey || "";
      state.sortDir = snap.sortDir || "asc";

      if (snap.settings) {
        el.exportTitleInput.value = snap.settings.title ?? "Exported JSON Data";
        el.exportFilenameInput.value = snap.settings.filename ?? "custom-export";
        el.pdfOrientationSelect.value = snap.settings.pdfOrientation ?? "auto";
        el.pdfRowsPerPageInput.value = String(Math.max(25, Number(snap.settings.pdfRowsPerPage) || 25));
        el.flattenArraysCheckbox.checked = snap.settings.flattenArrays !== false;
        el.includeSlCheckbox.checked = snap.settings.includeSl !== false;
        el.slHeaderInput.value = snap.settings.slHeader ?? "SL No";
        el.slStartInput.value = snap.settings.slStart ?? "1";
      }

      el.slConfigFields.classList.toggle("hidden", !el.includeSlCheckbox.checked);
      el.rowSearchInput.value = state.rowSearch;
      el.sortDirBtn.textContent = state.sortDir === "asc" ? "Asc ↑" : "Desc ↓";
      el.fileNameBadge.textContent = state.fileName;
      el.fileStats.textContent = `${state.flatRows.length} rows • ${state.fields.length} fields`;

      el.datasetSelect.innerHTML = "";
      state.datasets.forEach((ds, i) => {
        const opt = document.createElement("option");
        opt.value = String(i);
        opt.textContent = `${ds.path} (${ds.rows.length} rows)`;
        el.datasetSelect.appendChild(opt);
      });
      el.datasetSelect.value = String(state.activeDatasetIndex);
      el.datasetPickerWrap.classList.toggle("hidden", state.datasets.length <= 1);

      el.uploadSection.classList.add("hidden");
      el.workspace.classList.remove("hidden");
      el.resetBtn.classList.remove("hidden");

      populateFilterColumnSelect();
      el.filterColumnSelect.value = state.filterColumn;
      applyRowFilter();
      renderFieldsList();
      renderPreview();
      showToast("Restored your previous session from local storage");
    } catch (err) {
      console.warn("Could not restore workspace:", err);
    }
  }

  function exportJson() {
    const payload = getExportPayload();
    if (!payload) return;

    const jsonArray = payload.body.map((row) => {
      const obj = {};
      payload.headers.forEach((header, idx) => {
        obj[header] = row[idx];
      });
      return obj;
    });

    const blob = new Blob([JSON.stringify(jsonArray, null, 2)], {
      type: "application/json;charset=utf-8;",
    });
    triggerDownload(blob, `${payload.filename}.json`);
    const msg = `Exported ${jsonArray.length} rows to ${payload.filename}.json`;
    showStatus(msg);
    showToast(msg);
  }

  // ---------- UI Helpers ----------

  function resetApp() {
    localStorage.removeItem(STORAGE_KEY);
    state.rawJson = null;
    state.datasets = [];
    state.flatRows = [];
    state.fields = [];
    state.slValues = [];
    state.filteredIndices = [];
    state.selectedRowIndices.clear();
    el.workspace.classList.add("hidden");
    el.resetBtn.classList.add("hidden");
    el.uploadSection.classList.remove("hidden");
    hideError();
    hideStatus();
    showToast("Cleared saved session");
  }

  function showError(msg) {
    el.fileError.textContent = msg;
    el.fileError.classList.remove("hidden");
  }

  function hideError() {
    el.fileError.classList.add("hidden");
  }

  function showStatus(msg, isError = false) {
    el.exportStatus.textContent = msg;
    el.exportStatus.className = `alert ${isError ? "alert-error" : "alert-info"}`;
    el.exportStatus.classList.remove("hidden");
  }

  function hideStatus() {
    el.exportStatus.classList.add("hidden");
  }

  function showToast(msg) {
    el.toast.textContent = msg;
    el.toast.classList.remove("hidden");
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      el.toast.classList.add("hidden");
    }, 3200);
  }

  initTheme();
  restoreWorkspace();
})();
