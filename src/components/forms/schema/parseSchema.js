import { parseAdditionalInfo } from './parseAdditionalInfo';
import { resolveFieldType } from './fieldTypeMap';

/**
 * Normalize a single field from the backend into internal format.
 * @param {Object} raw - Raw field from API
 * @param {string[]} sectionPath - Path of section names
 * @param {string} [sectionType] - Section type override (e.g. 'documents')
 */
function normalizeField(raw, sectionPath, sectionType) {
  const info = parseAdditionalInfo(raw.Additional_Info);
  // If field is in a Documents section and has no explicit type, treat as document upload
  const fieldType = sectionType === 'documents' && !raw.type && !info.type
    ? 'document'
    : resolveFieldType(raw.type, info.type);

  // Build transforms array
  const transforms = [];
  if (info.AllCaps) transforms.push('allCaps');
  if (info.FirstCharCap) transforms.push('firstCharCap');
  if (info.spaceNotAllowed) transforms.push('noSpaces');

  return {
    name: raw.name,
    label: raw.label || raw.name,
    fieldType,
    required: !!raw.isRequired,
    disabled: !!raw.disabled,
    serialNumber: raw.Serial_Number || 0,
    sectionPath,

    // Dropdown content
    dropdownContent: raw.dropdowncontent || [],

    // From Additional_Info
    additionalInfo: info,
    masterName: info.masterName || null,
    autoFocus: info.autoFocus || false,
    transforms,

    // For masked input
    mask: info.mask || null,
    inputBoxNumber: info.inputBoxNumber || null,
    inputDigitLimit: info.inputDigitLimit || null,

    // For radio
    radioOptions: info.Type_1 || info.Type_2
      ? { option1: info.Type_1 || 'Yes', option2: info.Type_2 || 'No' }
      : null,

    // For async-search-select
    fieldCount: info.fieldCount || 3,
    variable: info.variable || null,
    emtQuery: info.EMTQuery || null,
    referenceField: info.Reference_field || null,
    notSearchable: info.notSearchable || false,

    // For api-button-input
    header: info.header || null,

    // Layout
    breakLine: info.break || false,

    // Raw reference for custom extensions
    _raw: raw,
  };
}

/**
 * Process a flat list of fields from a section, handling Sidebyside groups.
 * Returns an array of field names/groups in rendering order.
 */
function processFieldList(rawFields, sectionPath, fieldsMap, sectionType) {
  const layout = [];

  for (const raw of rawFields) {
    if (raw.name === 'Sidebyside' && raw.Subfields) {
      // Side-by-side group
      const group = {
        type: 'sideBySide',
        label: raw.Label || null,
        fields: [],
      };
      for (const sub of raw.Subfields) {
        const field = normalizeField(sub, sectionPath, sectionType);
        fieldsMap[field.name] = field;
        group.fields.push(field.name);
      }
      layout.push(group);
    } else {
      const field = normalizeField(raw, sectionPath, sectionType);
      fieldsMap[field.name] = field;
      layout.push(field.name);
    }
  }

  return layout;
}

/**
 * Detect the section type: 'Documents' sections render as document upload fields.
 */
function detectSectionType(name) {
  if (name === 'Documents') return 'documents';
  return 'fields';
}

/**
 * Build dependency graph from field configs.
 */
function buildDependencies(fieldsMap) {
  const deps = {};
  for (const [name, field] of Object.entries(fieldsMap)) {
    const info = field.additionalInfo;
    if (!info) continue;

    const dep = {};

    if (info.dependOn) {
      dep.visibility = {
        sourceSection: info.dependOn.section,
        sourceField: info.dependOn.name,
        visibleOn: info.dependOn.visibleOn,
      };
    }

    if (info.disableDependOn) {
      dep.disabled = {
        sourceSection: info.disableDependOn.section,
        sourceField: info.disableDependOn.disableOn,
        disableOnValue: info.disableDependOn.disableOnValue,
        valueName: info.disableDependOn.name,
        defaultValue: info.disableDependOn.value,
      };
    }

    if (info.enableDependOn) {
      dep.enabled = {
        sourceSection: info.enableDependOn.section,
        sourceField: info.enableDependOn.disableOn,
        disableOnValue: info.enableDependOn.disableOnValue,
        valueName: info.enableDependOn.name,
        defaultValue: info.enableDependOn.value,
      };
    }

    if (info.valueDependOn) {
      dep.valueCopy = {
        sourceField: info.valueDependOn.field,
        sourceValue: info.valueDependOn.value,
      };
    }

    if (info.Reference_field) {
      dep.cascade = {
        referenceField: info.Reference_field,
      };
    }

    if (Object.keys(dep).length > 0) {
      deps[name] = dep;
    }
  }
  return deps;
}

/**
 * Parse the raw backend API response into a NormalizedFormConfig.
 *
 * Handles two formats:
 * 1. Simple: sections have `fields` array directly
 * 2. Complex: top-level items have `sections` array (ParentVerticalSection)
 *
 * @param {Object} apiResponse - The raw API response (or just the formSectionAndFields array)
 * @returns {Object} NormalizedFormConfig
 */
export function parseSchema(apiResponse) {
  // Accept either { formSectionAndFields: [...] } or { data: { formSectionAndFields: [...] } } or just the array
  let rawSections = apiResponse;
  if (apiResponse?.data?.formSectionAndFields) {
    rawSections = apiResponse.data.formSectionAndFields;
  } else if (apiResponse?.formSectionAndFields) {
    rawSections = apiResponse.formSectionAndFields;
  }

  if (!Array.isArray(rawSections)) {
    return { fields: {}, sections: [], columns: null, dependencies: {} };
  }

  const fieldsMap = {};
  const sections = [];
  let isMultiColumn = false;

  // Detect if this is a multi-column form (ParentVerticalSection pattern)
  if (rawSections.length > 0 && rawSections[0].sections) {
    isMultiColumn = true;
  }

  if (isMultiColumn) {
    // Complex multi-column layout
    const columns = [];

    for (const parent of rawSections) {
      const column = {
        name: parent.name,
        serialNumber: parent.Serial_Number || 0,
        sections: [],
      };

      if (parent.sections) {
        for (const sec of parent.sections) {
          const sectionType = detectSectionType(sec.name);
          const sectionPath = [parent.name, sec.name];
          const layout = processFieldList(sec.fields || [], sectionPath, fieldsMap, sectionType);

          const section = {
            id: sec._id,
            name: sec.name,
            serialNumber: sec.Serial_Number || 0,
            type: sectionType,
            layout,
          };

          column.sections.push(section);
          sections.push(section);
        }
      }

      columns.push(column);
    }

    const dependencies = buildDependencies(fieldsMap);

    return {
      fields: fieldsMap,
      sections,
      columns,
      dependencies,
    };
  } else {
    // Simple flat layout
    for (const sec of rawSections) {
      const sectionType = detectSectionType(sec.name);
      const sectionPath = [sec.name];
      const layout = processFieldList(sec.fields || [], sectionPath, fieldsMap, sectionType);

      sections.push({
        id: sec._id,
        name: sec.name,
        serialNumber: sec.Serial_Number || 0,
        type: sectionType,
        layout,
      });
    }

    const dependencies = buildDependencies(fieldsMap);

    return {
      fields: fieldsMap,
      sections,
      columns: null,
      dependencies,
    };
  }
}
