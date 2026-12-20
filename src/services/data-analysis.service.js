
const normalizeValue = (value) => {
  if (value === null || value === undefined) return null;

  if (typeof value === "string") {
    const trimmed = value.trim();
    return trimmed === "" ? null : trimmed;
  }

  return value;
};

const toNumericValue = (value) => {
  if (typeof value === "number" && Number.isFinite(value)) {
    return value;
  }

  if (typeof value !== "string" || value.trim() === "") {
    return null;
  }

  const normalized = value.trim();

  // Avoid treating dates as numbers.
  if (!Number.isNaN(Date.parse(normalized)) && /[-/]/.test(normalized)) {
    return null;
  }

  const number = Number(normalized);

  return Number.isFinite(number) ? number : null;
};

const getMedian = (values) => {
  if (values.length === 0) return null;

  const sorted = [...values].sort((a, b) => a - b);
  const middle = Math.floor(sorted.length / 2);

  return sorted.length % 2 === 0
    ? (sorted[middle - 1] + sorted[middle]) / 2
    : sorted[middle];
};

const getQuartiles = (values) => {
  const sorted = [...values].sort((a, b) => a - b);

  if (sorted.length < 4) return null;

  const middle = Math.floor(sorted.length / 2);

  const lowerHalf = sorted.slice(0, middle);
  const upperHalf =
    sorted.length % 2 === 0
      ? sorted.slice(middle)
      : sorted.slice(middle + 1);

  return {
    q1: getMedian(lowerHalf),
    q3: getMedian(upperHalf),
  };
};

const detectColumnTypes = (rows, columns) => {
  return columns.map((column) => {
    const values = rows
      .map((row) => normalizeValue(row[column]))
      .filter((value) => value !== null);

    if (values.length === 0) {
      return { name: column, type: "empty", nonEmptyCount: 0 };
    }

    const numericCount = values.filter(
      (value) => toNumericValue(value) !== null
    ).length;

    const numericRatio = numericCount / values.length;

    return {
      name: column,
      type: numericRatio >= 0.8 ? "number" : "text",
      nonEmptyCount: values.length,
    };
  });
};

const calculateNumericStats = (values) => {
  if (values.length === 0) return null;

  const sum = values.reduce((total, value) => total + value, 0);

  return {
    count: values.length,
    sum,
    average: sum / values.length,
    min: Math.min(...values),
    max: Math.max(...values),
    median: getMedian(values),
  };
};

// Build a numeric distribution for Column Explorer
const calculateDistribution = (values, requestedBins = 8) => {
  if (values.length === 0) return [];

  const min = Math.min(...values);
  const max = Math.max(...values);

  if (min === max) {
    return [
      {
        range: String(min),
        min,
        max,
        count: values.length,
      },
    ];
  }

  const binCount = Math.min(requestedBins, values.length);
  const width = (max - min) / binCount;

  const bins = Array.from({ length: binCount }, (_, index) => {
    const binMin = min + index * width;
    const binMax =
      index === binCount - 1 ? max : min + (index + 1) * width;

    return {
      range: `${binMin.toFixed(2)} - ${binMax.toFixed(2)}`,
      min: binMin,
      max: binMax,
      count: 0,
    };
  });

  values.forEach((value) => {
    const index =
      value === max
        ? binCount - 1
        : Math.min(
            binCount - 1,
            Math.floor((value - min) / width)
          );

    bins[index].count++;
  });

  return bins;
};

