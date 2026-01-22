# Point Cloud Annotator

A web application for annotating 3D point clouds using Potree, with AWS Serverless backend.

## Live Demo

**Frontend:** http://point-cloud-annotator-frontend-279398624568.s3-website-ap-southeast-2.amazonaws.com/examples/my-annotator.html

**API Endpoint:** https://89ezdgmal4.execute-api.ap-southeast-2.amazonaws.com

## Technical Choices

**Frontend:**
- **Potree** - Industry-standard WebGL point cloud viewer, chosen for its excellent performance with large point clouds and built-in annotation support
- **Vanilla JavaScript** - No framework overhead for a simple single-page application
- **Three.js** - Required by Potree for 3D rendering

**Backend:**
- **AWS Lambda (Node.js 18)** - Serverless compute, scales automatically, pay-per-use pricing
- **API Gateway (HTTP API)** - Low-latency API routing with built-in CORS support
- **DynamoDB** - NoSQL database, ideal for simple key-value annotation storage
- **S3** - Static website hosting for the frontend

**Infrastructure as Code:**
- **Serverless Framework** - Simplified AWS resource provisioning and deployment

## Project Structure

```
point-cloud-annotator/
├── potree/                      # Frontend
│   ├── examples/
│   │   └── my-annotator.html    # Main application
│   ├── build/                   # Potree library
│   ├── libs/                    # Dependencies (Three.js, etc.)
│   └── pointclouds/
│       └── lion_takanawa/       # Sample point cloud
├── backend/                     # AWS Lambda backend
│   ├── handlers/
│   │   └── annotations.js       # CRUD API handler
│   ├── serverless.yml           # Infrastructure as Code
│   └── package.json
└── README.md
```

## Local Development

### Prerequisites
- Node.js 18+
- AWS CLI configured (`aws configure`)

### Run Locally

```bash
# Start frontend dev server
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

This creates:
- Lambda function
- API Gateway (HTTP API)
- DynamoDB table
- S3 bucket for frontend

### Deploy Frontend

```bash
# Get the S3 bucket name
cd backend
npm run info

# Upload frontend files
cd ..
aws s3 sync ./potree s3://YOUR_BUCKET_NAME --delete
```

### View Logs

```bash
cd backend
npm run logs
```

### Remove All Resources

```bash
cd backend
npm run remove
```

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /annotations | List all annotations |
| POST | /annotations | Create annotation |
| GET | /annotations/{id} | Get single annotation |
| PUT | /annotations/{id} | Update annotation |
| DELETE | /annotations/{id} | Delete annotation |

## Usage

1. **View** - Point cloud loads automatically
2. **Create** - Double-click on any point in the 3D view
3. **Edit** - Click "Edit" button on an annotation
4. **Delete** - Click "Delete" button on an annotation
5. **Navigate** - Click annotation in sidebar to move camera

## Architecture

```
┌──────────┐      ┌─────────┐
│  Browser │ ──── │   S3    │  (Static files)
└────┬─────┘      └─────────┘
     │
     │ fetch()
     ▼
┌─────────────┐      ┌──────────┐      ┌───────────┐
│ API Gateway │ ──── │  Lambda  │ ──── │ DynamoDB  │
└─────────────┘      └──────────┘      └───────────┘
```

## Implementation Tiers Achieved

- **Persistence Layer:** Tier 3 (Excellent) - AWS Serverless (API Gateway + Lambda + DynamoDB)
- **Deployment:** Tier 3 (Excellent) - Frontend hosted on S3
- **Bonus:** Infrastructure as Code with Serverless Framework
