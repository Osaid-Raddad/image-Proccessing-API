# Image Processing API

A scalable Node.js API for image processing with resizing and caching capabilities. Built with TypeScript, Express, and Sharp.

## Project Overview

This API provides two main use cases:
1. **Placeholder API**: Generate placeholder images with custom sizes via URL parameters for rapid frontend prototyping
2. **Image Serving Library**: Serve properly scaled versions of stored images with automatic caching to reduce page load times

## Features

-  Image resizing with Sharp library
-  Automatic caching for improved performance
-  TypeScript for type safety
-  Comprehensive unit and integration tests with Jasmine
-  Code quality tools (ESLint & Prettier)
-  Production-ready build process

## Tech Stack

- **Runtime**: Node.js
- **Framework**: Express.js
- **Image Processing**: Sharp
- **Language**: TypeScript
- **Testing**: Jasmine + SuperTest
- **Code Quality**: ESLint + Prettier

## Prerequisites

- Node.js (v14 or higher)
- npm (v6 or higher)

## Installation

1. Clone the repository or navigate to the project directory:
```bash
cd UdacityProject1
```

2. Install dependencies:
```bash
npm install
```

## Project Structure

```
.
├── src/                    # TypeScript source files
│   ├── routes/            # Express routes
│   │   └── images.ts      # Image processing endpoint
│   ├── utils/             # Utility functions
│   │   └── imageProcessor.ts  # Image processing logic
│   └── index.ts           # Main server file
├── tests/                 # Test files
│   ├── imageProcessorSpec.ts  # Unit tests
│   └── indexSpec.ts       # API endpoint tests
├── assets/                # Image storage
│   ├── full/              # Original images
│   │   ├── icelandwaterfall.jpg
│   │   ├── palmtunnel.jpg
│   │   └── santamonica.jpg
│   └── thumb/             # Resized/cached images (auto-generated)
├── dist/                  # Compiled JavaScript (generated)
├── spec/                  # Jasmine configuration
├── tsconfig.json          # TypeScript configuration
├── eslint.config.mjs      # ESLint configuration
├── .prettierrc            # Prettier configuration
└── package.json           # Project dependencies and scripts
```

## Quick Start

### 1. Install Dependencies
```bash
npm install
```

### 2. Build the Project
```bash
npm run build
```

### 3. Start the Server
```bash
npm start
```

The server will start on `http://localhost:3000`

### 4. Test the API

Open your browser or use curl to test:
```
http://localhost:3000/api/images?filename=icelandwaterfall.jpg&width=200&height=200
```

## Available Scripts

### `npm run build`
Compiles TypeScript to JavaScript in the `dist/` directory.
```bash
npm run build
```
**Expected Output**: No errors, creates `dist/` folder with compiled JavaScript files.

### `npm start`
Runs the production server (requires build first).
```bash
npm start
```
**Expected Output**: 
```
Server is running on http://localhost:3000
```

### `npm test`
Runs all test suites (29 specs total).
```bash
npm test
```
**Expected Output**: 
```
29 specs, 0 failures
```

### `npm run lint`
Checks code for linting errors using ESLint.
```bash
npm run lint
```
**Expected Output**: No output means no errors.

### `npm run format`
Formats code using Prettier.
```bash
npm run format
```
**Expected Output**: List of formatted files.

## Complete Testing Guide

### Step 1: Verify Installation
```bash
# Check if all dependencies are installed
npm list --depth=0
```

### Step 2: Build the Project
```bash
npm run build
```
**Verify**: Check that `dist/` folder is created with compiled JavaScript files.

### Step 3: Run Linting
```bash
npm run lint
```
**Expected**: No errors should be displayed.

### Step 4: Run Code Formatting
```bash
npm run format
```
**Expected**: Files should be formatted successfully.

### Step 5: Run All Tests
```bash
npm test
```
**Expected**: All 29 specs should pass:
- 16 unit tests for image processing utilities
- 13 integration tests for API endpoints

### Step 6: Start the Server
```bash
npm start
```
**Expected**: Console should show:
```
Server is running on http://localhost:3000
```

### Step 7: Test the Root Endpoint

**Using Browser:**
```
http://localhost:3000/
```

**Using PowerShell:**
```powershell
Invoke-WebRequest -Uri "http://localhost:3000/"
```

**Expected Response**:
```json
{
  "message": "Image Processing API",
  "endpoints": {
    "images": "/api/images?filename=<image.jpg>&width=<number>&height=<number>"
  },
  "example": "/api/images?filename=fjord.jpg&width=200&height=200"
}
```

### Step 8: Test Image Processing with Sample Images

The project includes 3 sample images in `assets/full/`:
- `icelandwaterfall.jpg`
- `palmtunnel.jpg`
- `santamonica.jpg`

#### Test Image 1: Iceland Waterfall
**Using Browser:**
```
http://localhost:3000/api/images?filename=icelandwaterfall.jpg&width=200&height=200
```

