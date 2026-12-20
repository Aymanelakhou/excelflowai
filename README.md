# ExcelFlow AI

### Your Data. One Powerful Workspace.

ExcelFlow AI is a web-based data workspace designed to help users upload, organize, preview, and explore spreadsheet files through a modern and responsive interface.

The project combines full-stack web development, database management, file processing, and data exploration to provide a practical environment for working with Excel and CSV data.

**Live Demo:** https://excelflowai.online

**GitHub Repository:** https://github.com/Aymanelakhou/excelflowai

---

## Table of Contents

- [Project Overview](#project-overview)
- [Project Goals](#project-goals)
- [Features](#features)
- [Screenshots](#screenshots)
- [Technology Stack](#technology-stack)
- [System Architecture](#system-architecture)
- [Project Structure](#project-structure)
- [Database and Data Management](#database-and-data-management)
- [API Overview](#api-overview)
- [Getting Started](#getting-started)
- [Environment Configuration](#environment-configuration)
- [Deployment](#deployment)
- [Security Considerations](#security-considerations)
- [Vibe Coding + ChatGPT](#vibe-coding--chatgpt)
- [Future Improvements](#future-improvements)
- [Author](#author)
- [License](#license)

---

## Project Overview

Working with spreadsheet files often involves repetitive tasks such as uploading documents, organizing datasets, inspecting columns, searching for information, and exploring data.

ExcelFlow AI aims to simplify this workflow by providing a centralized workspace where users can manage their spreadsheet files and interact with their data.

The platform includes a file management system, spreadsheet preview functionality, a data exploration interface, and a dashboard displaying workspace statistics.

The project is developed as a practical Full-Stack Software Engineering portfolio project.

## Project Goals

The main objectives are:

- Build a modern and responsive web application.
- Develop a RESTful backend API.
- Implement secure user-oriented file management.
- Integrate MySQL database management with Prisma ORM.
- Process and preview Excel and CSV files.
- Provide interactive data exploration tools.
- Deploy the application on a Linux VPS.
- Apply practical software engineering and deployment concepts.

## Features

### 1. User Workspace

- Modern dashboard interface.
- Workspace overview.
- File statistics.
- Storage usage calculation based on registered files.
- Recent file activity.

### 2. File Management

- Upload spreadsheet files.
- View uploaded files.
- Display file information.
- Manage and delete uploaded files.
- Track file size and upload date.

### 3. Spreadsheet Preview

- Preview Excel and CSV files.
- Display worksheet information.
- Inspect rows and columns.
- View structured spreadsheet data.

**Current preview limitation:** The backend preview is limited to a maximum of 200 rows per worksheet.

### 4. Data Explorer

- Select uploaded datasets.
- Navigate between worksheets.
- Search within previewed data.
- Filter and sort records.
- Navigate through paginated results.
- Inspect column profiles.
- Identify empty values, unique values, and column data types.
- Export a printable report using the browser's Print functionality.

**Note:** Current client-side exploration operates on the available preview data, not necessarily the complete original dataset.

### 5. Responsive Interface

- Modern SaaS-inspired design.
- Responsive layouts.
- Reusable React components.
- Tailwind CSS styling.
- Lucide icons.

---

## Screenshots

Screenshots will be added here to demonstrate the actual application interface.

| Page | Screenshot |
|---|---|
| Landing Page | `docs/screenshots/landing-page.png` |
| Dashboard | `docs/screenshots/dashboard.png` |
| File Management | `docs/screenshots/files-management.png` |
| Data Explorer | `docs/screenshots/data-explorer.png` |
| File Preview | `docs/screenshots/file-preview.png` |

---

## Technology Stack

### Frontend

- React
- Vite
- Tailwind CSS
- React Router
- Recharts
- Lucide React
- JavaScript

### Backend

- Node.js
- Express.js
- REST API
- Prisma ORM

### Database

- MySQL

### File Processing

- ExcelJS
- CSV file processing

### Infrastructure and Deployment

- Ubuntu Server 24.04 LTS
- Oracle Cloud VPS
- Nginx
- PM2
- HTTPS
- SSH

### Development Tools

- Visual Studio Code
- Git
- GitHub
- ChatGPT

---

## System Architecture

ExcelFlow AI follows a client-server architecture.

```mermaid
flowchart TD
    A[User] --> B[React Frontend]
    B --> C[REST API]
    C --> D[Express Backend]
    D --> E[Authentication and Validation]
    D --> F[Prisma ORM]
    F --> G[(MySQL Database)]
    D --> H[File Processing]
    H --> I[Excel / CSV Files]
    J[Nginx + HTTPS] --> B
    K[PM2] --> D
```

### Architecture Overview

1. The user interacts with the React frontend.
2. The frontend communicates with the backend through REST API endpoints.
3. Express.js handles requests, authentication, and application logic.
4. Prisma ORM manages database operations.
5. MySQL stores application records and file metadata.
6. The backend processes uploaded spreadsheet files.
7. Nginx handles HTTPS and reverse proxy configuration.
8. PM2 manages the backend application process.

---

## Project Structure

The project uses a separate frontend and backend structure.

```text
ExcelFlowAI/
│
├── client/
│   ├── src/
│   │   ├── components/
│   │   ├── context/
│   │   ├── pages/
│   │   │   ├── analytics/
│   │   │   ├── auth/
│   │   │   ├── dashboard/
│   │   │   ├── data-explorer/
│   │   │   ├── files/
│   │   │   └── settings/
│   │   ├── services/
│   │   ├── App.jsx
│   │   └── main.jsx
│   └── package.json
│
├── src/
│   ├── controllers/
│   ├── routes/
│   ├── services/
│   └── ...
│
├── prisma/
│   └── schema.prisma
│
├── docs/
│   └── screenshots/
│
├── .gitignore
└── README.md
```

*The structure above represents the main application areas. Individual files may differ depending on the current development version.*

---

## Database and Data Management

ExcelFlow AI uses MySQL as its relational database and Prisma ORM for database access.

The file management system stores metadata such as:

- File ID
- Original filename
- MIME type
- File size
- Creation date
- Associated user ID

Prisma provides database querying and data management capabilities.

### Data Processing Workflow

```text
Upload File
    |
    v
Backend Validation
    |
    v
File Processing
    |
    v
Database Registration
    |
    v
File Preview
    |
    v
Data Exploration
```

### Supported File Formats

- `.xlsx`
- `.csv`

Current maximum upload size: 10 MB.

---

## API Overview

The backend exposes REST API endpoints for file management.

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/files` | Retrieve authenticated user's files |
| POST | `/api/files/upload` | Upload a file |
| GET | `/api/files/:id/preview` | Preview a saved file |
| DELETE | `/api/files` | Delete selected files |

All file operations should be performed within the authenticated user's authorization scope.

---

## Getting Started

### Prerequisites

Install the following tools:

- Node.js and npm
- MySQL
- Git
- A code editor such as Visual Studio Code

### 1. Clone the Repository

```bash
git clone https://github.com/Aymanelakhou/excelflowai.git
cd excelflowai
```

### 2. Install Backend Dependencies

```bash
npm install
```

### 3. Configure Environment Variables

Create a `.env` file in the backend directory using the environment variable names required by the application.

Example configuration:

```env
DATABASE_URL="mysql://USER:PASSWORD@localhost:3306/DATABASE_NAME"
PORT=3000
```

Add the application's required authentication and file-storage configuration separately.

Never commit real credentials or secrets to GitHub.

### 4. Configure Prisma

```bash
npx prisma generate
```

Apply the database migrations if they are included in the repository:

```bash
npx prisma migrate deploy
```

### 5. Start the Backend

Use the development script defined in `package.json`.

For example:

```bash
npm run dev
```

### 6. Install Frontend Dependencies

Open another terminal:

```bash
cd client
npm install
```

### 7. Start the Frontend

```bash
npm run dev
```

The Vite development server will display its local URL in the terminal.

**Important:** The exact scripts and configuration depend on the current `package.json` files.

---

## Environment Configuration

The application uses environment variables for database connectivity and other private configuration.

Recommended practices:

- Keep `.env` files outside version control.
- Use strong database credentials.
- Never expose private API keys.
- Use separate configurations for development and production.
- Restrict access to production environment files.

Example `.gitignore` entries:

```gitignore
node_modules/
.env
.env.*
!.env.example
dist/
coverage/
*.log
```

Review the actual project configuration before applying these entries.

---

## Deployment

ExcelFlow AI is deployed on an Ubuntu VPS.

### Production Environment

| Component | Technology |
|---|---|
| Server OS | Ubuntu 24.04 LTS |
| Web Server | Nginx |
| Backend Runtime | Node.js |
| Process Manager | PM2 |
| Database | MySQL |
| ORM | Prisma |
| Security | HTTPS |
| Domain | excelflowai.online |

### Deployment Workflow

```text
Development
    |
    v
Frontend Build
    |
    v
VPS Deployment
    |
    v
Nginx Configuration
    |
    v
HTTPS Access
    |
    v
Production Application
```

The frontend is built using Vite and served through Nginx. The backend is managed using PM2.

---

## Security Considerations

Security is an important part of the project's production readiness.

The application should follow these practices:

- Authenticate users before accessing private resources.
- Enforce user-level authorization for file operations.
- Validate uploaded file types and sizes.
- Protect environment variables and credentials.
- Use HTTPS for production traffic.
- Restrict database network access.
- Apply least-privilege database permissions.
- Keep dependencies and server packages updated.
- Maintain regular database and application backups.
- Test backup restoration procedures.

**Security status:** These are project security requirements and review areas. They should not be interpreted as a completed independent security audit.

---

## Vibe Coding + ChatGPT

### AI-Assisted Development

ExcelFlow AI was developed using a combination of practical software engineering and AI-assisted development workflows, including Vibe Coding with ChatGPT.

ChatGPT was used as a development assistant throughout different stages of the project.

### How ChatGPT Supported Development

**1. Project Planning**
- Organizing development stages.
- Defining application features.
- Discussing architecture and technical decisions.

**2. Frontend Development**
- Improving React components.
- Developing dashboard layouts.
- Refining UI/UX design.
- Supporting responsive design.

**3. Backend Development**
- Working with Node.js and Express.js.
- Discussing REST API implementation.
- Troubleshooting backend errors.

**4. Database Development**
- Working with MySQL.
- Understanding Prisma ORM.
- Discussing database operations and relationships.

**5. Debugging and Problem Solving**
- Analyzing technical errors.
- Reviewing implementation approaches.
- Testing and refining application features.

**6. Deployment**
- Working with Ubuntu VPS.
- Configuring Nginx and HTTPS.
- Managing backend processes with PM2.
- Troubleshooting production issues.

### Development Philosophy

AI was used as a collaborative development tool, not as a replacement for engineering understanding.

The workflow focused on:

1. Understanding the problem before implementing a solution.
2. Reviewing and adapting AI-generated suggestions.
3. Testing features and debugging issues.
4. Understanding the technologies and architectural decisions.
5. Improving the application through practical implementation.

**The objective was not simply to generate code, but to use AI as a learning and productivity tool while developing practical software engineering skills.**

### Tools Used

- ChatGPT — AI development assistant.
- Visual Studio Code — Code editing.
- Git and GitHub — Version control and project hosting.
- React, Node.js, Express.js, MySQL — Application development.

---

## Future Improvements

Potential future development directions include:

- Advanced data visualization.
- AI-powered data analysis.
- Natural language queries for datasets.
- Excel formula assistance.
- Larger dataset processing.
- Advanced filtering and reporting.
- Exporting analyzed datasets.
- Automated scheduled reports.
- Improved role-based access control.
- Automated backup and recovery workflows.
- Comprehensive automated testing.

These items represent possible future enhancements, not necessarily existing features.

---

## Author

**Ayman Lakhoul**

Full-Stack Development | Data Analytics | Software Engineering

Morocco

### Project

ExcelFlow AI

Live Application: https://excelflowai.online

GitHub: https://github.com/Aymanelakhou/excelflowai

---

## License

A license has not yet been specified.

If you intend to publish this project as open source, add an appropriate `LICENSE` file before selecting and declaring a license here.

---

**Built with curiosity, practical engineering, and AI-assisted development.**
