# Point Cloud Annotator

A web application for annotating 3D point clouds using Potree, with AWS Serverless backend.

## Live Demo

- **Frontend:** http://point-cloud-annotator-frontend-279398624568.s3-website-ap-southeast-2.amazonaws.com/examples/my-annotator.html
- **API:** https://89ezdgmal4.execute-api.ap-southeast-2.amazonaws.com

## Technical Choices

**Frontend:** Potree + Vanilla JavaScript + Three.js

**Backend:** AWS Lambda (Node.js 18) + API Gateway + DynamoDB + S3

**IaC:** Serverless Framework

## Project Structure

```
point-cloud-annotator/
├── potree/                      # Frontend
│   ├── examples/
│   │   └── my-annotator.html
│   ├── build/
│   ├── libs/
│   └── pointclouds/lion_takanawa/
├── backend/                     # Backend
│   ├── handlers/annotations.js
│   ├── serverless.yml
│   └── package.json
└── README.md
```

## Local Development

```bash
cd potree
npm install
npm start
```

Open http://localhost:1234/examples/my-annotator.html

## AWS Deployment

### Deploy Backend

```bash
cd backend
npm install
npm run deploy
```

### Deploy Frontend

```bash
cd backend && npm run info   # Get S3 bucket name
cd ..
aws s3 sync ./potree s3://YOUR_BUCKET_NAME --delete
```

### Other Commands

```bash
npm run logs     # View Lambda logs
npm run remove   # Delete all AWS resources
```

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /annotations | List all |
| POST | /annotations | Create |
| PUT | /annotations/{id} | Update |
| DELETE | /annotations/{id} | Delete |

## Usage

1. **Create** - Double-click on any point
2. **Edit** - Click "Edit" button
3. **Delete** - Click "Delete" button
4. **Navigate** - Click annotation in sidebar

## Architecture

```
Browser ──── S3 (Static files)
   │
   │ fetch()
   ▼
API Gateway ──── Lambda ──── DynamoDB
```
