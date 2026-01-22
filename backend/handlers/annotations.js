import { DynamoDBClient } from "@aws-sdk/client-dynamodb";
import {
  DynamoDBDocumentClient,
  GetCommand,
  PutCommand,
  DeleteCommand,
  ScanCommand,
} from "@aws-sdk/lib-dynamodb";
import { randomUUID } from "crypto";

const client = new DynamoDBClient({});
const docClient = DynamoDBDocumentClient.from(client);
const TABLE_NAME = process.env.ANNOTATIONS_TABLE || "PointCloudAnnotations";

// CORS headers
const headers = {
  "Content-Type": "application/json",
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET,POST,PUT,DELETE,OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type",
};

export const handler = async (event) => {
  console.log("Event:", JSON.stringify(event, null, 2));

  // Support both REST API and HTTP API
  const httpMethod = event.httpMethod || event.requestContext?.http?.method;
  const pathParameters = event.pathParameters;
  const body = event.body;

  try {
    // Handle CORS preflight
    if (httpMethod === "OPTIONS") {
      return { statusCode: 200, headers, body: "" };
    }

    // GET /annotations - List all
    if (httpMethod === "GET" && !pathParameters?.id) {
      const result = await docClient.send(
        new ScanCommand({ TableName: TABLE_NAME })
      );
      const annotations = (result.Items || []).sort(
        (a, b) => new Date(b.createdAt) - new Date(a.createdAt)
      );
      return {
        statusCode: 200,
        headers,
        body: JSON.stringify(annotations),
      };
    }

    // GET /annotations/{id} - Get single
    if (httpMethod === "GET" && pathParameters?.id) {
      const result = await docClient.send(
        new GetCommand({ TableName: TABLE_NAME, Key: { id: pathParameters.id } })
      );
      if (!result.Item) {
        return { statusCode: 404, headers, body: JSON.stringify({ error: "Not found" }) };
      }
      return { statusCode: 200, headers, body: JSON.stringify(result.Item) };
    }

    // POST /annotations - Create
    if (httpMethod === "POST") {
      const data = JSON.parse(body);
      const item = {
        id: randomUUID(),
        position: data.position,
        text: data.text,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      await docClient.send(
        new PutCommand({ TableName: TABLE_NAME, Item: item })
      );
      return { statusCode: 201, headers, body: JSON.stringify(item) };
    }

    // PUT /annotations/{id} - Update
    if (httpMethod === "PUT" && pathParameters?.id) {
      const data = JSON.parse(body);
      const item = {
        id: pathParameters.id,
        position: data.position,
        text: data.text,
        createdAt: data.createdAt,
        updatedAt: new Date().toISOString(),
      };
      await docClient.send(
        new PutCommand({ TableName: TABLE_NAME, Item: item })
      );
      return { statusCode: 200, headers, body: JSON.stringify(item) };
    }

    // DELETE /annotations/{id} - Delete
    if (httpMethod === "DELETE" && pathParameters?.id) {
      await docClient.send(
        new DeleteCommand({
          TableName: TABLE_NAME,
          Key: { id: pathParameters.id },
        })
      );
      return { statusCode: 204, headers, body: "" };
    }

    return {
      statusCode: 404,
      headers,
      body: JSON.stringify({ error: "Not found" }),
    };
  } catch (error) {
    console.error("Error:", error);
    return {
      statusCode: 500,
      headers,
      body: JSON.stringify({ error: error.message }),
    };
  }
};