// Detect outliers using the IQR method
const detectOutliers = (rows, columns) => {
  const results = [];

  columns.forEach((column) => {
    const values = rows
      .map((row, index) => ({
        value: toNumericValue(row[column]),
        rowNumber: row.sourceRowNumber ?? index + 1,
      }))
      .filter((item) => item.value !== null);

    const numbers = values.map((item) => item.value);
    const quartiles = getQuartiles(numbers);

    if (!quartiles) return;

    const { q1, q3 } = quartiles;
    const iqr = q3 - q1;
    const lowerBound = q1 - 1.5 * iqr;
    const upperBound = q3 + 1.5 * iqr;

    const outliers = values.filter(
      (item) =>
        item.value < lowerBound || item.value > upperBound
    );

    results.push({
      column,
      method: "IQR",
      q1,
      q3,
      iqr,
      lowerBound,
      upperBound,
      outlierCount: outliers.length,
      sampleOutliers: outliers.slice(0, 20),
    });
  });

  return results;
};

// Calculate Pearson correlation between numeric columns
const calculateCorrelations = (rows, numericColumns) => {
  const results = [];

  for (let i = 0; i < numericColumns.length; i++) {
    for (let j = i + 1; j < numericColumns.length; j++) {
      const columnA = numericColumns[i];
      const columnB = numericColumns[j];

      const pairs = rows
        .map((row) => ({
          a: toNumericValue(row[columnA]),
          b: toNumericValue(row[columnB]),
        }))
        .filter(
          (pair) => pair.a !== null && pair.b !== null
        );

      if (pairs.length < 3) continue;

      const meanA =
        pairs.reduce((sum, pair) => sum + pair.a, 0) /
        pairs.length;

      const meanB =
        pairs.reduce((sum, pair) => sum + pair.b, 0) /
        pairs.length;

      let numerator = 0;
      let denominatorA = 0;
      let denominatorB = 0;

      pairs.forEach(({ a, b }) => {
        const differenceA = a - meanA;
        const differenceB = b - meanB;

        numerator += differenceA * differenceB;
        denominatorA += differenceA ** 2;
        denominatorB += differenceB ** 2;
      });

      const denominator = Math.sqrt(
        denominatorA * denominatorB
      );

      // Skip constant columns with zero variance.
      if (denominator === 0) continue;

      const correlation = numerator / denominator;

      results.push({
        columnA,
        columnB,
        correlation: Math.max(-1, Math.min(1, correlation)),
        sampleCount: pairs.length,
      });
    }
  }

  return results;
};

const calculateDataQuality = (rows, columns) => {
  const missingValues = {};

  columns.forEach((column) => {
    missingValues[column] = rows.filter(
      (row) => normalizeValue(row[column]) === null
    ).length;
  });

  const seen = new Set();
  let duplicateRows = 0;

  rows.forEach((row) => {
    const key = JSON.stringify(
      columns.map((column) => normalizeValue(row[column]))
    );

    if (seen.has(key)) {
      duplicateRows++;
    } else {
      seen.add(key);
    }
  });

  return {
    missingValues,
    totalMissingValues: Object.values(missingValues).reduce(
      (total, count) => total + count,
      0
    ),
    duplicateRows,
  };
};

const analyzeDataset = ({ rows = [], columns = [] }) => {
  if (!Array.isArray(rows) || !Array.isArray(columns)) {
    throw new Error("Invalid dataset format");
  }

  const columnTypes = detectColumnTypes(rows, columns);
  const numericStats = {};
  const distributions = {};

  const numericColumns = columnTypes
    .filter((column) => column.type === "number")
    .map((column) => column.name);

  numericColumns.forEach((column) => {
    const values = rows
      .map((row) => toNumericValue(row[column]))
      .filter((value) => value !== null);

    numericStats[column] = calculateNumericStats(values);
    distributions[column] = calculateDistribution(values);
  });

  const outliers = detectOutliers(rows, numericColumns);
  const correlations = calculateCorrelations(
    rows,
    numericColumns
  );

  return {
    profile: {
      rowCount: rows.length,
      columnCount: columns.length,
      columns: columnTypes,
    },
    statistics: numericStats,
    dataQuality: calculateDataQuality(rows, columns),
    advancedAnalytics: {
      outliers,
      correlations,
      distributions,
    },
  };
};

module.exports = {
  analyzeDataset,
};
