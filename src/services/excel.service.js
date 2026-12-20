
const ExcelJS = require("exceljs");

// Convert Excel cell values into simple JavaScript values
const normalizeCellValue = (value) => {
  if (value instanceof Date) {
    return value.toISOString();
  }

  if (value && typeof value === "object") {
    if ("formula" in value) {
      return value.result ?? null;
    }

    if ("sharedFormula" in value) {
      return value.result ?? null;
    }

    if ("richText" in value) {
      return value.richText
        .map((item) => item.text)
        .join("");
    }

    if ("hyperlink" in value) {
      return value.text || value.hyperlink;
    }

    if ("text" in value) {
      return value.text;
    }
  }

  return value ?? null;
};

// Check whether a cell is empty
const isEmpty = (value) => {
  return (
    value === null ||
    value === undefined ||
    (typeof value === "string" && value.trim() === "")
  );
};

// Detect headers conservatively using only the first row
const detectHeaderRow = (rows) => {
  const firstRow = rows.find(
    (row) => row.rowNumber === 1
  );

  if (!firstRow) {
    return {
      rowNumber: null,
      confidence: "low",
    };
  }

  const values = firstRow.values.filter(
    (value) => !isEmpty(value)
  );

  if (values.length < 3) {
    return {
      rowNumber: null,
      confidence: "low",
    };
  }

  const textCount = values.filter(
    (value) => typeof value === "string"
  ).length;

  const textRatio = textCount / values.length;

  if (textRatio < 0.7) {
    return {
      rowNumber: null,
      confidence: "low",
    };
  }

  return {
    rowNumber: 1,
    confidence: textRatio >= 0.85 ? "high" : "medium",
  };
};

// Read and process an Excel workbook
const readExcelFile = async (filePath) => {
  const workbook = new ExcelJS.Workbook();

  await workbook.xlsx.readFile(filePath);

  const sheets = [];

  workbook.eachSheet((worksheet) => {
    const rawRows = [];

    // Extract non-empty worksheet rows
    worksheet.eachRow(
      { includeEmpty: false },
      (row, rowNumber) => {
        rawRows.push({
          rowNumber,
          values: row.values
            .slice(1)
            .map(normalizeCellValue),
        });
      }
    );

    // Detect header row
    const headerDetection = detectHeaderRow(rawRows);

    const detectedHeader = rawRows.find(
      (row) =>
        row.rowNumber === headerDetection.rowNumber
    );

    // Generate column names
    const columns = detectedHeader
      ? detectedHeader.values.map((value, index) =>
          isEmpty(value)
            ? `Column_${index + 1}`
            : String(value).trim()
        )
      : Array.from(
          { length: worksheet.columnCount },
          (_, index) => `Column_${index + 1}`
        );

    // Keep all rows if no header was detected
    const dataRows = headerDetection.rowNumber
      ? rawRows.filter(
          (row) =>
            row.rowNumber > headerDetection.rowNumber
        )
      : rawRows;

    // Convert rows into structured records
    const rows = dataRows.map((row) => {
      const record = {
        sourceRowNumber: row.rowNumber,
      };

      columns.forEach((column, index) => {
        record[column] = row.values[index] ?? null;
      });

      return record;
    });

    // Add worksheet result
    sheets.push({
      name: worksheet.name,
      rowCount: rows.length,
      columnCount: columns.length,
      headerRow: headerDetection.rowNumber,
      headerConfidence: headerDetection.confidence,
      columns,
      rows,
    });
  });

  return {
    sheetCount: sheets.length,
    sheets,
  };
};

module.exports = {
  readExcelFile,
};
