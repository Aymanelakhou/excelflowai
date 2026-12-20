
const path = require("path");

const { readExcelFile } = require("./excel.service");
const { readCSVFile } = require("./csv.service");
const { analyzeDataset } = require("./data-analysis.service");

// Analyze one normalized dataset
const analyzeSingleDataset = ({
  name,
  rows,
  columns,
  metadata = {},
}) => {
  const analysis = analyzeDataset({
    rows,
    columns,
  });

  return {
    name,
    rowCount: rows.length,
    columnCount: columns.length,
    metadata,
    ...analysis,
  };
};

// Analyze an Excel workbook
const analyzeExcelDataset = async (filePath) => {
  const workbook = await readExcelFile(filePath);

  const datasets = workbook.sheets.map((sheet) => {
    return analyzeSingleDataset({
      name: sheet.name,
      rows: sheet.rows,
      columns: sheet.columns,
      metadata: {
        headerRow: sheet.headerRow,
        headerConfidence: sheet.headerConfidence,
      },
    });
  });

  return {
    fileType: "xlsx",
    sheetCount: datasets.length,
    datasets,
  };
};

// Analyze a CSV file
const analyzeCSVData = async (filePath) => {
  const dataset = await readCSVFile(filePath);

  const analysis = analyzeSingleDataset({
    name: path.basename(filePath),
    rows: dataset.rows,
    columns: dataset.columns,
  });

  return {
    fileType: "csv",
    sheetCount: 1,
    datasets: [analysis],
  };
};

// Detect file type and analyze it
const analyzeFile = async (filePath) => {
  if (typeof filePath !== "string" || !filePath.trim()) {
    throw new Error("A valid file path is required");
  }

  const extension = path.extname(filePath).toLowerCase();

  switch (extension) {
    case ".xlsx":
      return analyzeExcelDataset(filePath);

    case ".csv":
      return analyzeCSVData(filePath);

    default:
      throw new Error("Unsupported file format. Use XLSX or CSV.");
  }
};

module.exports = {
  analyzeFile,
  analyzeExcelDataset,
  analyzeCSVData,
};