**Using PowerShell:**
```powershell
Invoke-WebRequest -Uri "http://localhost:3000/api/images?filename=icelandwaterfall.jpg&width=200&height=200" -OutFile "test_output.jpg"
```

**Expected**: A resized 200x200 image should be displayed/downloaded.

**Verify Cache**: Check that `assets/thumb/icelandwaterfall_200x200.jpg` was created.

#### Test Image 2: Palm Tunnel
**Using Browser:**
```
http://localhost:3000/api/images?filename=palmtunnel.jpg&width=300&height=300
```

**Using PowerShell:**
```powershell
Invoke-WebRequest -Uri "http://localhost:3000/api/images?filename=palmtunnel.jpg&width=300&height=300" -OutFile "test_palm.jpg"
```

**Expected**: A resized 300x300 image should be displayed/downloaded.

#### Test Image 3: Santa Monica
**Using Browser:**
```
http://localhost:3000/api/images?filename=santamonica.jpg&width=400&height=250
```

**Using PowerShell:**
```powershell
Invoke-WebRequest -Uri "http://localhost:3000/api/images?filename=santamonica.jpg&width=400&height=250" -OutFile "test_santa.jpg"
```

**Expected**: A resized 400x250 image should be displayed/downloaded.

### Step 9: Test Caching

Request the same image twice to verify caching:

**First Request (creates cache):**
```powershell
Measure-Command { Invoke-WebRequest -Uri "http://localhost:3000/api/images?filename=icelandwaterfall.jpg&width=200&height=200" -OutFile "test1.jpg" }
```

**Second Request (uses cache - should be faster):**
```powershell
Measure-Command { Invoke-WebRequest -Uri "http://localhost:3000/api/images?filename=icelandwaterfall.jpg&width=200&height=200" -OutFile "test2.jpg" }
```

**Expected**: Second request should complete faster than the first.

### Step 10: Test Error Handling

#### Test Missing Filename
**Browser/PowerShell:**
```
http://localhost:3000/api/images?width=200&height=200
```

**Expected**: 400 Bad Request error with message about missing filename.

#### Test Missing Dimensions
```
http://localhost:3000/api/images?filename=icelandwaterfall.jpg
```

**Expected**: 400 Bad Request error about missing width and height.

#### Test Non-Existent Image
```
http://localhost:3000/api/images?filename=nonexistent.jpg&width=200&height=200
```

**Expected**: 404 Not Found error.

#### Test Invalid Dimensions
```
http://localhost:3000/api/images?filename=icelandwaterfall.jpg&width=-100&height=200
```

**Expected**: 400 Bad Request error about invalid dimensions.

#### Test Zero Dimensions
```
http://localhost:3000/api/images?filename=icelandwaterfall.jpg&width=0&height=0
```

**Expected**: 400 Bad Request error.

#### Test Non-Numeric Values
```
http://localhost:3000/api/images?filename=icelandwaterfall.jpg&width=abc&height=xyz
```

**Expected**: 400 Bad Request error.

### Step 11: Verify All Test Scenarios

Run the complete test suite one more time:
```bash
npm test
```

**Expected Output**:
```
Started
29 specs, 0 failures
```

## API Documentation

### Endpoints

#### GET `/`
Returns API information and usage instructions.

**Response:**
```json
{
  "message": "Image Processing API",
  "endpoints": {
    "images": "/api/images?filename=<image.jpg>&width=<number>&height=<number>"
  }
}
```

#### GET `/api/images`
Process and serve resized images.

**Query Parameters:**
| Parameter | Type | Required | Description | Validation |
|-----------|------|----------|-------------|------------|
| filename | string | Yes | Image filename in `assets/full/` | Must exist |
| width | number | Yes | Desired width in pixels | 1-5000 |
| height | number | Yes | Desired height in pixels | 1-5000 |

**Example Requests:**
```
/api/images?filename=icelandwaterfall.jpg&width=200&height=200
/api/images?filename=palmtunnel.jpg&width=300&height=300
/api/images?filename=santamonica.jpg&width=400&height=250
```

**Success Response:**
- **Status Code**: 200 OK
- **Content-Type**: image/jpeg
- **Body**: Resized image file

**Error Responses:**

| Status Code | Scenario | Example Message |
|-------------|----------|-----------------|
| 400 | Missing filename | "Missing required parameter: filename" |
| 400 | Missing dimensions | "Missing required parameters: width and height" |
| 400 | Invalid dimensions | "Width and height must be valid numbers" |
| 400 | Negative dimensions | "Width and height must be positive numbers" |
| 400 | Dimensions too large | "Width and height must not exceed 5000 pixels" |
| 404 | Image not found | "Image file 'xyz.jpg' not found" |
| 500 | Server error | "Internal server error" |


## Adding Your Own Images

1. Place JPG images in the `assets/full/` directory
2. Request them via the API with desired dimensions
3. Cached versions will be automatically created in `assets/thumb/`


