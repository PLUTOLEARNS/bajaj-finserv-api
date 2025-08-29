# BFHL REST API

A Node.js REST API that processes arrays and returns categorized data as per the BFHL challenge requirements.

## API Endpoint

### POST /bfhl

Processes an array of mixed data and returns:
- Even and odd numbers (as strings)
- Alphabets (uppercase) 
- Special characters
- Sum of all numbers
- Concatenated alphabets in reverse order with alternating caps

**Example Request:**
```json
{
  "data": ["a","1","334","4","R", "$"]
}
```

**Example Response:**
```json
{
  "is_success": true,
  "user_id": "john_doe_17091999",
  "email": "john@xyz.com", 
  "roll_number": "ABCD123",
  "odd_numbers": ["1"],
  "even_numbers": ["334","4"],
  "alphabets": ["A","R"],
  "special_characters": ["$"],
  "sum": "339",
  "concat_string": "Ra"
}
```

## Setup

```bash
npm install
npm start
```

The server runs on port 3000 by default.

## Deployment

Ready for deployment on Vercel, Railway, or Render. Includes `vercel.json` configuration.

## Tech Stack

- Node.js
- Express.js
- CORS middleware
- Helmet (Security)
- Express Rate Limit (API protection)
- Express Validator (Input validation)
- Morgan (Request logging)

## Security Features

- Rate limiting (100 requests per 15 minutes per IP)
- Input validation and sanitization
- Security headers via Helmet
- Request size limits (10MB max)
- Graceful error handling
- Request logging
