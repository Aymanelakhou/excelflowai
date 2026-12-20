
const fs = require("fs");
const { parse } = require("csv-parse");

const readCSVFile = async (filePath) => {
  return new Promise((resolve, reject) => {
    const records = [];

    const parser = fs.createReadStream(filePath).pipe(
      parse({
        bom: true,
        columns: true,
        skip_empty_lines: true,
        trim: true,
        relax_column_count: false,
      })
    );

    parser.on("readable", function () {
      let record;

      while ((record = parser.read()) !== null) {
        records.push(record);
      }
    });

    parser.on("error", (error) => {
      reject(error);
    });

    parser.on("end", () => {
      resolve({
        rowCount: records.length,
        columns: records.length > 0
          ? Object.keys(records[0])
          : [],
        rows: records,
      });
    });
  });
};

module.exports = {
  readCSVFile,
};
