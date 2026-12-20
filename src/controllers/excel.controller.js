
const { readExcelFile } = require('../services/excel.service');

const previewExcel = async (req, res) => {
    try {
        // Check if file exists
        if (!req.file) {
            return res.status(400).json({
                success: false,
                message: 'No Excel file uploaded'
            });
        }

        // Read Excel file
        const excelData = await readExcelFile(req.file.path);

        // Return Excel data
        return res.status(200).json({
            success: true,
            message: 'Excel file processed successfully',
            file: {
                originalname: req.file.originalname,
                size: req.file.size
            },
            data: excelData
        });

    } catch (error) {
        console.error('Excel processing error:', error);

        return res.status(500).json({
            success: false,
            message: 'Failed to process Excel file'
        });
    }
};

module.exports = {
    previewExcel
};
